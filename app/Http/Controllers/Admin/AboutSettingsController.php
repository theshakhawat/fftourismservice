<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateAboutSettingsRequest;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AboutSettingsController extends Controller
{
    /**
     * Folder on the public disk for photos uploaded here; only these are deleted when replaced.
     */
    private const string IMAGE_FOLDER = 'about';

    /**
     * Show the form for everything on the About page.
     */
    public function edit(): Response
    {
        $about = Setting::about();
        $disk = Storage::disk('public');

        $about['hero']['image'] = $about['hero']['image'] ? $disk->url($about['hero']['image']) : null;
        $about['story']['image'] = $about['story']['image'] ? $disk->url($about['story']['image']) : null;

        return Inertia::render('Admin/AboutSettings', [
            'about' => $about,
            'serviceIcons' => UpdateAboutSettingsRequest::SERVICE_ICONS,
            'listLimits' => UpdateAboutSettingsRequest::LIST_LIMITS,
        ]);
    }

    /**
     * Save the About page; the website shows the new content straight away.
     */
    public function update(UpdateAboutSettingsRequest $request): RedirectResponse
    {
        $current = Setting::about();
        $content = $request->aboutContent();

        $content['hero']['image'] = $this->updatedImage($request, 'hero_image', 'remove_hero_image', $current['hero']['image']);
        $content['story']['image'] = $this->updatedImage($request, 'story_image', 'remove_story_image', $current['story']['image']);

        Setting::put(Setting::ABOUT, $content);

        Inertia::flash('success', 'About page updated. The website now shows the new content.');

        return to_route('admin.settings.about.edit');
    }

    /**
     * Path of the photo to keep: a newly uploaded one, none when removed, or the current one.
     */
    private function updatedImage(UpdateAboutSettingsRequest $request, string $field, string $removeField, ?string $currentPath): ?string
    {
        if ($request->hasFile($field)) {
            $this->deleteUploadedImage($currentPath);

            return $request->file($field)->store(self::IMAGE_FOLDER, 'public');
        }

        if ($request->boolean($removeField)) {
            $this->deleteUploadedImage($currentPath);

            return null;
        }

        return $currentPath;
    }

    /**
     * Delete a photo that was uploaded on this page; photos shared with other content are kept.
     */
    private function deleteUploadedImage(?string $path): void
    {
        if ($path && Str::startsWith($path, self::IMAGE_FOLDER.'/')) {
            Storage::disk('public')->delete($path);
        }
    }
}
