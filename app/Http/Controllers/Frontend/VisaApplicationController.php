<?php

namespace App\Http\Controllers\Frontend;

use App\Enums\ContactSubject;
use App\Http\Controllers\Controller;
use App\Http\Requests\Frontend\StoreVisaApplicationRequest;
use App\Models\ContactMessage;
use App\Models\User;
use App\Models\Visa;
use App\Notifications\ContactMessageReceived;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Notification;

class VisaApplicationController extends Controller
{
    /**
     * Save a visa help request as a contact message and tell the admins.
     */
    public function store(StoreVisaApplicationRequest $request, Visa $visa): RedirectResponse
    {
        abort_unless($visa->is_published, 404);

        $details = collect([
            "Visa: {$visa->country} – {$visa->visa_type}",
            'Travelers: '.$request->validated('travelers'),
            $request->validated('travel_date')
                ? 'Planned travel date: '.Carbon::parse($request->validated('travel_date'))->format('j M Y')
                : null,
        ])->filter()->implode("\n");

        $note = trim((string) $request->validated('message'));

        $message = ContactMessage::create([
            'name' => $request->validated('name'),
            'email' => $request->validated('email'),
            'phone' => $request->validated('phone'),
            'subject' => ContactSubject::VisaAssistance,
            'message' => $note === '' ? $details : "{$details}\n\n{$note}",
            'ip_address' => $request->ip(),
        ]);

        Notification::send(User::query()->admins()->get(), new ContactMessageReceived($message));

        return back();
    }
}
