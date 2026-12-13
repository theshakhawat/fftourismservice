<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ServiceSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $services = [
            ['title' => 'Tour Packages', 'icon' => 'plane'],
            ['title' => 'Hotel Booking', 'icon' => 'hotel'],
            ['title' => 'Transport / Car Rental', 'icon' => 'car'],
            ['title' => 'Visa Assistance', 'icon' => 'visa'],
            ['title' => 'Group Tour', 'icon' => 'group'],
            ['title' => 'Corporate Tour', 'icon' => 'corporate'],
        ];

        foreach ($services as $order => $service) {
            Service::updateOrCreate(
                ['slug' => Str::slug($service['title'])],
                [...$service, 'sort_order' => $order + 1],
            );
        }
    }
}
