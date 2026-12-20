<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ApplicantFile extends Model
{
    protected $fillable = [
        'applicant_id',
        'type',
        'original_name',
        'path',
        'mime_type',
        'size',
    ];
}