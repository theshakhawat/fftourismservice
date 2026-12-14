<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreTourTypeRequest;
use App\Models\TourType;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class TourTypeController extends Controller
{
    /**
     * List every tour type in website order, with how many packages use it.
     */
    public function index(): Response
    {
        return Inertia::render('Admin/TourTypes', [
            'tourTypes' => TourType::query()
                ->withCount('tourPackages')
                ->ordered()
                ->get()
                ->map(fn (TourType $type) => [
                    'id' => $type->id,
                    'name' => $type->name,
                    'slug' => $type->slug,
                    'icon' => $type->icon,
                    'packages_count' => $type->tour_packages_count,
                ]),
            'icons' => TourType::ICONS,
        ]);
    }

    /**
     * Add a tour type at the end of the list.
     */
    public function store(StoreTourTypeRequest $request): RedirectResponse
    {
        TourType::create([
            ...$request->validated(),
            'sort_order' => (int) TourType::query()->max('sort_order') + 1,
        ]);

        Inertia::flash('success', "\"{$request->validated('name')}\" was added.");

        return to_route('admin.tour-types.index');
    }

    /**
     * Rename a tour type or change its icon.
     */
    public function update(StoreTourTypeRequest $request, TourType $tourType): RedirectResponse
    {
        $tourType->update($request->validated());

        Inertia::flash('success', 'Tour type updated.');

        return to_route('admin.tour-types.index');
    }

    /**
     * Move a tour type one place up or down; the website shows them in this order.
     */
    public function move(Request $request, TourType $tourType): RedirectResponse
    {
        $direction = $request->validate(['direction' => ['required', 'in:up,down']])['direction'];

        $ids = TourType::query()->ordered()->pluck('id')->all();
        $from = array_search($tourType->id, $ids, true);
        $to = $direction === 'up' ? $from - 1 : $from + 1;

        if (isset($ids[$to])) {
            [$ids[$from], $ids[$to]] = [$ids[$to], $ids[$from]];

            DB::transaction(function () use ($ids): void {
                foreach ($ids as $position => $id) {
                    TourType::query()->whereKey($id)->update(['sort_order' => $position + 1]);
                }
            });
        }

        return back();
    }

    /**
     * Delete a tour type that no package uses.
     */
    public function destroy(TourType $tourType): RedirectResponse
    {
        $packages = $tourType->tourPackages()->count();

        if ($packages > 0) {
            Inertia::flash('error', sprintf(
                '"%s" is used by %d %s. Change their tour type first.',
                $tourType->name,
                $packages,
                Str::plural('package', $packages),
            ));

            return back();
        }

        $tourType->delete();

        Inertia::flash('success', "\"{$tourType->name}\" was deleted.");

        return back();
    }
}
