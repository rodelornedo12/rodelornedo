<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Models\Concerns\LogsActivity;

class Applicant extends Model
{
    use LogsActivity;
    
    public function activityLabel(): string
    {
        return 'applicant';
    }

    public function activityName(): string
    {
        return $this->full_name;
    }
    protected $fillable = [
        'full_name',
        'email',
        'phone_number',
        'gender',
        'date_of_birth',
        'nationality',
        'address',
        'country_code',
        'state_code',
        'city',
        'district',
        'postal_code',
        'street',
        'position_applied',
        'status',
        'passport_number',
        'passport_expiry',
        'german_certificate',
        'german_level',
        'drivers_license',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'passport_number' => 'encrypted',
        ];
    }

    public function files(): HasMany
    {
        return $this->hasMany(ApplicantFile::class);
    }
}