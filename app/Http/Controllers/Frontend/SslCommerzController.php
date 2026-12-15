<?php

namespace App\Http\Controllers\Frontend;

use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Str;

/**
 * Where SSLCommerz sends the traveler (and its server) back after a payment.
 * These routes run without the session: the traveler's browser posts here from SSLCommerz,
 * so a new session would sign them out. The traveler then lands on their own page,
 * and the result is read from the database, never from what was posted.
 */
class SslCommerzController extends Controller
{
    /**
     * The traveler paid: ask SSLCommerz to confirm it before marking anything paid.
     */
    public function success(Request $request): RedirectResponse
    {
        $payment = $this->payment($request);

        if ($payment === null) {
            return to_route('home');
        }

        $confirmed = $payment->confirmWithSslCommerz((string) $request->input('val_id'));

        return $this->backToTraveler($payment, $confirmed ? 'success' : 'pending');
    }

    /**
     * The payment failed at SSLCommerz or the bank.
     */
    public function fail(Request $request): RedirectResponse
    {
        $payment = $this->payment($request);

        if ($payment === null) {
            return to_route('home');
        }

        $payment->markUnsuccessful(PaymentStatus::Failed, Str::limit((string) ($request->input('error') ?: 'The payment failed.'), 250));

        return $this->backToTraveler($payment, 'failed');
    }

    /**
     * The traveler cancelled on the SSLCommerz page.
     */
    public function cancel(Request $request): RedirectResponse
    {
        $payment = $this->payment($request);

        if ($payment === null) {
            return to_route('home');
        }

        $payment->markUnsuccessful(PaymentStatus::Cancelled, 'Cancelled by the traveler.');

        return $this->backToTraveler($payment, 'cancelled');
    }

    /**
     * Instant Payment Notification: SSLCommerz's server tells us about a payment,
     * even when the traveler closed the browser before coming back.
     */
    public function ipn(Request $request): Response
    {
        $payment = $this->payment($request);

        if ($payment === null) {
            return response('Unknown transaction', 404);
        }

        match (strtoupper((string) $request->input('status'))) {
            'VALID', 'VALIDATED' => $payment->confirmWithSslCommerz((string) $request->input('val_id')),
            'FAILED' => $payment->markUnsuccessful(PaymentStatus::Failed, 'The payment failed.'),
            'CANCELLED' => $payment->markUnsuccessful(PaymentStatus::Cancelled, 'Cancelled by the traveler.'),
            default => null,
        };

        return response('OK');
    }

    /**
     * The payment attempt named by SSLCommerz's tran_id.
     */
    private function payment(Request $request): ?Payment
    {
        $tranId = (string) $request->input('tran_id');

        return $tranId === '' ? null : Payment::query()->with('payable')->firstWhere('tran_id', $tranId);
    }

    /**
     * Back to the traveler's booking or visa application page, which shows the result.
     */
    private function backToTraveler(Payment $payment, string $result): RedirectResponse
    {
        if ($payment->payable === null) {
            return to_route('home');
        }

        return redirect()->to($payment->payable->paymentPageUrl().'?payment='.$result);
    }
}
