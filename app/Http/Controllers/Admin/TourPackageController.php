<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreTourPackageRequest;
use App\Http\Requests\Admin\UpdateTourPackageRequest;
use App\Models\Destination;
use App\Models\TourPackage;
use App\Models\TourType;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class TourPackageController extends Controller
{
    /**
     * List tour packages, newest first, with an optional title or destination search.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $packages = TourPackage::query()
            ->with(['destination', 'tourType'])
            ->withCount('bookings')
            ->when($search !== '', function (Builder $query) use ($search) {
                $query->where(function (Builder $query) use ($search) {
                    $query->where('title', 'like', "%{$search}%")
                        ->orWhereHas('destination', fn (Builder $query) => $query->where('name', 'like', "%{$search}%"));
                });
            })
            ->latest('id')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (TourPackage $package) => [
                'id' => $package->id,
                'title' => $package->title,
                'slug' => $package->slug,
                'destination' => $package->destination?->name,
                'tour_type' => $package->tourType?->name,
                'duration' => $package->duration_label,
                'price' => $package->price,
                'image' => $package->imageUrl(),
                'is_featured' => $package->is_featured,
                'bookings_count' => $package->bookings_count,
            ]);

        return Inertia::render('Admin/TourPackages', [
            'packages' => $packages,
            'filters' => ['search' => $search],
            'total' => TourPackage::query()->count(),
        ]);
    }

    /**
     * Show the form for a new package.
     */
    public function create(): Response
    {
        return Inertia::render('Admin/TourPackageForm', [
            'tourPackage' => null,
            ...$this->formOptions(),
        ]);
    }

    /**
     * Add a package: the slug is generated from the title.
     */
    public function store(StoreTourPackageRequest $request): RedirectResponse
    {
        $package = TourPackage::create([
            ...$request->packageDetails(),
            'image' => $request->file('image')->store('packages', 'public'),
            'sort_order' => (int) TourPackage::query()->max('sort_order') + 1,
        ]);

        Inertia::flash('success', "\"{$package->title}\" was added.");

        return to_route('admin.packages.index');
    }

    /**
     * Show the form for changing a package.
     */
    public function edit(TourPackage $tourPackage): Response
    {
        return Inertia::render('Admin/TourPackageForm', [
            'tourPackage' => [
                'id' => $tourPackage->id,
                'slug' => $tourPackage->slug,
                'title' => $tourPackage->title,
                'destination_id' => $tourPackage->destination_id,
                'tour_type_id' => $tourPackage->tour_type_id,
                'duration_days' => $tourPackage->duration_days,
                'duration_nights' => $tourPackage->duration_nights,
                'price' => $tourPackage->price,
                'child_price' => $tourPackage->child_price,
                'max_children' => $tourPackage->max_children,
                'max_infants' => $tourPackage->max_infants,
                'image' => $tourPackage->imageUrl(),
                'is_featured' => $tourPackage->is_featured,
                'inclusions' => $tourPackage->inclusions ?? [],
                'overview' => $tourPackage->overview ?? '',
                'highlights' => $tourPackage->highlights ?? [],
                'itinerary' => $tourPackage->itinerary ?? [],
                'included' => $tourPackage->included ?? [],
                'excluded' => $tourPackage->excluded ?? [],
                'group_size' => $tourPackage->group_size ?? '',
                'languages' => $tourPackage->languages ?? '',
                'map_embed_url' => $tourPackage->map_embed_url ?? '',
            ],
            ...$this->formOptions(),
        ]);
    }

    /**
     * Save changes to a package, replacing the photo only when a new one is chosen.
     */
    public function update(UpdateTourPackageRequest $request, TourPackage $tourPackage): RedirectResponse
    {
        $tourPackage->fill($request->packageDetails());

        if ($request->hasFile('image')) {
            $oldImage = $tourPackage->image;
            $tourPackage->image = $request->file('image')->store('packages', 'public');
        }

        $tourPackage->save();

        if (isset($oldImage) && $oldImage !== $tourPackage->image) {
            Storage::disk('public')->delete($oldImage);
        }

        Inertia::flash('success', 'Package updated.');

        return to_route('admin.packages.edit', $tourPackage);
    }

    /**
     * Delete a package. Its bookings stay, with the package name kept on them.
     */
    public function destroy(TourPackage $tourPackage): RedirectResponse
    {
        $tourPackage->delete();

        Inertia::flash('success', "\"{$tourPackage->title}\" was deleted.");

        return to_route('admin.packages.index');
    }

    /**
     * Choices for the package form's selects and checkboxes.
     *
     * @return array<string, array<int, array{value: mixed, label: string}>>
     */
    private function formOptions(): array
    {
        return [
            'destinations' => Destination::query()
                ->orderBy('name')
                ->get(['id', 'name'])
                ->map(fn (Destination $destination) => ['value' => $destination->id, 'label' => $destination->name])
                ->all(),
            'tourTypes' => TourType::query()
                ->ordered()
                ->get(['id', 'name'])
                ->map(fn (TourType $type) => ['value' => $type->id, 'label' => $type->name])
                ->all(),
        ];
    }
}
