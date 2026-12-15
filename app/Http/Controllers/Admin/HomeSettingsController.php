<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateHomeSettingsRequest;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class HomeSettingsController extends Controller
{
    /**
     * Show the home page editor.
     */
    public function edit(): Response
    {
        $home = Setting::home();

        return Inertia::render('Admin/HomeSettings', [
            'settings' => $home,
            'heroImage' => [
                'url' => Setting::homeHeroImageUrl(),
                'is_custom' => $home['hero']['image'] !== null,
            ],
            'limits' => [
                'highlights' => UpdateHomeSettingsRequest::MAX_HIGHLIGHTS,
                'counts' => UpdateHomeSettingsRequest::MAX_COUNTS,
            ],
        ]);
    }

    /**
     * Save the home page and swap the banner photo; the website changes straight away.
     */
    public function update(UpdateHomeSettingsRequest $request): RedirectResponse
    {
        $current = Setting::home()['hero']['image'];
        $image = $current;

        if ($request->hasFile('hero_image')) {
            $image = $request->file('hero_image')->store(Setting::HOME_FOLDER, 'public');
        } elseif ($request->boolean('remove_hero_image')) {
            $image = null;
        }

        if ($current !== null && $current !== $image) {
            Storage::disk('public')->delete($current);
        }

        $home = $request->home();
        $home['hero']['image'] = $image;

        Setting::put(Setting::HOME, $home);

        Inertia::flash('success', 'Home page saved. The website is updated.');

        return to_route('admin.settings.home.edit');
    }

    /**
     * Go back to the original home page content and photo.
     */
    public function destroy(): RedirectResponse
    {
        $image = Setting::home()['hero']['image'];

        if ($image !== null) {
            Storage::disk('public')->delete($image);
        }

        Setting::query()->where('key', Setting::HOME)->get()->each->delete();

        Inertia::flash('success', 'Home page reset to the original content.');

        return to_route('admin.settings.home.edit');
    }
}
