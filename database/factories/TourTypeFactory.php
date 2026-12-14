<?php

namespace Database\Factories;

use App\Models\TourType;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<TourType>
 */
class TourTypeFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = Str::title(fake()->unique()->word()).' Tour';

        return [
            'name' => $name,
            'slug' => Str::slug($name),
            'icon' => fake()->randomElement(TourType::ICONS),
            'sort_order' => 0,
        ];
    }
}
