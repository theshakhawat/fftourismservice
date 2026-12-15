<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Payment;
use App\Models\VisaApplication;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

abstract class Controller
{
    /**
     * Send the traveler to SSLCommerz to pay for a booking or visa application when online
     * payment is on; otherwise (or when SSLCommerz refuses) to its page in their panel.
     */
    protected function checkoutOrShow(Booking|VisaApplication $payable, string $savedMessage): Response
    {
        if (! $payable->canBePaidOnline()) {
            Inertia::flash('success', $savedMessage);

            return redirect()->to($payable->paymentPageUrl());
        }

        $checkoutUrl = Payment::startFor($payable)->checkoutUrl();

        if ($checkoutUrl === null) {
            Inertia::flash('error', 'The payment page could not be opened right now. Please try "Pay now" again in a moment.');

            return redirect()->to($payable->paymentPageUrl());
        }

        return Inertia::location($checkoutUrl);
    }
}
