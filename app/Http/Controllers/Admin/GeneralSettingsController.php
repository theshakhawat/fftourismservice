<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateGeneralSettingsRequest;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class GeneralSettingsController extends Controller
{
    /**
     * Show the website name, logo, icon, SEO and CSS settings.
     */
    public function edit(): Response
    {
        $branding = Setting::branding();
        $general = Setting::general();

        return Inertia::render('Admin/GeneralSettings', [
            'settings' => [
                ...$general,
                'custom_css' => str_replace('<\/', '</', $general['custom_css']),
                'logo' => $general['logo'] ? $branding['logo'] : null,
                'favicon' => $branding['favicon'],
            ],
            'defaults' => [
                'logo' => asset((string) config('site.logo')),
                'favicon' => asset('favicon-32x32.png'),
            ],
            'maxCss' => UpdateGeneralSettingsRequest::MAX_CSS,
            'maxJs' => UpdateGeneralSettingsRequest::MAX_JS,
        ]);
    }

    /**
     * Save the settings and swap the uploaded images; the website changes straight away.
     */
    public function update(UpdateGeneralSettingsRequest $request): RedirectResponse
    {
        $current = Setting::general();
        $images = [];

        foreach (['logo', 'favicon'] as $field) {
            $path = $current[$field];

            if ($request->hasFile($field)) {
                $path = $request->file($field)->store(Setting::BRANDING_FOLDER, 'public');
            } elseif ($request->boolean("remove_{$field}")) {
                $path = null;
            }

            if ($current[$field] && $current[$field] !== $path) {
                Storage::disk('public')->delete($current[$field]);
            }

            $images[$field] = $path;
        }

        Setting::put(Setting::GENERAL, [...$request->texts(), ...$images]);

        Inertia::flash('success', 'General settings saved. The website is updated.');

        return to_route('admin.settings.general.edit');
    }
}
