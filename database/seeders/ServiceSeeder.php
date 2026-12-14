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
            ['title' => 'Tour Packages', 'icon' => 'plane', 'link' => '/packages', 'description' => 'Ready-made holidays at home and abroad, with hotels, transport and a guide.'],
            ['title' => 'Hotel Booking', 'icon' => 'hotel', 'link' => '/contact', 'description' => 'Hand-picked hotels and resorts at the best rates for every budget.'],
            ['title' => 'Transport / Car Rental', 'icon' => 'car', 'link' => '/contact', 'description' => 'Air-conditioned cars, micro-buses and coaches with experienced drivers.'],
            ['title' => 'Visa Assistance', 'icon' => 'visa', 'link' => '/visa', 'description' => 'Document check, application and follow-up for tourist and business visas.'],
            ['title' => 'Group Tour', 'icon' => 'group', 'link' => '/contact', 'description' => 'Family, friends and student trips planned around your group and dates.'],
            ['title' => 'Corporate Tour', 'icon' => 'corporate', 'link' => '/contact', 'description' => 'Team outings, retreats and events with full planning and support.'],
        ];

        foreach ($services as $order => $service) {
            Service::updateOrCreate(
                ['slug' => Str::slug($service['title'])],
                [...$service, 'is_published' => true, 'sort_order' => $order + 1],
            );
        }
    }
}
