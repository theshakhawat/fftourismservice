<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Separate adult and child prices, and per-package limits for children and infants.
     */
    public function up(): void
    {
        Schema::table('tour_packages', function (Blueprint $table) {
            $table->unsignedInteger('child_price')->default(0)->after('price');
            $table->unsignedTinyInteger('max_children')->default(10)->after('child_price');
            $table->unsignedTinyInteger('max_infants')->default(5)->after('max_children');
        });

        // Existing packages keep charging children the same as adults until an admin changes it.
        DB::table('tour_packages')->update(['child_price' => DB::raw('price')]);

        Schema::table('bookings', function (Blueprint $table) {
            $table->unsignedInteger('child_unit_price')->default(0)->after('unit_price');
        });

        DB::table('bookings')->update(['child_unit_price' => DB::raw('unit_price')]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn('child_unit_price');
        });

        Schema::table('tour_packages', function (Blueprint $table) {
            $table->dropColumn(['child_price', 'max_children', 'max_infants']);
        });
    }
};
