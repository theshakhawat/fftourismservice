<?php

namespace App\Http\Controllers\Frontend;

use App\Enums\ContactSubject;
use App\Http\Controllers\Controller;
use App\Http\Requests\Frontend\StoreContactMessageRequest;
use App\Models\ContactMessage;
use Illuminate\Http\RedirectResponse;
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
     * Store a message sent from the contact form.
     */
    public function store(StoreContactMessageRequest $request): RedirectResponse
    {
        ContactMessage::create([
            ...$request->safe()->except('website'),
            'ip_address' => $request->ip(),
        ]);

        return back();
    }
}
