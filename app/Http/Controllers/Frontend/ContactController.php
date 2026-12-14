<?php

namespace App\Http\Controllers\Frontend;

use App\Enums\ContactSubject;
use App\Http\Controllers\Controller;
use App\Http\Requests\Frontend\StoreContactMessageRequest;
use App\Models\ContactMessage;
use App\Models\User;
use App\Notifications\ContactMessageReceived;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Notification;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    /**
     * Show the contact page.
     */
    public function index(): Response
    {
        return Inertia::render('Frontend/Contact', [
            'subjects' => ContactSubject::options(),
        ]);
    }

    /**
     * Store a message sent from the contact form and notify every admin.
     */
    public function store(StoreContactMessageRequest $request): RedirectResponse
    {
        $message = ContactMessage::create([
            ...$request->safe()->except('website'),
            'ip_address' => $request->ip(),
        ]);

        Notification::send(User::query()->admins()->get(), new ContactMessageReceived($message));

        return back();
    }
}
