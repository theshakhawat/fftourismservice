<?php

namespace Database\Factories;

use App\Models\Service;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Service>
 */
class ServiceFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = fake()->unique()->words(2, true);

        return [
            'title' => Str::title($title),
            'slug' => Str::slug($title),
            'icon' => fake()->randomElement(['plane', 'hotel', 'car', 'visa', 'group', 'corporate']),
            'description' => fake()->sentence(),
            'link' => null,
            'is_published' => true,
            'sort_order' => 0,
        ];
    }

    /**
     * Indicate that the service is hidden from the website.
     */
    public function unpublished(): static
    {
        return $this->state(fn (array $attributes) => ['is_published' => false]);
    }
}
