<?php

namespace Database\Seeders;

use App\Models\Destination;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DestinationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $destinations = [
            ['name' => "Cox's Bazar", 'location' => 'Bangladesh', 'image' => 'images/destinations/coxs-bazar.jpg'],
            ['name' => 'Sajek Valley', 'location' => 'Bangladesh', 'image' => 'images/destinations/sajek-valley.jpg'],
            ['name' => 'Sylhet', 'location' => 'Bangladesh', 'image' => 'images/destinations/sylhet.jpg'],
            ['name' => 'Srimangal', 'location' => 'Bangladesh', 'image' => 'images/destinations/srimangal.jpg'],
            ['name' => 'Nepal', 'location' => 'International', 'image' => 'images/destinations/nepal.jpg'],
        ];

        foreach ($destinations as $order => $destination) {
            Destination::updateOrCreate(
                ['slug' => Str::slug($destination['name'])],
                [...$destination, 'is_featured' => true, 'sort_order' => $order + 1],
            );
        }
    }
}
