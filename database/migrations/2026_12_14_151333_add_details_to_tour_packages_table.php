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
        Schema::table('tour_packages', function (Blueprint $table) {
            $table->text('overview')->nullable()->after('image');
            $table->json('highlights')->nullable()->after('overview');
            $table->json('itinerary')->nullable()->after('highlights');
            $table->json('included')->nullable()->after('inclusions');
            $table->json('excluded')->nullable()->after('included');
            $table->string('group_size', 60)->nullable()->after('excluded');
            $table->string('languages', 120)->nullable()->after('group_size');
            $table->text('map_embed_url')->nullable()->after('languages');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tour_packages', function (Blueprint $table) {
            $table->dropColumn([
                'overview', 'highlights', 'itinerary', 'included', 'excluded',
                'group_size', 'languages', 'map_embed_url',
            ]);
        });
    }
};
