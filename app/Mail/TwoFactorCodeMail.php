<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class TwoFactorCodeMail extends Mailable
{
    public function __construct(
        public string $code,
        public string $name,
        public string $ip,
        public string $time,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->code.' is your '.config('app.name').' verification code',
        );
    }

    public function content(): Content
    {
        return new Content(markdown: 'emails.two-factor-code');
    }
}