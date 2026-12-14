<?php

namespace Database\Factories;

use App\Models\Visa;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Visa>
 */
class VisaFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'country' => fake()->unique()->country(),
            'visa_type' => 'Tourist Visa',
            'title' => null,
            'image' => null,
            'price' => fake()->numberBetween(30, 400) * 100,
            'price_note' => 'Visa Fee + Service Charge',
            'processing_time' => '10-15 working days',
            'validity' => '3 months',
            'entry_type' => 'Single entry',
            'overview' => fake()->sentence(20),
            'requirements' => [
                ['title' => 'Passport', 'points' => ['Valid for at least 6 months.', 'Two blank pages.']],
                ['title' => 'Photographs', 'points' => ['Two recent photos with a white background.']],
            ],
            'notes' => null,
            'is_published' => true,
            'sort_order' => 0,
        ];
    }

    /**
     * Indicate that the visa is hidden from the website.
     */
    public function unpublished(): static
    {
        return $this->state(fn (array $attributes) => ['is_published' => false]);
    }
}
