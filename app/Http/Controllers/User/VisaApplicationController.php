<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\VisaApplication;
use App\Models\VisaApplicationDocument;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class VisaApplicationController extends Controller
{
    /**
     * The traveler's visa applications, newest first.
     */
    public function index(Request $request): Response
    {
        $applications = $request->user()->visaApplications()
            ->withCount('documents')
            ->latest()
            ->latest('id')
            ->paginate(10)
            ->through(fn (VisaApplication $application) => [
                'reference' => $application->reference,
                'visa' => $application->visa_name,
                'travelers' => $application->travelers,
                'total' => $application->total_amount,
                'documents_count' => $application->documents_count,
                'status' => $application->status->value,
                'status_label' => $application->status->label(),
                'is_paid' => $application->isPaid(),
                'can_pay' => $application->canBePaidOnline(),
                'applied_at' => $application->created_at->format('j M Y'),
            ]);

        return Inertia::render('User/VisaApplications', ['applications' => $applications]);
    }

    /**
     * One application, with its documents, payment and, after SSLCommerz, the payment result.
     */
    public function show(Request $request, VisaApplication $visaApplication): Response
    {
        $this->ensureOwnedBy($request, $visaApplication);
        $visaApplication->load(['payments', 'documents', 'visa']);

        return Inertia::render('User/VisaApplicationDetails', [
            'application' => [
                'reference' => $visaApplication->reference,
                'visa' => $visaApplication->visa_name,
                'visa_url' => $visaApplication->visa?->is_published ? route('visas.show', $visaApplication->visa, absolute: false) : null,
                'travelers' => $visaApplication->travelers,
                'unit_price' => $visaApplication->unit_price,
                'total' => $visaApplication->total_amount,
                'travel_date' => $visaApplication->travel_date?->format('l, j F Y'),
                'message' => $visaApplication->message,
                'status' => $visaApplication->status->value,
                'status_label' => $visaApplication->status->label(),
                'applied_at' => $visaApplication->created_at->format('j M Y, g:i A'),
                'paid_at' => $visaApplication->paid_at?->format('j M Y, g:i A'),
                'can_pay' => $visaApplication->canBePaidOnline(),
                'pay_url' => route('user.visa-applications.pay', $visaApplication, absolute: false),
            ],
            'documents' => $visaApplication->documents
                ->groupBy('requirement')
                ->map(fn ($files, string $requirement) => [
                    'title' => $requirement,
                    'files' => $files->map(fn (VisaApplicationDocument $document) => $document->original_name)->values()->all(),
                ])
                ->values()
                ->all(),
            'payments' => $visaApplication->payments->map(fn (Payment $payment) => BookingController::presentPayment($payment))->all(),
            'paymentResult' => in_array($request->query('payment'), ['success', 'pending', 'failed', 'cancelled'], true) ? $request->query('payment') : null,
        ]);
    }

    /**
     * Try paying again, e.g. after a failed or cancelled payment.
     */
    public function pay(Request $request, VisaApplication $visaApplication): HttpResponse
    {
        $this->ensureOwnedBy($request, $visaApplication);

        if (! $visaApplication->canBePaidOnline()) {
            Inertia::flash('error', $visaApplication->isPaid() ? 'This application is already paid.' : 'Online payment is not available for this application.');

            return to_route('user.visa-applications.show', $visaApplication);
        }

        return $this->checkoutOrShow($visaApplication, '');
    }

    /**
     * Travelers only see their own applications.
     */
    private function ensureOwnedBy(Request $request, VisaApplication $visaApplication): void
    {
        abort_unless($visaApplication->user_id === $request->user()->id, 404);
    }
}
