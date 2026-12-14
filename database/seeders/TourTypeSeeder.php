<?php

namespace Database\Seeders;

use App\Models\TourType;
use Illuminate\Database\Seeder;

class TourTypeSeeder extends Seeder
{
    /**
     * The starting tour types; admins can add more or rename them later.
     *
     * @var array<int, array{slug: string, name: string, icon: string}>
     */
    public const array TYPES = [
        ['slug' => 'beach', 'name' => 'Beach Tour', 'icon' => 'palmtree'],
        ['slug' => 'hill', 'name' => 'Hill Tour', 'icon' => 'mountain'],
        ['slug' => 'nature', 'name' => 'Nature Tour', 'icon' => 'trees'],
        ['slug' => 'international', 'name' => 'International Tour', 'icon' => 'globe'],
    ];

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        foreach (self::TYPES as $order => $type) {
            TourType::query()->firstOrCreate(
                ['slug' => $type['slug']],
                ['name' => $type['name'], 'icon' => $type['icon'], 'sort_order' => $order + 1],
            );
        }
    }
}
