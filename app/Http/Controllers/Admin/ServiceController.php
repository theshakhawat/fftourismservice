<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreServiceRequest;
use App\Models\Service;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    /**
     * The service cards in home page order.
     */
    public function index(): Response
    {
        return Inertia::render('Admin/Services', [
            'services' => Service::query()
                ->ordered()
                ->get()
                ->map(fn (Service $service) => [
                    'id' => $service->id,
                    'title' => $service->title,
                    'icon' => $service->icon,
                    'description' => $service->description ?? '',
                    'link' => $service->link ?? '',
                    'is_published' => $service->is_published,
                ]),
            'icons' => Service::ICONS,
        ]);
    }

    /**
     * Add a service at the end of the list.
     */
    public function store(StoreServiceRequest $request): RedirectResponse
    {
        $service = Service::create([
            ...$request->validated(),
            'sort_order' => (int) Service::query()->max('sort_order') + 1,
        ]);

        Inertia::flash('success', "\"{$service->title}\" was added.");

        return to_route('admin.services.index');
    }

    public function update(StoreServiceRequest $request, Service $service): RedirectResponse
    {
        $service->update($request->validated());

        Inertia::flash('success', "\"{$service->title}\" was saved.");

        return to_route('admin.services.index');
    }

    /**
     * Show or hide a service on the home page.
     */
    public function visibility(Request $request, Service $service): RedirectResponse
    {
        $service->update($request->validate(['is_published' => ['required', 'boolean']]));

        Inertia::flash('success', $service->is_published
            ? "\"{$service->title}\" is shown on the home page."
            : "\"{$service->title}\" is hidden from the home page.");

        return back();
    }

    /**
     * Move a service one place up or down.
     */
    public function move(Request $request, Service $service): RedirectResponse
    {
        $direction = $request->validate(['direction' => ['required', 'in:up,down']])['direction'];

        $ids = Service::query()->ordered()->pluck('id')->all();
        $from = array_search($service->id, $ids, true);
        $to = $direction === 'up' ? $from - 1 : $from + 1;

        if (isset($ids[$to])) {
            [$ids[$from], $ids[$to]] = [$ids[$to], $ids[$from]];

            DB::transaction(function () use ($ids): void {
                foreach ($ids as $position => $id) {
                    Service::query()->whereKey($id)->update(['sort_order' => $position + 1]);
                }
            });
        }

        return back();
    }

    public function destroy(Service $service): RedirectResponse
    {
        $service->delete();

        Inertia::flash('success', "\"{$service->title}\" was deleted.");

        return to_route('admin.services.index');
    }
}
