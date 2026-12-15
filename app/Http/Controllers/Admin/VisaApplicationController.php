<?php

namespace App\Http\Controllers\Admin;

use App\Enums\VisaApplicationStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\VisaApplicationFilterRequest;
use App\Models\Payment;
use App\Models\VisaApplication;
use App\Models\VisaApplicationDocument;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class VisaApplicationController extends Controller
{
    /**
     * List visa applications, newest first.
     */
    public function index(VisaApplicationFilterRequest $request): Response
    {
        $status = $request->status();
        $search = $request->search();

        $applications = VisaApplication::query()
            ->withCount('documents')
            ->when($status !== 'all', fn (Builder $query) => $query->where('status', $status))
            ->when($search !== '', function (Builder $query) use ($search) {
                $query->where(function (Builder $query) use ($search) {
                    $query->where('reference', 'like', "%{$search}%")
                        ->orWhere('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('visa_name', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->latest('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (VisaApplication $application) => [
                'id' => $application->id,
                'reference' => $application->reference,
                'name' => $application->name,
                'phone' => $application->phone,
                'visa' => $application->visa_name,
                'travelers' => $application->travelers,
                'travel_date' => $application->travel_date?->format('j M Y'),
                'documents_count' => $application->documents_count,
                'total' => $application->total_amount,
                'is_paid' => $application->isPaid(),
                'status' => $application->status->value,
                'status_label' => $application->status->label(),
                'received' => $application->created_at->diffForHumans(),
                'received_at' => $application->created_at->format('j M Y, g:i A'),
            ]);

        $counts = VisaApplication::query()->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');

        return Inertia::render('Admin/VisaApplications', [
            'applications' => $applications,
            'filters' => ['status' => $status, 'search' => $search],
            'statuses' => VisaApplicationStatus::options(),
            'counts' => [
                'all' => (int) $counts->sum(),
                ...collect(VisaApplicationStatus::cases())->mapWithKeys(fn (VisaApplicationStatus $case) => [
                    $case->value => (int) ($counts[$case->value] ?? 0),
                ]),
            ],
        ]);
    }

    /**
     * Show one application with its documents. Opening it marks its notifications as read.
     */
    public function show(Request $request, VisaApplication $visaApplication): Response
    {
        $visaApplication->load(['visa', 'documents', 'user', 'payments']);

        $request->user()
            ->unreadNotifications()
            ->where('data->visa_application_id', $visaApplication->id)
            ->update(['read_at' => now()]);

        return Inertia::render('Admin/VisaApplicationDetails', [
            'application' => [
                'id' => $visaApplication->id,
                'reference' => $visaApplication->reference,
                'status' => $visaApplication->status->value,
                'status_label' => $visaApplication->status->label(),
                'visa' => $visaApplication->visa_name,
                'visa_url' => $visaApplication->visa ? route('visas.show', $visaApplication->visa, absolute: false) : null,
                'visa_edit_url' => $visaApplication->visa ? route('admin.visas.edit', $visaApplication->visa, absolute: false) : null,
                'name' => $visaApplication->name,
                'email' => $visaApplication->email,
                'phone' => $visaApplication->phone,
                'travelers' => $visaApplication->travelers,
                'unit_price' => $visaApplication->unit_price,
                'total' => $visaApplication->total_amount,
                'paid_at' => $visaApplication->paid_at?->format('j M Y, g:i A'),
                'travel_date' => $visaApplication->travel_date?->format('l, j F Y'),
                'message' => $visaApplication->message,
                'traveler_url' => $visaApplication->user && ! $visaApplication->user->isAdmin()
                    ? route('admin.travelers.show', $visaApplication->user, absolute: false)
                    : null,
                'has_account' => $visaApplication->user_id !== null,
                'ip_address' => $visaApplication->ip_address,
                'received' => $visaApplication->created_at->diffForHumans(),
                'received_at' => $visaApplication->created_at->format('l, j F Y \a\t g:i A'),
            ],
            'documents' => $this->documentChecklist($visaApplication),
            'payments' => $visaApplication->payments->map(fn (Payment $payment) => BookingController::presentPayment($payment))->all(),
        ]);
    }

    /**
     * Move an application along: processing, approved, rejected, or back to new.
     */
    public function update(Request $request, VisaApplication $visaApplication): RedirectResponse
    {
        $status = VisaApplicationStatus::from(
            $request->validate(['status' => ['required', Rule::enum(VisaApplicationStatus::class)]])['status']
        );

        $visaApplication->update(['status' => $status]);

        Inertia::flash('success', "Application {$visaApplication->reference} is now {$status->label()}.");

        return back();
    }

    /**
     * Delete an application, its files and the notifications that point to it.
     */
    public function destroy(VisaApplication $visaApplication): RedirectResponse
    {
        DatabaseNotification::query()
            ->where('data->visa_application_id', $visaApplication->id)
            ->delete();

        $visaApplication->delete();

        Inertia::flash('success', "Application {$visaApplication->reference} was deleted.");

        return to_route('admin.visa-applications.index');
    }

    /**
     * Open an uploaded file in the browser, or download it with ?download=1.
     */
    public function document(Request $request, VisaApplication $visaApplication, VisaApplicationDocument $document): StreamedResponse
    {
        $disk = Storage::disk(VisaApplicationDocument::DISK);

        abort_unless($disk->exists($document->path), 404);

        $inline = $document->isPreviewable() && ! $request->boolean('download');

        return $disk->response($document->path, $document->original_name, [
            'Content-Type' => $document->mime_type ?? 'application/octet-stream',
            'X-Content-Type-Options' => 'nosniff',
        ], $inline ? 'inline' : 'attachment');
    }

    /**
     * Every document the visa asks for, with the files uploaded for it; documents the visa
     * no longer lists still show when files were uploaded for them.
     *
     * @return array<int, array{title: string, optional: bool, files: array<int, array<string, mixed>>}>
     */
    private function documentChecklist(VisaApplication $application): array
    {
        $files = $application->documents->groupBy('requirement');

        $checklist = collect($application->visa?->documentRequirements() ?? [])
            ->map(fn (array $requirement): array => ['title' => $requirement['title'], 'optional' => $requirement['optional']]);

        foreach ($files as $title => $documents) {
            if (! $checklist->contains('title', $title)) {
                $checklist->push(['title' => (string) $title, 'optional' => (bool) $documents->first()->is_optional]);
            }
        }

        return $checklist
            ->map(fn (array $item): array => [
                ...$item,
                'files' => ($files[$item['title']] ?? collect())
                    ->map(fn (VisaApplicationDocument $document): array => [
                        'id' => $document->id,
                        'name' => $document->original_name,
                        'size' => $document->size,
                        'is_image' => str_starts_with((string) $document->mime_type, 'image/'),
                        'url' => route('admin.visa-applications.documents.show', [$application, $document], absolute: false),
                    ])
                    ->values()
                    ->all(),
            ])
            ->values()
            ->all();
    }
}
