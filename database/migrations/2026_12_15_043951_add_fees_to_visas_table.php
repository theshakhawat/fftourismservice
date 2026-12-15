<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('visas', function (Blueprint $table) {
            $table->json('fees')->nullable()->after('price');
        });

        // Visas saved before the cost breakdown existed keep their price as one line.
        DB::table('visas')->orderBy('id')->each(function (object $visa): void {
            DB::table('visas')->where('id', $visa->id)->update([
                'fees' => json_encode([['label' => 'Visa fee & service charge', 'amount' => (int) $visa->price]]),
            ]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('visas', function (Blueprint $table) {
            $table->dropColumn('fees');
        });
    }
};
