<?php

namespace App\Models\Concerns;

use App\Models\ActivityLog;
use Illuminate\Support\Str;

trait LogsActivity
{
    abstract public function activityLabel(): string;

    abstract public function activityName(): string;

    protected static function bootLogsActivity(): void
    {
        static::created(fn ($model) => $model->recordActivity('created'));
        static::updated(fn ($model) => $model->recordActivity('updated'));
        static::deleted(fn ($model) => $model->recordActivity('deleted'));
    }

    protected function recordActivity(string $action): void
    {
        $user = auth()->user();

        // only log what a logged-in person does in the app (not tinker or background jobs)
        if (! $user) {
            return;
        }

        $details = null;

        if ($action === 'updated') {
            // these change on their own (login codes, remember-me), so they are not worth logging
            $ignored = [
                'updated_at', 'remember_token', 'email_verified_at',
                'email_2fa_code', 'email_2fa_expires_at', 'email_2fa_attempts',
                'two_factor_secret', 'two_factor_recovery_codes', 'two_factor_confirmed_at',
            ];

            $changed = array_values(array_diff(array_keys($this->getChanges()), $ignored));

            if (! $changed) {
                return;
            }

            $details = Str::limit(str_replace('_', ' ', implode(', ', $changed)), 250, '');
        }

        ActivityLog::create([
            'user_id' => $user->id,
            'user_name' => $user->name,
            'action' => $action,
            'subject_type' => $this->activityLabel(),
            'subject_id' => $this->getKey(),
            'subject_name' => $this->activityName(),
            'details' => $details,
        ]);
    }
}