<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateContactSettingsRequest;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ContactSettingsController extends Controller
{
    /**
     * Show the form for the contact details shown on the website.
     */
    public function edit(): Response
    {
        $contact = Setting::contact();

        return Inertia::render('Admin/ContactSettings', [
            'contact' => [
                ...$contact,
                'whatsapp' => $contact['whatsapp'] ?? '',
                'map_embed_url' => $contact['map_embed_url'] ?? '',
            ],
            'socialIcons' => UpdateContactSettingsRequest::SOCIAL_ICONS,
            'maxSocials' => UpdateContactSettingsRequest::MAX_SOCIALS,
        ]);
    }

    /**
     * Save the contact details; the website uses them straight away.
     */
    public function update(UpdateContactSettingsRequest $request): RedirectResponse
    {
        Setting::put(Setting::CONTACT, $request->contactDetails());

        Inertia::flash('success', 'Contact information updated. The website now shows the new details.');

        return to_route('admin.settings.contact.edit');
    }
}
