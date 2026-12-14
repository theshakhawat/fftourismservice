<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateFooterSettingsRequest;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class FooterSettingsController extends Controller
{
    /**
     * Show the footer editor.
     */
    public function edit(): Response
    {
        $contact = Setting::contact();

        return Inertia::render('Admin/FooterSettings', [
            'settings' => Setting::footer(),
            'contact' => [
                'phone' => $contact['phone'],
                'email' => $contact['email'],
                'address' => $contact['address'],
                'socials' => count(Setting::visibleSocials()),
            ],
            'limits' => [
                'columns' => UpdateFooterSettingsRequest::MAX_COLUMNS,
                'links' => UpdateFooterSettingsRequest::MAX_LINKS,
            ],
            'pages' => [
                ['label' => 'Home', 'url' => '/'],
                ['label' => 'Packages', 'url' => '/packages'],
                ['label' => 'Destinations', 'url' => '/destinations'],
                ['label' => 'Visa services', 'url' => '/visa'],
                ['label' => 'Blog', 'url' => '/blog'],
                ['label' => 'About', 'url' => '/about'],
                ['label' => 'Contact', 'url' => '/contact'],
                ['label' => 'Services section (home page)', 'url' => '/#services'],
                ['label' => 'Testimonials section (home page)', 'url' => '/#testimonials'],
            ],
        ]);
    }

    /**
     * Save the footer; the website changes straight away.
     */
    public function update(UpdateFooterSettingsRequest $request): RedirectResponse
    {
        Setting::put(Setting::FOOTER, $request->footer());

        Inertia::flash('success', 'Footer saved. The website footer is updated.');

        return to_route('admin.settings.footer.edit');
    }

    /**
     * Go back to the original footer.
     */
    public function destroy(): RedirectResponse
    {
        Setting::query()->where('key', Setting::FOOTER)->get()->each->delete();

        Inertia::flash('success', 'Footer reset to the original content.');

        return to_route('admin.settings.footer.edit');
    }
}
