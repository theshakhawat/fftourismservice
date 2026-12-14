<?php

namespace Database\Factories;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\TourPackage;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Booking>
 */
class BookingFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $adults = fake()->numberBetween(1, 4);
        $children = fake()->numberBetween(0, 2);
        $price = fake()->numberBetween(50, 500) * 100;
        $childPrice = intdiv($price * 7, 1000) * 100;

        return [
            'tour_package_id' => TourPackage::factory(),
            'package_title' => fn (array $attributes) => TourPackage::query()->find($attributes['tour_package_id'])?->title ?? 'Tour package',
            'user_id' => null,
            'name' => fake()->name(),
            'email' => fake()->safeEmail(),
            'phone' => '+880 17'.fake()->numerify('##-######'),
            'travel_date' => fake()->dateTimeBetween('+1 week', '+3 months')->format('Y-m-d'),
            'adults' => $adults,
            'children' => $children,
            'infants' => 0,
            'unit_price' => $price,
            'child_unit_price' => $childPrice,
            'estimated_total' => $price * $adults + $childPrice * $children,
            'note' => null,
            'status' => BookingStatus::Pending,
            'ip_address' => fake()->ipv4(),
        ];
    }

    /**
     * A booking the team has confirmed.
     */
    public function confirmed(): static
    {
        return $this->state(fn (array $attributes) => ['status' => BookingStatus::Confirmed]);
    }
}
