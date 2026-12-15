<?php

namespace Database\Factories;

use App\Enums\PaymentStatus;
use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Payment>
 */
class PaymentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'payable_type' => (new Booking)->getMorphClass(),
            'payable_id' => Booking::factory(),
            'amount' => fake()->numberBetween(5, 80) * 1000,
            'status' => PaymentStatus::Pending,
        ];
    }

    /**
     * Indicate that SSLCommerz confirmed the payment.
     */
    public function paid(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => PaymentStatus::Paid,
            'val_id' => fake()->uuid(),
            'card_type' => 'BKASH-BKash',
            'paid_at' => now(),
        ]);
    }
}
