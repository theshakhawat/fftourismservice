<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Categories, tags, author, view counts and comment settings for blog posts.
     */
    public function up(): void
    {
        Schema::table('blog_posts', function (Blueprint $table) {
            $table->foreignId('blog_category_id')->nullable()->after('id')->constrained()->nullOnDelete();
            $table->foreignId('user_id')->nullable()->after('blog_category_id')->constrained()->nullOnDelete();
            $table->json('tags')->nullable()->after('image');
            $table->boolean('is_featured')->default(false)->after('tags');
            $table->boolean('allow_comments')->default(true)->after('is_featured');
            $table->unsignedInteger('views')->default(0)->after('allow_comments');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('blog_posts', function (Blueprint $table) {
            $table->dropConstrainedForeignId('blog_category_id');
            $table->dropConstrainedForeignId('user_id');
            $table->dropColumn(['tags', 'is_featured', 'allow_comments', 'views']);
        });
    }
};
