<?php

namespace Database\Seeders;

use App\Models\Destination;
use Database\Seeders\Concerns\StoresSeedImages;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DestinationSeeder extends Seeder
{
    use StoresSeedImages;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $destinations = [
            ['name' => "Cox's Bazar", 'location' => 'Bangladesh', 'image' => 'destinations/coxs-bazar.jpg'],
            ['name' => 'Sajek Valley', 'location' => 'Bangladesh', 'image' => 'destinations/sajek-valley.jpg'],
            ['name' => 'Sylhet', 'location' => 'Bangladesh', 'image' => 'destinations/sylhet.jpg'],
            ['name' => 'Srimangal', 'location' => 'Bangladesh', 'image' => 'destinations/srimangal.jpg'],
            ['name' => 'Nepal', 'location' => 'International', 'image' => 'destinations/nepal.jpg'],
        ];

        foreach ($destinations as $order => $destination) {
            Destination::updateOrCreate(
                ['slug' => Str::slug($destination['name'])],
                [
                    ...$destination,
                    'image' => $this->storeSeedImage($destination['image']),
                    'is_featured' => true,
                    'sort_order' => $order + 1,
                ],
            );
        }
    }
}
