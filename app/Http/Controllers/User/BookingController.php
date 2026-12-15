<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class BookingController extends Controller
{
    /**
     * The traveler's tour bookings, newest first.
     */
    public function index(Request $request): Response
    {
        $bookings = $request->user()->bookings()
            ->latest()
            ->latest('id')
            ->paginate(10)
            ->through(fn (Booking $booking) => [
                'reference' => $booking->reference,
                'package' => $booking->package_title,
                'travel_date' => $booking->travel_date->format('j M Y'),
                'travelers' => $booking->travelerCount(),
                'total' => $booking->estimated_total,
                'status' => $booking->status->value,
                'status_label' => $booking->status->label(),
                'is_paid' => $booking->isPaid(),
                'can_pay' => $booking->canBePaidOnline(),
            ]);

        return Inertia::render('User/Bookings', ['bookings' => $bookings]);
    }

    /**
     * One booking, with its payment and, after SSLCommerz, the payment result.
     */
    public function show(Request $request, Booking $booking): Response
    {
        $this->ensureOwnedBy($request, $booking);
        $booking->load(['payments', 'tourPackage']);

        return Inertia::render('User/BookingDetails', [
            'booking' => [
                'reference' => $booking->reference,
                'package' => $booking->package_title,
                'package_url' => $booking->tourPackage ? route('packages.show', $booking->tourPackage, absolute: false) : null,
                'travel_date' => $booking->travel_date->format('l, j F Y'),
                'adults' => $booking->adults,
                'children' => $booking->children,
                'infants' => $booking->infants,
                'unit_price' => $booking->unit_price,
                'child_unit_price' => $booking->child_unit_price,
                'total' => $booking->estimated_total,
                'note' => $booking->note,
                'status' => $booking->status->value,
                'status_label' => $booking->status->label(),
                'booked_at' => $booking->created_at->format('j M Y, g:i A'),
                'paid_at' => $booking->paid_at?->format('j M Y, g:i A'),
                'can_pay' => $booking->canBePaidOnline(),
                'pay_url' => route('user.bookings.pay', $booking, absolute: false),
            ],
            'payments' => $booking->payments->map(fn (Payment $payment) => self::presentPayment($payment))->all(),
            'paymentResult' => $this->paymentResult($request),
        ]);
    }

    /**
     * Try paying again, e.g. after a failed or cancelled payment.
     */
    public function pay(Request $request, Booking $booking): HttpResponse
    {
        $this->ensureOwnedBy($request, $booking);

        if (! $booking->canBePaidOnline()) {
            Inertia::flash('error', $booking->isPaid() ? 'This booking is already paid.' : 'Online payment is not available for this booking.');

            return to_route('user.bookings.show', $booking);
        }

        return $this->checkoutOrShow($booking, '');
    }

    /**
     * A payment attempt as shown to the traveler.
     *
     * @return array<string, mixed>
     */
    public static function presentPayment(Payment $payment): array
    {
        return [
            'id' => $payment->id,
            'tran_id' => $payment->tran_id,
            'amount' => $payment->amount,
            'status' => $payment->status->value,
            'status_label' => $payment->status->label(),
            'method' => $payment->card_type,
            'reason' => $payment->failure_reason,
            'date' => ($payment->paid_at ?? $payment->created_at)->format('j M Y, g:i A'),
        ];
    }

    /**
     * Travelers only see their own bookings.
     */
    private function ensureOwnedBy(Request $request, Booking $booking): void
    {
        abort_unless($booking->user_id === $request->user()->id, 404);
    }

    /**
     * The result SSLCommerz sent the traveler back with, if any.
     */
    private function paymentResult(Request $request): ?string
    {
        $result = $request->query('payment');

        return in_array($result, ['success', 'pending', 'failed', 'cancelled'], true) ? $result : null;
    }
}
