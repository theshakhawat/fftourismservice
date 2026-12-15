<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Http\Requests\Frontend\StoreBookingRequest;
use App\Models\Booking;
use App\Models\TourPackage;
use App\Models\User;
use App\Notifications\BookingRequested;
use Illuminate\Support\Facades\Notification;
use Symfony\Component\HttpFoundation\Response;

class BookingController extends Controller
{
    /**
     * Book a tour package for the traveler (a guest gets an account), notify every admin,
     * then go to the payment page. Prices are taken from the package, never from the form.
     */
    public function store(StoreBookingRequest $request, TourPackage $tourPackage): Response
    {
        $details = $request->safe()->except('website');
        $traveler = $request->traveler();

        $booking = Booking::create([
            ...$details,
            'tour_package_id' => $tourPackage->id,
            'package_title' => $tourPackage->title,
            'user_id' => $traveler->id,
            'unit_price' => $tourPackage->price,
            'child_unit_price' => $tourPackage->child_price,
            'estimated_total' => $tourPackage->priceFor($details['adults'], $details['children']),
            'ip_address' => $request->ip(),
        ]);

        Notification::send(User::query()->admins()->get(), new BookingRequested($booking));

        return $this->checkoutOrShow($booking, "Booking {$booking->reference} was sent. Our team will contact you to confirm it.");
    }
}
