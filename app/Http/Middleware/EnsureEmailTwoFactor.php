<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureEmailTwoFactor
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && ! $request->session()->get('email_2fa_passed')) {
            if (! $user->email_2fa_code || $user->email_2fa_expires_at?->isPast()) {
                $user->sendTwoFactorCode();
            }

            return redirect()->route('two-factor-email.show');
        }

        return $next($request);
    }
}