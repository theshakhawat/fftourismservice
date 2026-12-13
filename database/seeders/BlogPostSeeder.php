<?php

namespace Database\Seeders;

use App\Models\BlogPost;
use Database\Seeders\Concerns\StoresSeedImages;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class BlogPostSeeder extends Seeder
{
    use StoresSeedImages;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $posts = [
            [
                'title' => '10 Travel Tips for Your Next Trip',
                'image' => 'blog/10-travel-tips-for-your-next-trip.jpg',
                'excerpt' => 'Simple, practical tips to plan, pack and travel smarter on your next adventure.',
                'published_at' => '2026-12-05 10:00:00',
            ],
            [
                'title' => "Why Cox's Bazar is a Must-Visit Destination",
                'image' => 'blog/why-coxs-bazar-is-a-must-visit.jpg',
                'excerpt' => "The world's longest natural sea beach, fresh seafood and unforgettable sunsets.",
                'published_at' => '2026-12-02 10:00:00',
            ],
            [
                'title' => 'Best Time to Travel Around Bangladesh',
                'image' => 'blog/best-time-to-travel-in-bangladesh.jpg',
                'excerpt' => 'A season-by-season guide to the hills, beaches and tea gardens of Bangladesh.',
                'published_at' => '2026-11-28 10:00:00',
            ],
        ];

        foreach ($posts as $post) {
            BlogPost::updateOrCreate(
                ['slug' => Str::slug($post['title'])],
                [...$post, 'image' => $this->storeSeedImage($post['image'])],
            );
        }
    }
}
