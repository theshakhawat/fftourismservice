<?php

namespace App\Http\Controllers\Frontend;

use App\Enums\ContactSubject;
use App\Http\Controllers\Controller;
use App\Http\Requests\Frontend\StorePackageInquiryRequest;
use App\Models\ContactMessage;
use App\Models\TourPackage;
use App\Models\User;
use App\Notifications\ContactMessageReceived;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Notification;

class PackageInquiryController extends Controller
{
    /**
     * Save a question about a tour package as a contact message, so it shows under Contacts.
     */
    public function store(StorePackageInquiryRequest $request, TourPackage $tourPackage): RedirectResponse
    {
        $message = ContactMessage::create([
            'name' => $request->validated('name'),
            'email' => $request->validated('email'),
            'phone' => $request->validated('phone'),
            'subject' => ContactSubject::TourPackage,
            'message' => "About the tour \"{$tourPackage->title}\":\n\n".$request->validated('message'),
            'ip_address' => $request->ip(),
        ]);

        Notification::send(User::query()->admins()->get(), new ContactMessageReceived($message));

        return back();
    }
}
