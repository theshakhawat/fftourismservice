<?php

namespace Database\Seeders;

use App\Models\Setting;
use Database\Seeders\Concerns\StoresSeedImages;
use Illuminate\Database\Seeder;

class AboutPageSeeder extends Seeder
{
    use StoresSeedImages;

    /**
     * Give the "Our story" section a photo. The text comes from config/about.php,
     * and anything an admin has already saved is left alone.
     */
    public function run(): void
    {
        $saved = Setting::get(Setting::ABOUT, []);

        if (array_key_exists('image', $saved['story'] ?? [])) {
            return;
        }

        $saved['story'] = [
            ...$saved['story'] ?? [],
            'image' => $this->storeSeedImage('packages/sylhet-nature-tour.jpg'),
        ];

        Setting::put(Setting::ABOUT, $saved);
    }
}
