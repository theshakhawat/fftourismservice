<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Http\Requests\Frontend\SearchTourRequest;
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
     * Show the landing page.
     */
    public function index(SearchTourRequest $request): Response
    {
        $filters = $request->validated();

        $packages = TourPackage::query()
            ->with('destination')
            ->when(! $request->hasFilters(), fn ($query) => $query->featured())
            ->search($filters)
            ->ordered()
            ->take(4)
            ->get();

        $testimonialSection = Setting::testimonialsSection();

        return Inertia::render('Frontend/Home', [
            'destinations' => DestinationResource::collection(
                Destination::query()->featured()->ordered()->take(5)->get()
            )->resolve(),
            'packages' => TourPackageResource::collection($packages)->resolve(),
            'services' => ServiceResource::collection(
                Service::query()->published()->ordered()->take(12)->get()
            )->resolve(),
            'testimonials' => $testimonialSection['is_visible']
                ? TestimonialResource::collection(Testimonial::query()->published()->ordered()->take(12)->get())->resolve()
                : [],
            'testimonialSection' => $testimonialSection,
            'posts' => BlogPostResource::collection(
                BlogPost::query()->published()->with('category')->latest('published_at')->take(3)->get()
            )->resolve(),
            'filters' => [
                'destination' => $filters['destination'] ?? '',
                'travel_date' => $filters['travel_date'] ?? '',
                'travelers' => (int) ($filters['travelers'] ?? 1),
                'tour_type' => $filters['tour_type'] ?? '',
            ],
            'tourTypes' => TourType::options(),
        ]);
    }
}
