<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('applicants', function (Blueprint $table) {
            $table->id();
            $table->string('full_name');
            $table->string('email')->nullable();
            $table->string('phone_number')->nullable();
            $table->string('gender')->nullable();
            $table->date('date_of_birth')->nullable();
            $table->string('nationality')->nullable();
            $table->string('address')->nullable();
            $table->string('position_applied')->nullable();
            $table->string('status')->default('new');
            $table->text('passport_number')->nullable(); // text, because it is stored encrypted
            $table->date('passport_expiry')->nullable();
            $table->string('german_certificate')->nullable();
            $table->string('german_level')->nullable();
            $table->string('drivers_license')->default('none');
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('applicant_files', function (Blueprint $table) {
            $table->id();
            $table->foreignId('applicant_id')->constrained()->cascadeOnDelete();
            $table->string('type'); // cv or document
            $table->string('original_name');
            $table->string('path');
            $table->string('mime_type')->nullable();
            $table->unsignedBigInteger('size')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('applicant_files');
        Schema::dropIfExists('applicants');
    }
};