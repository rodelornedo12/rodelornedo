<?php

namespace App\Http\Controllers;

use App\Models\Applicant;
use App\Models\ApplicantFile;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ApplicantController extends Controller
{
    private const STATUSES = ['new', 'screening', 'interview', 'offer', 'hired', 'rejected'];

    private const CERTIFICATES = [
        'Goethe-Zertifikat',
        'telc Deutsch',
        'ÖSD',
        'TestDaF',
        'DSH',
        'ECL',
        'Other',
    ];

    private const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

    private const LICENSES = [
        'none', 'AM', 'A1', 'A2', 'A', 'B', 'BE',
        'C1', 'C1E', 'C', 'CE', 'D1', 'D1E', 'D', 'DE',
    ];

    private const FIELDS = [
        'id', 'full_name', 'email', 'phone_number', 'gender', 'date_of_birth',
        'nationality', 'address', 'country_code', 'state_code', 'city', 'district',
        'postal_code', 'street', 'position_applied', 'status', 'passport_number',
        'passport_expiry', 'german_certificate', 'german_level', 'drivers_license', 'notes',
    ];

    private function rules(): array
    {
        return [
            'full_name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone_number' => ['nullable', 'string', 'max:30'],
            'gender' => ['nullable', Rule::in(['male', 'female', 'other'])],
            'date_of_birth' => ['nullable', 'date', 'before_or_equal:today'],
            'nationality' => ['nullable', Rule::in(StaffController::NATIONALITIES)],
            'address' => ['nullable', 'string', 'max:500'],
            'country_code' => ['nullable', 'regex:/^[A-Z]{2}$/'],
            'state_code' => ['nullable', 'string', 'max:10'],
            'city' => ['nullable', 'string', 'max:255'],
            'district' => ['nullable', 'string', 'max:255'],
            'postal_code' => ['nullable', 'string', 'max:20'],
            'street' => ['nullable', 'string', 'max:255'],
            'position_applied' => ['nullable', 'string', 'max:255'],
            'status' => ['required', Rule::in(self::STATUSES)],
            'passport_number' => ['nullable', 'regex:/^[A-Za-z0-9]+$/', 'max:50'],
            'passport_expiry' => ['nullable', 'date'],
            'german_certificate' => ['nullable', Rule::in(self::CERTIFICATES)],
            'german_level' => ['nullable', Rule::in(self::LEVELS)],
            'drivers_license' => ['required', Rule::in(self::LICENSES)],
            'notes' => ['nullable', 'string', 'max:3000'],
            'cv' => ['nullable', 'file', 'mimes:pdf,doc,docx', 'max:10240'],
            'documents' => ['nullable', 'array', 'max:10'],
            'documents.*' => ['file', 'mimes:pdf,jpg,jpeg,png,doc,docx', 'max:10240'],
        ];
    }

    public function index()
    {
        $applicants = Applicant::with('files')->orderBy('id')->get()->map(function (Applicant $a) {
            $cv = $a->files->firstWhere('type', 'cv');

            return $a->only(self::FIELDS) + [
                'cv' => $cv ? $this->fileData($cv) : null,
                'documents' => $a->files
                    ->where('type', 'document')
                    ->map(fn (ApplicantFile $f) => $this->fileData($f))
                    ->values(),
            ];
        });

        return Inertia::render('applicants/index', [
            'applicants' => $applicants,
            'nationalities' => StaffController::NATIONALITIES,
            'certificates' => self::CERTIFICATES,
            'levels' => self::LEVELS,
            'licenses' => self::LICENSES,
        ]);
    }

    public function add(Request $request)
    {
        $data = $request->validate($this->rules());

        $applicant = Applicant::create(Arr::except($data, ['cv', 'documents']));
        $this->saveFiles($request, $applicant);

        return back();
    }

    // POST (not PUT), because browsers cannot send files with PUT
    public function update(Request $request, Applicant $applicant)
    {
        $data = $request->validate($this->rules());

        $applicant->update(Arr::except($data, ['cv', 'documents']));
        $this->saveFiles($request, $applicant);

        return back();
    }

    public function delete(Applicant $applicant)
    {
        Storage::deleteDirectory("applicants/{$applicant->id}");
        $applicant->delete();

        return back();
    }

    public function showFile(ApplicantFile $file)
    {
        abort_unless(Storage::exists($file->path), 404);

        return Storage::response($file->path, $file->original_name, [
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function deleteFile(ApplicantFile $file)
    {
        $this->removeFile($file);

        return back();
    }

    private function saveFiles(Request $request, Applicant $applicant): void
    {
        if ($request->hasFile('cv')) {
            // a new CV replaces the old one
            foreach ($applicant->files()->where('type', 'cv')->get() as $old) {
                $this->removeFile($old);
            }

            $this->storeFile($applicant, $request->file('cv'), 'cv');
        }

        foreach ($request->file('documents', []) as $file) {
            $this->storeFile($applicant, $file, 'document');
        }
    }

    private function storeFile(Applicant $applicant, UploadedFile $file, string $type): void
    {
        $size = $file->getSize();
        $mime = $file->getMimeType();
        $name = $file->getClientOriginalName();

        $applicant->files()->create([
            'type' => $type,
            'original_name' => $name,
            'path' => $file->store("applicants/{$applicant->id}"),
            'mime_type' => $mime,
            'size' => $size,
        ]);
    }

    private function removeFile(ApplicantFile $file): void
    {
        Storage::delete($file->path);
        $file->delete();
    }

    private function fileData(ApplicantFile $file): array
    {
        return [
            'id' => $file->id,
            'name' => $file->original_name,
            'size' => $file->size,
            'url' => url("/applicants/files/{$file->id}"),
        ];
    }
}