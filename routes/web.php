<?php

use App\Http\Controllers\ApplicantController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\EmailTwoFactorController;
use App\Http\Controllers\StaffController;
use App\Models\Applicant;
use App\Models\Customer;
use App\Models\User;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Models\ActivityLog;
use Illuminate\Http\Request;

Route::redirect('/', '/login')->name('home');

Route::middleware('auth')->group(function () {
    Route::get('two-factor-email', [EmailTwoFactorController::class, 'show'])->name('two-factor-email.show');
    Route::post('two-factor-email', [EmailTwoFactorController::class, 'verify'])
        ->middleware('throttle:10,1')
        ->name('two-factor-email.verify');
    Route::post('two-factor-email/resend', [EmailTwoFactorController::class, 'resend'])
        ->middleware('throttle:3,1')
        ->name('two-factor-email.resend');
});

Route::middleware(['auth', 'email.2fa', 'verified'])->group(function () {
    Route::get('dashboard', function (Request $request) {
        $counts = Applicant::selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $customerRows = Customer::selectRaw('industry, status, count(*) as total')
            ->groupBy('industry', 'status')
            ->get();

        $customersByIndustry = $customerRows
            ->groupBy(fn ($row) => $row->industry ?: 'No industry')
            ->map(fn ($rows, $industry) => [
                'industry' => $industry,
                'active' => (int) $rows->where('status', 'active')->sum('total'),
                'inactive' => (int) $rows->where('status', 'inactive')->sum('total'),
            ])
            ->sortByDesc(fn ($row) => $row['active'] + $row['inactive'])
            ->values();

        $isAdmin = $request->user()->type === 'admin';

        return Inertia::render('dashboard', [
            'totalUsers' => User::count(),
            'applicantStatuses' => collect(['new', 'screening', 'interview', 'offer', 'hired', 'rejected'])
                ->mapWithKeys(fn ($status) => [$status => (int) ($counts[$status] ?? 0)]),
            'customersByIndustry' => $customersByIndustry,
            // only admins receive the activity log; everyone else gets null
            'activities' => $isAdmin
                ? ActivityLog::latest('id')->limit(30)->get([
                    'id', 'user_name', 'action', 'subject_type', 'subject_name', 'details', 'created_at',
                ])
                : null,
        ]);
    })->name('dashboard');

    // everyone who is logged in
    Route::get('applicants', [ApplicantController::class, 'index'])->name('applicants');
    Route::post('applicants', [ApplicantController::class, 'add'])->name('applicants.add');
    Route::post('applicants/{applicant}', [ApplicantController::class, 'update'])->name('applicants.update');
    Route::get('applicants/files/{file}', [ApplicantController::class, 'showFile'])->name('applicants.files.show');
    Route::delete('applicants/files/{file}', [ApplicantController::class, 'deleteFile'])->name('applicants.files.delete');

    Route::get('customers', [CustomerController::class, 'index'])->name('customers');
    Route::post('customers', [CustomerController::class, 'add'])->name('customers.add');
    Route::put('customers/{customer}', [CustomerController::class, 'update'])->name('customers.update');

    // admins only
    Route::middleware('admin')->group(function () {
        Route::get('staffs', [StaffController::class, 'index'])->name('staffs');
        Route::post('staffs', [StaffController::class, 'add'])->name('staffs.add');
        Route::put('staffs/{user}', [StaffController::class, 'update'])->name('staffs.update');
        Route::delete('staffs/{user}', [StaffController::class, 'delete'])->name('staffs.delete');

        Route::delete('applicants/{applicant}', [ApplicantController::class, 'delete'])->name('applicants.delete');
        Route::delete('customers/{customer}', [CustomerController::class, 'delete'])->name('customers.delete');
    });
});

Route::middleware(['auth', 'email.2fa'])->group(function () {
    require __DIR__.'/settings.php';
});