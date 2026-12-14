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
        Schema::create('visas', function (Blueprint $table) {
            $table->id();
            $table->string('country', 80);
            $table->string('visa_type', 60);
            $table->string('slug', 160)->unique();
            $table->string('title', 180)->nullable();
            $table->string('image')->nullable();
            $table->unsignedInteger('price');
            $table->string('price_note', 100)->nullable();
            $table->string('processing_time', 60)->nullable();
            $table->string('validity', 60)->nullable();
            $table->string('entry_type', 60)->nullable();
            $table->text('overview')->nullable();
            $table->json('requirements')->nullable();
            $table->text('notes')->nullable();
            $table->boolean('is_published')->default(true)->index();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('visas');
    }
};
