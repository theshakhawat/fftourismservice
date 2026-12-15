<?php

namespace App\Http\Controllers\Admin;

use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\BookingFilterRequest;
use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    /**
     * List booking requests, newest first.
     */
    public function index(BookingFilterRequest $request): Response
    {
        $status = $request->status();
        $search = $request->search();

        $bookings = Booking::query()
            ->when($status !== 'all', fn (Builder $query) => $query->where('status', $status))
            ->when($search !== '', function (Builder $query) use ($search) {
                $query->where(function (Builder $query) use ($search) {
                    $query->where('reference', 'like', "%{$search}%")
                        ->orWhere('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('package_title', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->latest('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Booking $booking) => [
                'id' => $booking->id,
                'reference' => $booking->reference,
                'name' => $booking->name,
                'email' => $booking->email,
                'package' => $booking->package_title,
                'travel_date' => $booking->travel_date->format('j M Y'),
                'travelers' => $booking->travelerCount(),
                'estimated_total' => $booking->estimated_total,
                'is_paid' => $booking->isPaid(),
                'status' => $booking->status->value,
                'status_label' => $booking->status->label(),
                'received' => $booking->created_at->diffForHumans(),
                'received_at' => $booking->created_at->format('j M Y, g:i A'),
            ]);

        $counts = Booking::query()->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');

        return Inertia::render('Admin/Bookings', [
            'bookings' => $bookings,
            'filters' => ['status' => $status, 'search' => $search],
            'counts' => [
                'all' => (int) $counts->sum(),
                ...collect(BookingStatus::cases())->mapWithKeys(fn (BookingStatus $case) => [
                    $case->value => (int) ($counts[$case->value] ?? 0),
                ]),
            ],
        ]);
    }

    /**
     * Show one booking request. Opening it marks its notifications as read.
     */
    public function show(Request $request, Booking $booking): Response
    {
        $booking->load(['tourPackage', 'payments']);

        $request->user()
            ->unreadNotifications()
            ->where('data->booking_id', $booking->id)
            ->update(['read_at' => now()]);

        return Inertia::render('Admin/BookingDetails', [
            'booking' => [
                'id' => $booking->id,
                'reference' => $booking->reference,
                'status' => $booking->status->value,
                'status_label' => $booking->status->label(),
                'name' => $booking->name,
                'email' => $booking->email,
                'phone' => $booking->phone,
                'note' => $booking->note,
                'package' => $booking->package_title,
                'package_url' => $booking->tourPackage ? route('packages.show', $booking->tourPackage, absolute: false) : null,
                'package_edit_url' => $booking->tourPackage ? route('admin.packages.edit', $booking->tourPackage, absolute: false) : null,
                'travel_date' => $booking->travel_date->format('l, j F Y'),
                'adults' => $booking->adults,
                'children' => $booking->children,
                'infants' => $booking->infants,
                'unit_price' => $booking->unit_price,
                'child_unit_price' => $booking->child_unit_price,
                'estimated_total' => $booking->estimated_total,
                'has_account' => $booking->user_id !== null,
                'paid_at' => $booking->paid_at?->format('j M Y, g:i A'),
                'ip_address' => $booking->ip_address,
                'received' => $booking->created_at->diffForHumans(),
                'received_at' => $booking->created_at->format('l, j F Y \a\t g:i A'),
            ],
            'statuses' => BookingStatus::options(),
            'payments' => $booking->payments->map(fn (Payment $payment) => self::presentPayment($payment))->all(),
        ]);
    }

    /**
     * An SSLCommerz payment attempt as shown to admins.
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
            'bank_tran_id' => $payment->bank_tran_id,
            'reason' => $payment->failure_reason,
            'date' => ($payment->paid_at ?? $payment->created_at)->format('j M Y, g:i A'),
        ];
    }

    /**
     * Confirm or cancel a booking, or set it back to pending.
     */
    public function update(Request $request, Booking $booking): RedirectResponse
    {
        $status = BookingStatus::from(
            $request->validate(['status' => ['required', Rule::enum(BookingStatus::class)]])['status']
        );

        $booking->update(['status' => $status]);

        Inertia::flash('success', "Booking {$booking->reference} is now {$status->label()}.");

        return back();
    }

    /**
     * Delete a booking and the notifications that point to it.
     */
    public function destroy(Booking $booking): RedirectResponse
    {
        DatabaseNotification::query()
            ->where('data->booking_id', $booking->id)
            ->delete();

        $booking->delete();

        Inertia::flash('success', "Booking {$booking->reference} was deleted.");

        return to_route('admin.bookings.index');
    }
}
