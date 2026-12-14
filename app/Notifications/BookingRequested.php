<?php

namespace App\Notifications;

use App\Models\Booking;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

/**
 * Tells admins that someone asked to book a tour package.
 * Stored in the database and shown in the admin panel's notification bell.
 */
class BookingRequested extends Notification
{
    use Queueable;

    public function __construct(public Booking $booking) {}

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Data stored with the notification. `title`, `body` and `url` are what the panel displays.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $booking = $this->booking;
        $travelers = $booking->travelerCount();

        return [
            'kind' => 'booking',
            'booking_id' => $booking->id,
            'title' => "New booking request from {$booking->name}",
            'body' => sprintf(
                '%s · %s · %d %s',
                $booking->package_title,
                $booking->travel_date->format('j M Y'),
                $travelers,
                str('traveler')->plural($travelers),
            ),
            'sender' => $booking->name,
            'url' => route('admin.bookings.show', $booking, absolute: false),
        ];
    }
}
