<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Concerns\LogsActivity;

class Customer extends Model
{
    use LogsActivity;

    public function activityLabel(): string
    {
        return 'customer';
    }

    public function activityName(): string
    {
        return $this->company_name;
    }
    
    protected $fillable = [
        'company_name',
        'industry',
        'contact_person',
        'contact_number',
        'telephone_number',
        'email',
        'address',
        'country_code',
        'state_code',
        'city',
        'district',
        'postal_code',
        'street',
        'status',
        'notes',
    ];
}