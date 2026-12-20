<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('applicants', function (Blueprint $table) {
            $table->string('country_code', 2)->nullable()->after('nationality');
            $table->string('state_code', 10)->nullable()->after('country_code');
            $table->string('city')->nullable()->after('state_code');
            $table->string('district')->nullable()->after('city');
            $table->string('postal_code', 20)->nullable()->after('district');
            $table->string('street')->nullable()->after('postal_code');
        });
    }

    public function down(): void
    {
        Schema::table('applicants', function (Blueprint $table) {
            $table->dropColumn([
                'country_code', 'state_code', 'city', 'district', 'postal_code', 'street',
            ]);
        });
    }
};
