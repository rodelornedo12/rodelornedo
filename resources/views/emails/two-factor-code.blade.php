<x-mail::message>
# Your verification code

Hello {{ $name }},

Use this code to finish signing in to **{{ config('app.name') }}**:

<x-mail::panel>
<div style="text-align: center; font-size: 34px; font-weight: 700; letter-spacing: 10px;">{{ $code }}</div>
</x-mail::panel>

This code expires in **10 minutes** and can only be used once.

**Never share this code with anyone.** Our team will never ask you for it.

If you did not try to sign in, you can ignore this email, and we recommend changing your password.

<small>Requested on {{ $time }} from IP address {{ $ip }}.</small>

Kind regards,<br>
The {{ config('app.name') }} team
</x-mail::message>