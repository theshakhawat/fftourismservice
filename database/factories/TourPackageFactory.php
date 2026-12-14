<?php

namespace Database\Factories;

use App\Models\Destination;
use App\Models\TourPackage;
use App\Models\TourType;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<TourPackage>
 */
class TourPackageFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = fake()->unique()->words(3, true);
        $days = fake()->numberBetween(2, 7);
        $price = fake()->numberBetween(50, 500) * 100;

        return [
            'destination_id' => Destination::factory(),
            'title' => Str::title($title),
            'slug' => Str::slug($title),
            'tour_type_id' => TourType::factory(),
            'duration_days' => $days,
            'duration_nights' => $days - 1,
            'price' => $price,
            'child_price' => intdiv($price * 7, 1000) * 100,
            'max_children' => 6,
            'max_infants' => 3,
            'image' => null,
            'inclusions' => ['hotel', 'transport', 'meals'],
            'is_featured' => true,
            'sort_order' => 0,
        ];
    }

    /**
     * Indicate that the package is not featured on the home page.
     */
    public function notFeatured(): static
    {
        return $this->state(fn (array $attributes) => ['is_featured' => false]);
    }
}
