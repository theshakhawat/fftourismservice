<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class AboutController extends Controller
{
    /**
     * Show the About page with the content admins have set.
     */
    public function index(): Response
    {
        $about = Setting::about();
        $disk = Storage::disk('public');

        $about['hero']['image'] = $about['hero']['image'] ? $disk->url($about['hero']['image']) : null;
        $about['story']['image'] = $about['story']['image'] ? $disk->url($about['story']['image']) : null;

        return Inertia::render('Frontend/About', [
            'about' => $about,
        ]);
    }
}
