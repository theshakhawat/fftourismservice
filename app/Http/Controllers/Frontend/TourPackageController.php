<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Http\Requests\Frontend\PackageFilterRequest;
use App\Http\Resources\TourPackageResource;
use App\Models\TourPackage;
use App\Models\TourType;
use Inertia\Inertia;
use Inertia\Response;

class TourPackageController extends Controller
{
    /**
     * Number of packages on each page of the list.
     */
    private const int PER_PAGE = 9;

    /**
     * List every tour package, a page at a time, with an optional search and tour type filter.
     */
    public function index(PackageFilterRequest $request): Response
    {
        $filters = $request->filters();

        $packages = TourPackage::query()
            ->with('destination')
            ->search($filters)
            ->ordered()
            ->paginate(self::PER_PAGE)
            ->withQueryString()
            ->through(fn (TourPackage $package) => TourPackageResource::make($package)->resolve());

        return Inertia::render('Frontend/Packages', [
            'packages' => $packages,
            'filters' => [
                'destination' => $filters['destination'] ?? '',
                'tour_type' => $filters['tour_type'] ?? '',
            ],
            'tourTypes' => TourType::options(),
        ]);
    }

    /**
     * Show a tour package with its itinerary, what is included and the booking form.
     */
    public function show(TourPackage $tourPackage): Response
    {
        $tourPackage->load(['destination', 'tourType']);

        $related = TourPackage::query()
            ->with('destination')
            ->whereKeyNot($tourPackage->id)
            ->orderByRaw('case when destination_id = ? then 0 else 1 end', [$tourPackage->destination_id ?? 0])
            ->ordered()
            ->take(3)
            ->get();

        return Inertia::render('Frontend/PackageDetails', [
            'tourPackage' => [
                'id' => $tourPackage->id,
                'slug' => $tourPackage->slug,
                'title' => $tourPackage->title,
                'destination' => $tourPackage->destination
                    ? ['name' => $tourPackage->destination->name, 'slug' => $tourPackage->destination->slug]
                    : null,
                'tour_type' => $tourPackage->tourType?->name,
                'duration' => $tourPackage->duration_label,
                'price' => $tourPackage->price,
                'child_price' => $tourPackage->child_price,
                'max_children' => $tourPackage->max_children,
                'max_infants' => $tourPackage->max_infants,
                'image' => $tourPackage->imageUrl(),
                'overview' => $tourPackage->overview,
                'highlights' => $tourPackage->highlights ?? [],
                'itinerary' => $tourPackage->itinerary ?? [],
                'inclusions' => $tourPackage->inclusions ?? [],
                'included' => $tourPackage->included ?? [],
                'excluded' => $tourPackage->excluded ?? [],
                'group_size' => $tourPackage->group_size,
                'languages' => $tourPackage->languages,
                'map_embed_url' => $tourPackage->map_embed_url,
            ],
            'related' => TourPackageResource::collection($related)->resolve(),
        ]);
    }
}
