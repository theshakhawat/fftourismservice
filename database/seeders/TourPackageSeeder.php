<?php

namespace Database\Seeders;

use App\Models\Destination;
use App\Models\TourPackage;
use App\Models\TourType;
use Database\Seeders\Concerns\StoresSeedImages;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class TourPackageSeeder extends Seeder
{
    use StoresSeedImages;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $packages = [
            ['title' => "Cox's Bazar Holiday", 'destination' => 'coxs-bazar', 'tour_type' => 'beach', 'days' => 3, 'nights' => 2, 'price' => 8500, 'image' => 'packages/coxs-bazar-holiday.jpg'],
            ['title' => 'Sajek Valley Tour', 'destination' => 'sajek-valley', 'tour_type' => 'hill', 'days' => 3, 'nights' => 2, 'price' => 9900, 'image' => 'packages/sajek-valley-tour.jpg'],
            ['title' => 'Sylhet Nature Tour', 'destination' => 'sylhet', 'tour_type' => 'nature', 'days' => 2, 'nights' => 1, 'price' => 6500, 'image' => 'packages/sylhet-nature-tour.jpg'],
            ['title' => 'Nepal Explorer', 'destination' => 'nepal', 'tour_type' => 'international', 'days' => 5, 'nights' => 4, 'price' => 45000, 'image' => 'packages/nepal-explorer.jpg'],
        ];

        $details = $this->details();
        $destinations = Destination::query()->pluck('id', 'slug');
        $tourTypes = TourType::query()->pluck('id', 'slug');

        foreach ($packages as $order => $package) {
            TourPackage::updateOrCreate(
                ['slug' => Str::slug($package['title'])],
                [
                    'destination_id' => $destinations[$package['destination']] ?? null,
                    'title' => $package['title'],
                    'tour_type_id' => $tourTypes[$package['tour_type']],
                    'duration_days' => $package['days'],
                    'duration_nights' => $package['nights'],
                    'price' => $package['price'],
                    'child_price' => intdiv($package['price'] * 7, 1000) * 100,
                    'max_children' => 6,
                    'max_infants' => 3,
                    'image' => $this->storeSeedImage($package['image']),
                    'inclusions' => ['hotel', 'transport', 'meals'],
                    'is_featured' => true,
                    'sort_order' => $order + 1,
                    ...$details[$package['destination']] ?? [],
                ],
            );
        }
    }

    /**
     * Overview, itinerary and the rest of the details page content, by destination slug.
     *
     * @return array<string, array<string, mixed>>
     */
    private function details(): array
    {
        $languages = 'Bengali, English';

        return [
            'coxs-bazar' => [
                'overview' => "Relax on the world's longest natural sea beach. This easy-going holiday covers Cox's Bazar's best beaches, the Marine Drive to Inani and Himchari, and plenty of free time to enjoy the sunsets and fresh seafood.",
                'highlights' => [
                    'Sunset walk on Laboni and Sugandha beach',
                    'Scenic Marine Drive to Himchari and Inani',
                    'Fresh seafood dinner by the sea',
                    'Comfortable sea-view hotel stay',
                ],
                'itinerary' => [
                    ['title' => "Arrival in Cox's Bazar", 'description' => 'Pick-up from the airport or bus stand and check in to the hotel. Evening walk on Sugandha beach and dinner.'],
                    ['title' => 'Himchari & Inani beach', 'description' => 'Drive along the Marine Drive to the Himchari waterfall and the coral stones of Inani beach. Back to the hotel for sunset.'],
                    ['title' => 'Shopping & departure', 'description' => 'Visit the Burmese market for local handicrafts, then transfer to the airport or bus stand.'],
                ],
                'included' => ['Sea-view hotel accommodation', 'Daily breakfast and dinner', 'AC transport for all sightseeing', 'Airport / bus stand transfers', 'Local tour guide'],
                'excluded' => ['Air or bus tickets to Cox\'s Bazar', 'Lunch', 'Entry fees, tips and personal expenses'],
                'group_size' => 'Up to 15 people',
                'languages' => $languages,
                'map_embed_url' => "https://maps.google.com/maps?q=Cox's%20Bazar%20Beach&z=12&output=embed",
            ],
            'sajek-valley' => [
                'overview' => 'Wake up above the clouds in Sajek Valley, the "Queen of Hills" in Rangamati. The trip includes the famous jeep ride through the hills, sunrise at Konglak Hill and a visit to Hajachora waterfall in Khagrachari.',
                'highlights' => [
                    'Sunrise above the clouds at Konglak Hill',
                    'Chander Gari jeep ride through the hills',
                    'Hajachora waterfall and Alutila cave',
                    'Cottage stay in Sajek',
                ],
                'itinerary' => [
                    ['title' => 'Dhaka to Khagrachari', 'description' => 'Overnight AC bus from Dhaka. Breakfast in Khagrachari, then visit Alutila cave and Hajachora waterfall.'],
                    ['title' => 'Sajek Valley', 'description' => 'Jeep ride to Sajek in the army escort convoy. Check in to the cottage, sunset at the helipad and a barbecue dinner.'],
                    ['title' => 'Konglak Hill & return', 'description' => 'Early morning hike to Konglak Hill for sunrise. Jeep back to Khagrachari and night bus to Dhaka.'],
                ],
                'included' => ['Dhaka - Khagrachari - Dhaka AC bus', 'Chander Gari jeep for the whole trip', 'Cottage accommodation in Sajek', 'All meals during the tour', 'Tour guide'],
                'excluded' => ['Entry fees and spot tickets', 'Tips and personal expenses'],
                'group_size' => 'Up to 12 people',
                'languages' => $languages,
                'map_embed_url' => 'https://maps.google.com/maps?q=Sajek%20Valley&z=12&output=embed',
            ],
            'sylhet' => [
                'overview' => 'A short escape to green Sylhet: crystal-clear water at Jaflong, a boat ride through the Ratargul swamp forest and the tea gardens around the city.',
                'highlights' => [
                    'Boat ride in Ratargul swamp forest',
                    'Stone collection and river views at Jaflong',
                    'Walk through Malnichhara tea garden',
                ],
                'itinerary' => [
                    ['title' => 'Jaflong & tea gardens', 'description' => 'Pick-up from Sylhet, drive to Jaflong and the Dawki river. Visit Lalakhal on the way back and stay overnight in Sylhet.'],
                    ['title' => 'Ratargul & departure', 'description' => 'Boat ride in the Ratargul swamp forest, then Malnichhara tea garden before drop-off.'],
                ],
                'included' => ['Hotel accommodation in Sylhet', 'Daily breakfast', 'AC car for sightseeing', 'Boat ride in Ratargul', 'Driver cum guide'],
                'excluded' => ['Lunch and dinner', 'Entry fees, tips and personal expenses'],
                'group_size' => 'Up to 10 people',
                'languages' => $languages,
                'map_embed_url' => 'https://maps.google.com/maps?q=Sylhet&z=11&output=embed',
            ],
            'nepal' => [
                'overview' => 'See the best of Nepal in five days: the temples and old squares of Kathmandu, the lakeside town of Pokhara and a sunrise over the Annapurna range from Sarangkot.',
                'highlights' => [
                    'Sunrise over the Himalayas from Sarangkot',
                    'Boating on Phewa Lake in Pokhara',
                    'Kathmandu Durbar Square and Swayambhunath',
                    'Comfortable 3-star hotels',
                ],
                'itinerary' => [
                    ['title' => 'Arrival in Kathmandu', 'description' => 'Airport pick-up and hotel check-in. Evening free to explore Thamel.'],
                    ['title' => 'Kathmandu sightseeing', 'description' => 'Visit Kathmandu Durbar Square, Swayambhunath and Pashupatinath.'],
                    ['title' => 'Drive to Pokhara', 'description' => 'Scenic drive to Pokhara. Evening boating on Phewa Lake.'],
                    ['title' => 'Sarangkot & Pokhara', 'description' => 'Sunrise at Sarangkot, then Davis Falls, Gupteshwor cave and the World Peace Pagoda.'],
                    ['title' => 'Return & departure', 'description' => 'Drive back to Kathmandu and transfer to the airport.'],
                ],
                'included' => ['3-star hotel accommodation', 'Daily breakfast', 'Private car for all transfers and sightseeing', 'English speaking guide'],
                'excluded' => ['Air tickets and Nepal visa fee', 'Lunch and dinner', 'Entry fees, tips and personal expenses'],
                'group_size' => 'Up to 15 people',
                'languages' => $languages,
                'map_embed_url' => 'https://maps.google.com/maps?q=Pokhara%2C%20Nepal&z=10&output=embed',
            ],
        ];
    }
}
