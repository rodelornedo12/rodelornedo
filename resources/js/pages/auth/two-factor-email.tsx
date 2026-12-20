import { Head, router } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const LENGTH = 6;
const RESEND_SECONDS = 60;

export default function TwoFactorEmail({
    email,
    resendIn,
}: {
    email: string;
    resendIn: number;
}) {
    const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(''));
    const [error, setError] = useState('');
    const [processing, setProcessing] = useState(false);
    const [resent, setResent] = useState(false);
    const [seconds, setSeconds] = useState(resendIn);
    const inputs = useRef<(HTMLInputElement | null)[]>([]);

    // resend countdown
    useEffect(() => {
        setSeconds(resendIn);
    }, [resendIn]);

    useEffect(() => {
        if (seconds <= 0) return;

        const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);

        return () => clearTimeout(timer);
    }, [seconds]);

    const clearDigits = () => {
        setDigits(Array(LENGTH).fill(''));
        inputs.current[0]?.focus();
    };

    const verify = (code: string) => {
        if (processing) return;

        router.post(
            '/two-factor-email',
            { code },
            {
                preserveScroll: true,
                onStart: () => {
                    setProcessing(true);
                    setError('');
                },
                onError: (errors) => {
                    setError(errors.code ?? 'Something went wrong. Please try again.');
                    clearDigits();
                },
                onFinish: () => setProcessing(false),
            },
        );
    };

    // puts characters into the boxes starting at one box, then submits when full
    const fill = (start: number, chars: string) => {
        const next = [...digits];

        chars.split('').forEach((char, k) => {
            if (start + k < LENGTH) next[start + k] = char;
        });

        setDigits(next);
        inputs.current[Math.min(start + chars.length, LENGTH - 1)]?.focus();

        if (next.every(Boolean)) verify(next.join(''));
    };

    const handleChange = (index: number, value: string) => {
        const raw = value.replace(/\D/g, '');

        if (raw === '') {
            const next = [...digits];
            next[index] = '';
            setDigits(next);
        } else if (raw.length > 1 && digits[index] === '') {
            fill(index, raw); // autofill or several digits at once
        } else {
            fill(index, raw.slice(-1));
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && digits[index] === '' && index > 0) {
            inputs.current[index - 1]?.focus();
        }
        if (e.key === 'ArrowLeft' && index > 0) inputs.current[index - 1]?.focus();
        if (e.key === 'ArrowRight' && index < LENGTH - 1) inputs.current[index + 1]?.focus();
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH);

        if (!pasted) return;

        e.preventDefault();
        fill(0, pasted);
    };

    const resend = () => {
        router.post(
            '/two-factor-email/resend',
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setResent(true);
                    setSeconds(RESEND_SECONDS);
                    setError('');
                    clearDigits();
                },
                onError: (errors) =>
                    setError(errors.code ?? 'Please wait before requesting a new code.'),
            },
        );
    };

    const code = digits.join('');

    return (
        <>
            <Head title="Two-step verification" />

            <div className="flex flex-col gap-6">
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-pink-500/10 text-pink-600 ring-1 ring-pink-500/20 dark:text-pink-400">
                    <ShieldCheck className="size-7" />
                </div>

                <p className="text-center text-sm text-muted-foreground">
                    We sent a 6-digit code to <span className="font-medium text-foreground">{email}</span>.
                    It expires in 10 minutes. Check your spam folder if you don't see it.
                </p>

                <div className="flex justify-center gap-2" onPaste={handlePaste}>
                    {digits.map((digit, index) => (
                        <Input
                            key={index}
                            ref={(el) => {
                                inputs.current[index] = el;
                            }}
                            inputMode="numeric"
                            autoComplete={index === 0 ? 'one-time-code' : 'off'}
                            aria-label={`Digit ${index + 1}`}
                            aria-invalid={!!error}
                            autoFocus={index === 0}
                            disabled={processing}
                            className="size-12 p-0 text-center text-xl font-semibold"
                            value={digit}
                            onChange={(e) => handleChange(index, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(index, e)}
                            onFocus={(e) => e.target.select()}
                        />
                    ))}
                </div>

                {error && (
                    <p className="text-center text-sm text-red-600 dark:text-red-400" role="alert">
                        {error}
                    </p>
                )}

                <Button
                    type="button"
                    disabled={processing || code.length !== LENGTH}
                    onClick={() => verify(code)}
                >
                    {processing ? 'Verifying...' : 'Verify and sign in'}
                </Button>

                <div className="space-y-2 text-center text-sm text-muted-foreground">
                    {resent && <p className="text-green-600 dark:text-green-400">A new code has been sent.</p>}

                    <p>
                        Didn't get the code?{' '}
                        {seconds > 0 ? (
                            <span>Resend in 0:{String(seconds).padStart(2, '0')}</span>
                        ) : (
                            <button type="button" onClick={resend} className="font-medium underline">
                                Resend code
                            </button>
                        )}
                    </p>

                    <p>
                        <button
                            type="button"
                            onClick={() => router.post('/logout')}
                            className="underline"
                        >
                            Cancel and sign out
                        </button>
                    </p>
                </div>
            </div>
        </>
    );
}

TwoFactorEmail.layout = {
    title: 'Two-step verification',
    description: 'Enter the 6-digit code we emailed you to finish signing in.',
};