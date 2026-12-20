<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('country_code', 2)->nullable()->after('residential_address');
            $table->string('state_code', 10)->nullable()->after('country_code');
            $table->string('city')->nullable()->after('state_code');
            $table->string('district')->nullable()->after('city');
            $table->string('postal_code', 20)->nullable()->after('district');
            $table->string('street')->nullable()->after('postal_code');
        });

        Schema::table('customers', function (Blueprint $table) {
            $table->string('country_code', 2)->nullable()->after('address');
            $table->string('state_code', 10)->nullable()->after('country_code');
            $table->string('city')->nullable()->after('state_code');
            $table->string('district')->nullable()->after('city');
            $table->string('postal_code', 20)->nullable()->after('district');
            $table->string('street')->nullable()->after('postal_code');
        });
    }

    public function down(): void
    {
        $columns = ['country_code', 'state_code', 'city', 'district', 'postal_code', 'street'];

        Schema::table('users', fn (Blueprint $table) => $table->dropColumn($columns));
        Schema::table('customers', fn (Blueprint $table) => $table->dropColumn($columns));
    }
};