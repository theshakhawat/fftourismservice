<?php

namespace Database\Seeders;

use App\Enums\TourType;
use App\Models\Destination;
use App\Models\TourPackage;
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
            ['title' => "Cox's Bazar Holiday", 'destination' => 'coxs-bazar', 'tour_type' => TourType::Beach, 'days' => 3, 'nights' => 2, 'price' => 8500, 'image' => 'packages/coxs-bazar-holiday.jpg'],
            ['title' => 'Sajek Valley Tour', 'destination' => 'sajek-valley', 'tour_type' => TourType::Hill, 'days' => 3, 'nights' => 2, 'price' => 9900, 'image' => 'packages/sajek-valley-tour.jpg'],
            ['title' => 'Sylhet Nature Tour', 'destination' => 'sylhet', 'tour_type' => TourType::Nature, 'days' => 2, 'nights' => 1, 'price' => 6500, 'image' => 'packages/sylhet-nature-tour.jpg'],
            ['title' => 'Nepal Explorer', 'destination' => 'nepal', 'tour_type' => TourType::International, 'days' => 5, 'nights' => 4, 'price' => 45000, 'image' => 'packages/nepal-explorer.jpg'],
        ];

        $destinations = Destination::query()->pluck('id', 'slug');

        foreach ($packages as $order => $package) {
            TourPackage::updateOrCreate(
                ['slug' => Str::slug($package['title'])],
                [
                    'destination_id' => $destinations[$package['destination']] ?? null,
                    'title' => $package['title'],
                    'tour_type' => $package['tour_type'],
                    'duration_days' => $package['days'],
                    'duration_nights' => $package['nights'],
                    'price' => $package['price'],
                    'image' => $this->storeSeedImage($package['image']),
                    'inclusions' => ['hotel', 'transport', 'meals'],
                    'is_featured' => true,
                    'sort_order' => $order + 1,
                ],
            );
        }
    }
}
