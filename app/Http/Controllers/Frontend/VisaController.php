<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Http\Requests\Frontend\StoreVisaApplicationRequest;
use App\Http\Requests\Frontend\VisaFilterRequest;
use App\Models\Setting;
use App\Models\Visa;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class VisaController extends Controller
{
    /**
     * Visa services as cards, with search and a visa type filter.
     */
    public function index(VisaFilterRequest $request): Response
    {
        $filters = $request->filters();

        return Inertia::render('Frontend/Visas', [
            'visas' => Visa::query()
                ->published()
                ->search($filters)
                ->ordered()
                ->paginate(9)
                ->withQueryString()
                ->through(fn (Visa $visa) => $this->card($visa)),
            'types' => Visa::query()->published()->distinct()->orderBy('visa_type')->pluck('visa_type'),
            'filters' => ['search' => $filters['search'] ?? '', 'type' => $filters['type'] ?? ''],
        ]);
    }

    /**
     * One visa with its documents list, price and the visa team's phone numbers.
     */
    public function show(Request $request, Visa $visa): Response
    {
        $isAdmin = (bool) $request->user()?->isAdmin();

        abort_unless($visa->is_published || $isAdmin, 404);

        return Inertia::render('Frontend/VisaDetails', [
            'visa' => [
                ...$this->card($visa),
                'fees' => $visa->feeLines(),
                'price_note' => $visa->price_note,
                'processing_time' => $visa->processing_time,
                'validity' => $visa->validity,
                'entry_type' => $visa->entry_type,
                'overview' => $visa->overview,
                'requirements' => $visa->documentRequirements(),
                'notes_html' => $visa->notesHtml(),
                'is_published' => $visa->is_published,
            ],
            'contacts' => Setting::visaContacts(),
            'uploadLimits' => [
                'files' => StoreVisaApplicationRequest::MAX_FILES,
                'size_mb' => StoreVisaApplicationRequest::MAX_FILE_KB / 1024,
                'accept' => collect(StoreVisaApplicationRequest::FILE_TYPES)->map(fn (string $type): string => ".{$type}")->implode(','),
            ],
            'related' => Visa::query()
                ->published()
                ->whereKeyNot($visa->id)
                ->ordered()
                ->take(3)
                ->get()
                ->map(fn (Visa $other) => $this->card($other)),
            'editUrl' => $isAdmin ? route('admin.visas.edit', $visa, absolute: false) : null,
        ]);
    }

    /**
     * @return array{id: int, slug: string, title: string, country: string, visa_type: string, price: int, image: ?string}
     */
    private function card(Visa $visa): array
    {
        return [
            'id' => $visa->id,
            'slug' => $visa->slug,
            'title' => $visa->displayTitle(),
            'country' => $visa->country,
            'visa_type' => $visa->visa_type,
            'price' => $visa->price,
            'image' => $visa->imageUrl(),
        ];
    }
}
