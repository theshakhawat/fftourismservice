<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Http\Resources\DestinationResource;
use App\Http\Resources\TourPackageResource;
use App\Models\Destination;
use Inertia\Inertia;
use Inertia\Response;

class DestinationController extends Controller
{
    /**
     * Show every destination with how many tours go there.
     */
    public function index(): Response
    {
        return Inertia::render('Frontend/Destinations', [
            'destinations' => DestinationResource::collection(
                Destination::query()->withCount('tourPackages')->ordered()->get()
            )->resolve(),
        ]);
    }

    /**
     * Show one destination with all of its tour packages.
     */
    public function show(Destination $destination): Response
    {
        return Inertia::render('Frontend/DestinationDetails', [
            'destination' => DestinationResource::make($destination->loadCount('tourPackages'))->resolve(),
            'packages' => TourPackageResource::collection(
                $destination->tourPackages()->ordered()->get()
            )->resolve(),
        ]);
    }
}
