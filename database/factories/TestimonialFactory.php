<?php

namespace Database\Factories;

use App\Models\Testimonial;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Testimonial>
 */
class TestimonialFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'location' => fake()->city().', Bangladesh',
            'avatar' => null,
            'message' => fake()->sentence(18),
            'rating' => fake()->numberBetween(4, 5),
            'is_published' => true,
            'sort_order' => 0,
        ];
    }

    /**
     * Indicate that the testimonial is hidden.
     */
    public function unpublished(): static
    {
        return $this->state(fn (array $attributes) => ['is_published' => false]);
    }
}
