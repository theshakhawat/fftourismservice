<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreVisaRequest;
use App\Http\Requests\Admin\UpdateVisaContactsRequest;
use App\Models\Setting;
use App\Models\Visa;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class VisaController extends Controller
{
    /**
     * Visa services in website order, and the visa team's phone list.
     */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        return Inertia::render('Admin/Visas', [
            'visas' => Visa::query()
                ->when($search !== '', fn (Builder $query) => $query->search(['search' => $search]))
                ->ordered()
                ->get()
                ->map(fn (Visa $visa) => [
                    'id' => $visa->id,
                    'slug' => $visa->slug,
                    'country' => $visa->country,
                    'visa_type' => $visa->visa_type,
                    'price' => $visa->price,
                    'image' => $visa->imageUrl(),
                    'is_published' => $visa->is_published,
                    'documents_count' => count($visa->requirements ?? []),
                ]),
            'filters' => ['search' => $search],
            'total' => Visa::query()->count(),
            'contacts' => Setting::visaContacts(),
            'maxContacts' => UpdateVisaContactsRequest::MAX_CONTACTS,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/VisaForm', [
            'visa' => null,
            ...$this->formOptions(),
        ]);
    }

    /**
     * Add a visa at the end of the list.
     */
    public function store(StoreVisaRequest $request): RedirectResponse
    {
        $visa = new Visa($request->visaDetails());
        $visa->sort_order = (int) Visa::query()->max('sort_order') + 1;

        if ($request->hasFile('image')) {
            $visa->image = $request->file('image')->store(Visa::IMAGE_FOLDER, 'public');
        }

        $visa->save();

        Inertia::flash('success', "{$visa->country} {$visa->visa_type} was added.");

        return to_route('admin.visas.edit', $visa);
    }

    public function edit(Visa $visa): Response
    {
        return Inertia::render('Admin/VisaForm', [
            'visa' => [
                'id' => $visa->id,
                'country' => $visa->country,
                'visa_type' => $visa->visa_type,
                'slug' => $visa->slug,
                'title' => $visa->title ?? '',
                'image' => $visa->imageUrl(),
                'fees' => $visa->feeLines(),
                'price_note' => $visa->price_note ?? '',
                'processing_time' => $visa->processing_time ?? '',
                'validity' => $visa->validity ?? '',
                'entry_type' => $visa->entry_type ?? '',
                'overview' => $visa->overview ?? '',
                'requirements' => $visa->documentRequirements(),
                'notes' => $visa->notes ?? '',
                'is_published' => $visa->is_published,
            ],
            ...$this->formOptions(),
        ]);
    }

    /**
     * Save changes, replacing or removing the cover photo when asked.
     */
    public function update(StoreVisaRequest $request, Visa $visa): RedirectResponse
    {
        $visa->fill($request->visaDetails());
        $oldImage = $visa->image;

        if ($request->hasFile('image')) {
            $visa->image = $request->file('image')->store(Visa::IMAGE_FOLDER, 'public');
        } elseif ($request->boolean('remove_image')) {
            $visa->image = null;
        }

        $visa->save();

        if ($oldImage && $oldImage !== $visa->image) {
            Storage::disk('public')->delete($oldImage);
        }

        Inertia::flash('success', 'Visa saved.');

        return to_route('admin.visas.edit', $visa);
    }

    /**
     * Move a visa one place up or down in the website order.
     */
    public function move(Request $request, Visa $visa): RedirectResponse
    {
        $direction = $request->validate(['direction' => ['required', 'in:up,down']])['direction'];

        $ids = Visa::query()->ordered()->pluck('id')->all();
        $from = array_search($visa->id, $ids, true);
        $to = $direction === 'up' ? $from - 1 : $from + 1;

        if (isset($ids[$to])) {
            [$ids[$from], $ids[$to]] = [$ids[$to], $ids[$from]];

            DB::transaction(function () use ($ids): void {
                foreach ($ids as $position => $id) {
                    Visa::query()->whereKey($id)->update(['sort_order' => $position + 1]);
                }
            });
        }

        return back();
    }

    /**
     * Show or hide a visa on the website.
     */
    public function visibility(Request $request, Visa $visa): RedirectResponse
    {
        $visa->update($request->validate(['is_published' => ['required', 'boolean']]));

        Inertia::flash('success', $visa->is_published
            ? "{$visa->country} {$visa->visa_type} is shown on the website."
            : "{$visa->country} {$visa->visa_type} is hidden from the website.");

        return back();
    }

    /**
     * Delete a visa and its photo.
     */
    public function destroy(Visa $visa): RedirectResponse
    {
        $visa->delete();

        Inertia::flash('success', "{$visa->country} {$visa->visa_type} was deleted.");

        return to_route('admin.visas.index');
    }

    /**
     * Save the "Call for visa information" phone list.
     */
    public function updateContacts(UpdateVisaContactsRequest $request): RedirectResponse
    {
        Setting::put(Setting::VISA_CONTACTS, $request->validated('contacts'));

        Inertia::flash('success', 'Visa contact numbers saved.');

        return back();
    }

    /**
     * @return array{visaTypes: array<int, string>, limits: array{groups: int, points: int}}
     */
    private function formOptions(): array
    {
        return [
            'visaTypes' => collect(Visa::SUGGESTED_TYPES)
                ->merge(Visa::query()->distinct()->pluck('visa_type'))
                ->unique()
                ->values()
                ->all(),
            'limits' => ['groups' => StoreVisaRequest::MAX_GROUPS, 'points' => StoreVisaRequest::MAX_POINTS, 'fees' => StoreVisaRequest::MAX_FEES],
            'feeSuggestions' => Visa::SUGGESTED_FEES,
        ];
    }
}
