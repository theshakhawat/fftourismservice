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
        Schema::table('visa_applications', function (Blueprint $table) {
            $table->unsignedInteger('unit_price')->default(0)->after('travelers');
            $table->unsignedInteger('total_amount')->default(0)->after('unit_price');
            $table->timestamp('paid_at')->nullable()->after('total_amount');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('visa_applications', function (Blueprint $table) {
            $table->dropColumn(['unit_price', 'total_amount', 'paid_at']);
        });
    }
};
