<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Http\Requests\Frontend\StoreBookingRequest;
use App\Models\Booking;
use App\Models\TourPackage;
use App\Models\User;
use App\Notifications\BookingRequested;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Notification;
use Inertia\Inertia;

class BookingController extends Controller
{
    /**
     * Save a booking request for a tour package and notify every admin.
     * Prices are taken from the package, never from the form.
     */
    public function store(StoreBookingRequest $request, TourPackage $tourPackage): RedirectResponse
    {
        $details = $request->safe()->except('website');
        $booking = Booking::create([
            ...$details,
            'tour_package_id' => $tourPackage->id,
            'package_title' => $tourPackage->title,
            'user_id' => $request->user()?->id,
            'unit_price' => $tourPackage->price,
            'child_unit_price' => $tourPackage->child_price,
            'estimated_total' => $tourPackage->priceFor($details['adults'], $details['children']),
            'ip_address' => $request->ip(),
        ]);

        Notification::send(User::query()->admins()->get(), new BookingRequested($booking));

        Inertia::flash('booking', [
            'reference' => $booking->reference,
            'travel_date' => $booking->travel_date->format('l, j F Y'),
            'email' => $booking->email,
            'phone' => $booking->phone,
        ]);

        return back();
    }
}
