<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Http\Resources\BlogPostResource;
use App\Http\Resources\DestinationResource;
use App\Http\Resources\ServiceResource;
use App\Http\Resources\TestimonialResource;
use App\Http\Resources\TourPackageResource;
use App\Models\BlogPost;
use App\Models\Destination;
use App\Models\Service;
use App\Models\Setting;
use App\Models\Testimonial;
use App\Models\TourPackage;
use App\Models\TourType;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Show the landing page. Its banner, highlights, section headings and call to action
     * come from Admin → Website → Home Page; hidden sections are not loaded at all.
     */
    public function index(): Response
    {
        $home = Setting::home();
        $testimonialSection = Setting::testimonialsSection();
        $shows = fn (string $section): bool => $home[$section]['is_visible'] && $home[$section]['count'] > 0;

        return Inertia::render('Frontend/Home', [
            'home' => [
                ...$home,
                'hero' => [...$home['hero'], 'image_url' => Setting::homeHeroImageUrl()],
            ],
            'destinations' => $shows('destinations') || $home['search']['is_visible']
                ? DestinationResource::collection(
                    Destination::query()->featured()->ordered()->take(max($home['destinations']['count'], 5))->get()
                )->resolve()
                : [],
            'packages' => $shows('packages')
                ? TourPackageResource::collection(
                    TourPackage::query()->with('destination')->featured()->ordered()->take($home['packages']['count'])->get()
                )->resolve()
                : [],
            'services' => $shows('services')
                ? ServiceResource::collection(Service::query()->published()->ordered()->take($home['services']['count'])->get())->resolve()
                : [],
            'testimonials' => $testimonialSection['is_visible']
                ? TestimonialResource::collection(Testimonial::query()->published()->ordered()->take(12)->get())->resolve()
                : [],
            'testimonialSection' => $testimonialSection,
            'posts' => $shows('blog')
                ? BlogPostResource::collection(
                    BlogPost::query()->published()->with('category')->latest('published_at')->take($home['blog']['count'])->get()
                )->resolve()
                : [],
            'tourTypes' => $home['search']['is_visible'] ? TourType::options() : [],
        ]);
    }
}
