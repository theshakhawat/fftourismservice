<?php

namespace App\Models;

use App\Enums\BookingStatus;
use App\Models\Concerns\HasOnlinePayments;
use Database\Factories\BookingFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

/**
 * A booking request sent from a tour package page. The team confirms it by phone or email.
 */
#[Fillable([
    'reference', 'tour_package_id', 'package_title', 'user_id', 'name', 'email', 'phone',
    'travel_date', 'adults', 'children', 'infants', 'unit_price', 'child_unit_price', 'estimated_total', 'paid_at',
    'note', 'status', 'ip_address',
])]
class Booking extends Model
{
    /** @use HasFactory<BookingFactory> */
    use HasFactory, HasOnlinePayments;

    /**
     * @var array<string, mixed>
     */
    protected $attributes = [
        'status' => 'pending',
    ];

    /**
     * Give every booking a short reference the traveler can quote, e.g. "FNF-7K2Q9X".
     */
    protected static function booted(): void
    {
        static::creating(function (Booking $booking): void {
            if (blank($booking->reference)) {
                do {
                    $reference = 'FNF-'.Str::upper(Str::random(6));
                } while (static::query()->where('reference', $reference)->exists());

                $booking->reference = $reference;
            }
        });
    }

    /**
     * @return BelongsTo<TourPackage, $this>
     */
    public function tourPackage(): BelongsTo
    {
        return $this->belongsTo(TourPackage::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * The amount to pay online: the estimated total.
     */
    public function paymentAmount(): int
    {
        return $this->estimated_total;
    }

    /**
     * What is being paid for, as shown on the SSLCommerz page.
     */
    public function paymentDescription(): string
    {
        return $this->package_title;
    }

    /**
     * The traveler's page for this booking.
     */
    public function paymentPageUrl(): string
    {
        return route('user.bookings.show', $this);
    }

    /**
     * Paying confirms the booking.
     */
    public function recordPayment(): void
    {
        $this->update(['paid_at' => now(), 'status' => BookingStatus::Confirmed]);
    }

    /**
     * Cancelled bookings cannot be paid.
     */
    protected function isOpenForPayment(): bool
    {
        return $this->status !== BookingStatus::Cancelled;
    }

    /**
     * Everyone travelling, infants included.
     */
    public function travelerCount(): int
    {
        return $this->adults + $this->children + $this->infants;
    }

    #[Scope]
    protected function pending(Builder $query): void
    {
        $query->where('status', BookingStatus::Pending);
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => BookingStatus::class,
            'travel_date' => 'date',
            'adults' => 'integer',
            'children' => 'integer',
            'infants' => 'integer',
            'unit_price' => 'integer',
            'child_unit_price' => 'integer',
            'estimated_total' => 'integer',
            'paid_at' => 'datetime',
        ];
    }
}
