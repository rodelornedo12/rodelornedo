<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('user_name'); // kept as text, so old logs still show the name if the account is deleted
            $table->string('action'); // created, updated or deleted
            $table->string('subject_type'); // customer, applicant or staff
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->string('subject_name');
            $table->string('details')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_logs');
    }
};