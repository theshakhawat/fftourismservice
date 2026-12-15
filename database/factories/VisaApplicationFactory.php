<?php

namespace Database\Factories;

use App\Enums\VisaApplicationStatus;
use App\Models\Visa;
use App\Models\VisaApplication;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<VisaApplication>
 */
class VisaApplicationFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'visa_id' => Visa::factory(),
            'visa_name' => fn (array $attributes): string => ($visa = Visa::query()->find($attributes['visa_id']))
                ? "{$visa->country} – {$visa->visa_type}"
                : 'Thailand – Tourist Visa',
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'phone' => '017'.fake()->numerify('########'),
            'travelers' => fake()->numberBetween(1, 4),
            'unit_price' => 5000,
            'total_amount' => fn (array $attributes): int => $attributes['unit_price'] * $attributes['travelers'],
            'travel_date' => fake()->dateTimeBetween('+2 weeks', '+3 months'),
            'message' => null,
            'status' => VisaApplicationStatus::Pending,
        ];
    }

    /**
     * Indicate that the team is working on the application.
     */
    public function processing(): static
    {
        return $this->state(fn (array $attributes) => ['status' => VisaApplicationStatus::Processing]);
    }
}
