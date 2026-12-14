<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateNavigationSettingsRequest;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class NavigationSettingsController extends Controller
{
    /**
     * Show the navbar menu editor.
     */
    public function edit(): Response
    {
        return Inertia::render('Admin/NavigationSettings', [
            'settings' => Setting::navigation(),
            'limits' => [
                'items' => UpdateNavigationSettingsRequest::MAX_ITEMS,
                'children' => UpdateNavigationSettingsRequest::MAX_CHILDREN,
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
     * Save the menu; the website's navbar changes straight away.
     */
    public function update(UpdateNavigationSettingsRequest $request): RedirectResponse
    {
        Setting::put(Setting::NAVIGATION, $request->navigation());

        Inertia::flash('success', 'Navigation saved. The website menu is updated.');

        return to_route('admin.settings.navigation.edit');
    }

    /**
     * Go back to the original menu.
     */
    public function destroy(): RedirectResponse
    {
        Setting::query()->where('key', Setting::NAVIGATION)->get()->each->delete();

        Inertia::flash('success', 'Navigation reset to the original menu.');

        return to_route('admin.settings.navigation.edit');
    }
}
