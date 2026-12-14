<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreDestinationRequest;
use App\Http\Requests\Admin\UpdateDestinationRequest;
use App\Models\Destination;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class DestinationController extends Controller
{
    /**
     * List destinations, newest first, with an optional name search.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $destinations = Destination::query()
            ->withCount('tourPackages')
            ->when($search !== '', fn ($query) => $query->where('name', 'like', "%{$search}%"))
            ->latest('id')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Destination $destination) => [
                'id' => $destination->id,
                'name' => $destination->name,
                'slug' => $destination->slug,
                'image' => $destination->image ? Storage::disk('public')->url($destination->image) : null,
                'packages_count' => $destination->tour_packages_count,
                'created' => $destination->created_at?->format('j M Y'),
            ]);

        return Inertia::render('Admin/Destinations', [
            'destinations' => $destinations,
            'filters' => ['search' => $search],
            'total' => Destination::query()->count(),
        ]);
    }

    /**
     * Add a destination: the slug is generated from the name.
     */
    public function store(StoreDestinationRequest $request): RedirectResponse
    {
        Destination::create([
            'name' => $request->validated('name'),
            'image' => $request->file('image')->store('destinations', 'public'),
            'is_featured' => true,
            'sort_order' => (int) Destination::query()->max('sort_order') + 1,
        ]);

        Inertia::flash('success', 'Destination added.');

        return to_route('admin.destinations.index');
    }

    /**
     * Rename a destination and optionally replace its image.
     */
    public function update(UpdateDestinationRequest $request, Destination $destination): RedirectResponse
    {
        $destination->name = $request->validated('name');

        if ($request->hasFile('image')) {
            $oldImage = $destination->image;
            $destination->image = $request->file('image')->store('destinations', 'public');
        }

        $destination->save();

        if (isset($oldImage) && $oldImage !== $destination->image) {
            Storage::disk('public')->delete($oldImage);
        }

        Inertia::flash('success', 'Destination updated.');

        return back();
    }

    /**
     * Delete a destination. Its packages stay, without a destination.
     */
    public function destroy(Destination $destination): RedirectResponse
    {
        $destination->delete();

        Inertia::flash('success', "\"{$destination->name}\" was deleted.");

        return back();
    }
}
