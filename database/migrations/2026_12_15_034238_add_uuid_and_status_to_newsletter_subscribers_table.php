<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('newsletter_subscribers', function (Blueprint $table) {
            $table->uuid('uuid')->nullable()->after('id');
            $table->string('status', 20)->default('subscribed')->after('email')->index();
        });

        // Give the subscribers who signed up before this change their own uuid.
        DB::table('newsletter_subscribers')->whereNull('uuid')->orderBy('id')->each(function (object $subscriber): void {
            DB::table('newsletter_subscribers')->where('id', $subscriber->id)->update(['uuid' => (string) Str::uuid7()]);
        });

        Schema::table('newsletter_subscribers', function (Blueprint $table) {
            $table->uuid('uuid')->nullable(false)->change();
            $table->unique('uuid');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('newsletter_subscribers', function (Blueprint $table) {
            $table->dropUnique(['uuid']);
            $table->dropIndex(['status']);
            $table->dropColumn(['uuid', 'status']);
        });
    }
};
