<?php

namespace App\Models\Concerns;

use App\Models\Payment;
use App\Models\Setting;
use Illuminate\Database\Eloquent\Relations\MorphMany;

/**
 * Something a traveler pays for online through SSLCommerz (a tour booking or a visa application).
 * The model has `reference`, `name`, `email`, `phone` and `paid_at` columns.
 */
trait HasOnlinePayments
{
    /**
     * Remove the payment attempts with the item.
     */
    public static function bootHasOnlinePayments(): void
    {
        static::deleting(function (self $payable): void {
            $payable->payments()->delete();
        });
    }

    /**
     * The amount to pay, in taka.
     */
    abstract public function paymentAmount(): int;

    /**
     * What is being paid for, as shown on the SSLCommerz page.
     */
    abstract public function paymentDescription(): string;

    /**
     * The traveler's page for this item, where they land after paying.
     */
    abstract public function paymentPageUrl(): string;

    /**
     * Whether the item can still be paid for: not cancelled or rejected.
     */
    abstract protected function isOpenForPayment(): bool;

    /**
     * Mark the item paid (and move it along) once SSLCommerz confirms a payment.
     */
    abstract public function recordPayment(): void;

    /**
     * Online payment attempts, newest first.
     *
     * @return MorphMany<Payment, $this>
     */
    public function payments(): MorphMany
    {
        return $this->morphMany(Payment::class, 'payable')->latest('id');
    }

    /**
     * Whether SSLCommerz confirmed a payment.
     */
    public function isPaid(): bool
    {
        return $this->paid_at !== null;
    }

    /**
     * Whether the traveler can pay online now: unpaid, still open, something to pay and payments on.
     */
    public function canBePaidOnline(): bool
    {
        return ! $this->isPaid()
            && $this->isOpenForPayment()
            && $this->paymentAmount() > 0
            && Setting::acceptsOnlinePayments();
    }
}
