<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class EmailTwoFactorController extends Controller
{
    private const MAX_ATTEMPTS = 5;
    private const RESEND_SECONDS = 60;

    public function show(Request $request)
    {
        if ($request->session()->get('email_2fa_passed')) {
            return redirect()->route('dashboard');
        }

        $user = $request->user();

        return Inertia::render('auth/two-factor-email', [
            'email' => $this->maskEmail($user->email),
            'resendIn' => $this->secondsUntilResend($user),
        ]);
    }

    public function verify(Request $request)
    {
        $request->validate(['code' => ['required', 'digits:6']]);

        $user = $request->user();

        if (! $user->email_2fa_code || $user->email_2fa_expires_at?->isPast()) {
            throw ValidationException::withMessages([
                'code' => 'This code has expired. Please request a new one.',
            ]);
        }

        if ($user->email_2fa_attempts >= self::MAX_ATTEMPTS) {
            throw ValidationException::withMessages([
                'code' => 'Too many attempts. Please request a new code.',
            ]);
        }

        if (! Hash::check($request->code, $user->email_2fa_code)) {
            $user->increment('email_2fa_attempts');
            $left = self::MAX_ATTEMPTS - $user->email_2fa_attempts;

            throw ValidationException::withMessages([
                'code' => $left > 0
                    ? "That code is incorrect. {$left} ".($left === 1 ? 'attempt' : 'attempts').' left.'
                    : 'Too many attempts. Please request a new code.',
            ]);
        }

        $user->forceFill([
            'email_2fa_code' => null,
            'email_2fa_expires_at' => null,
            'email_2fa_attempts' => 0,
        ])->save();

        $request->session()->put('email_2fa_passed', true);

        return redirect()->intended(route('dashboard'));
    }

    public function resend(Request $request)
    {
        $user = $request->user();

        if ($this->secondsUntilResend($user) > 0) {
            throw ValidationException::withMessages([
                'code' => 'Please wait a moment before requesting another code.',
            ]);
        }

        $user->sendTwoFactorCode();

        return back();
    }

    private function secondsUntilResend($user): int
    {
        if (! $user->email_2fa_expires_at) {
            return 0;
        }

        $issuedAt = $user->email_2fa_expires_at->copy()->subMinutes(10);

        return max(0, self::RESEND_SECONDS - (now()->timestamp - $issuedAt->timestamp));
    }

    private function maskEmail(string $email): string
    {
        [$name, $domain] = explode('@', $email, 2) + [1 => ''];

        return mb_substr($name, 0, 1).str_repeat('*', max(mb_strlen($name) - 1, 2)).'@'.$domain;
    }
}