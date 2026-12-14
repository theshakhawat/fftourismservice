<?php

namespace Database\Seeders;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\User;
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
        $categories = collect(['Travel Tips', 'Destinations', 'Travel Guides'])
            ->mapWithKeys(fn (string $name, int $order) => [
                $name => BlogCategory::query()->firstOrCreate(
                    ['slug' => Str::slug($name)],
                    ['name' => $name, 'sort_order' => $order + 1],
                )->id,
            ]);

        $authorId = User::query()->admins()->value('id');

        $posts = [
            [
                'title' => '10 Travel Tips for Your Next Trip',
                'category' => 'Travel Tips',
                'image' => 'blog/10-travel-tips-for-your-next-trip.jpg',
                'excerpt' => 'Simple, practical tips to plan, pack and travel smarter on your next adventure.',
                'tags' => ['travel tips', 'packing', 'planning'],
                'is_featured' => true,
                'published_at' => '2026-12-05 10:00:00',
                'body' => <<<'MD'
                    A little planning makes any trip calmer and cheaper. Here are ten habits our team swears by.

                    ## Before you go

                    1. **Book early for holidays.** Eid, Puja and winter weekends fill up fast, especially in Cox's Bazar and Sajek.
                    2. **Keep copies of your documents.** Save photos of your NID, passport and tickets on your phone and in your email.
                    3. **Check the weather.** Hill roads can close after heavy rain, so plan a spare day in the monsoon.

                    ## Packing smart

                    4. Pack light: one bag you can carry yourself is enough for a week.
                    5. Bring a power bank, a small first-aid kit and a refillable water bottle.
                    6. Carry some cash. Cards and mobile payments are not accepted everywhere outside the cities.

                    ## On the road

                    7. Eat where the locals eat. It is fresher, tastier and cheaper.
                    8. Respect local customs, especially in tribal areas and places of worship.
                    9. Leave nothing behind but footprints. Take your rubbish with you.
                    10. Share your plan with someone at home and keep our support number handy.

                    > The best trips are the ones where you have time to enjoy the moment, not just collect photos.

                    Have a question before your trip? [Contact our team](/contact) and we will help you plan.
                    MD,
            ],
            [
                'title' => "Why Cox's Bazar is a Must-Visit Destination",
                'category' => 'Destinations',
                'image' => 'blog/why-coxs-bazar-is-a-must-visit.jpg',
                'excerpt' => "The world's longest natural sea beach, fresh seafood and unforgettable sunsets.",
                'tags' => ["cox's bazar", 'beach', 'bangladesh'],
                'is_featured' => false,
                'published_at' => '2026-12-02 10:00:00',
                'body' => <<<'MD'
                    Cox's Bazar has the longest natural sea beach in the world, about 120 km of golden sand along the Bay of Bengal.

                    ## What to do

                    - Watch the sunset at **Laboni** or **Sugandha** beach.
                    - Take the **Marine Drive** to Inani and Himchari, with the sea on one side and hills on the other.
                    - Visit the Buddhist temples at Ramu.
                    - Try fresh seafood at the beach-side markets in the evening.

                    ## Best time to visit

                    November to March brings calm seas and cool, dry weather. The monsoon (June to September) is beautiful but the sea can be rough.

                    ## How long to stay

                    Three days and two nights is perfect for a first visit. Add a day if you want to go on to Saint Martin's Island.

                    Ready to go? See our [Cox's Bazar holiday package](/packages).
                    MD,
            ],
            [
                'title' => 'Best Time to Travel Around Bangladesh',
                'category' => 'Travel Guides',
                'image' => 'blog/best-time-to-travel-in-bangladesh.jpg',
                'excerpt' => 'A season-by-season guide to the hills, beaches and tea gardens of Bangladesh.',
                'tags' => ['bangladesh', 'seasons', 'planning'],
                'is_featured' => false,
                'published_at' => '2026-11-28 10:00:00',
                'body' => <<<'MD'
                    Bangladesh has six seasons, and each one shows a different side of the country.

                    ## Winter (November to February)

                    The most popular time to travel. Clear skies and cool weather are perfect for **Cox's Bazar**, **Sajek Valley** and the **Sundarbans**.

                    ## Spring and summer (March to May)

                    It gets hot, but the hills are green and hotels are cheaper. Early mornings are the best time to explore.

                    ## Monsoon (June to September)

                    The rain turns **Sylhet** and **Srimangal** into a sea of green. Waterfalls like Jaflong and Ratargul swamp forest are at their best.

                    ## Autumn (October)

                    Fresh after the rains and not yet crowded. A great month for hill tracks and river trips.

                    | Destination | Best months |
                    | --- | --- |
                    | Cox's Bazar | November to March |
                    | Sajek Valley | October to February |
                    | Sylhet & Srimangal | June to October |

                    Not sure where to go? [Browse our tour packages](/packages) for ideas.
                    MD,
            ],
        ];

        foreach ($posts as $post) {
            $model = BlogPost::query()->firstOrNew(['slug' => Str::slug($post['title'])]);

            $model->fill([
                'title' => $post['title'],
                'blog_category_id' => $categories[$post['category']],
                'user_id' => $model->user_id ?? $authorId,
                'excerpt' => $post['excerpt'],
                'body' => Str::of($post['body'])->trim()->value(),
                'tags' => $post['tags'],
                'is_featured' => $post['is_featured'],
                'allow_comments' => true,
                'image' => $this->storeSeedImage($post['image']),
                'published_at' => $post['published_at'],
            ])->save();
        }
    }
}
