<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreTestimonialRequest;
use App\Http\Requests\Admin\UpdateTestimonialSectionRequest;
use App\Models\Setting;
use App\Models\Testimonial;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class TestimonialController extends Controller
{
    /**
     * List the testimonials and the section heading shown on the home page.
     */
    public function index(): Response
    {
        return Inertia::render('Admin/Testimonials', [
            'testimonials' => Testimonial::query()
                ->ordered()
                ->get()
                ->map(fn (Testimonial $testimonial) => [
                    'id' => $testimonial->id,
                    'name' => $testimonial->name,
                    'location' => $testimonial->location ?? '',
                    'message' => $testimonial->message,
                    'rating' => $testimonial->rating,
                    'is_published' => $testimonial->is_published,
                    'avatar' => $testimonial->avatarUrl(),
                ]),
            'section' => Setting::testimonialsSection(),
        ]);
    }

    /**
     * Add a testimonial at the end of the list.
     */
    public function store(StoreTestimonialRequest $request): RedirectResponse
    {
        $testimonial = new Testimonial($request->testimonialDetails());
        $testimonial->sort_order = (int) Testimonial::query()->max('sort_order') + 1;

        if ($request->hasFile('avatar')) {
            $testimonial->avatar = $request->file('avatar')->store(Testimonial::AVATAR_FOLDER, 'public');
        }

        $testimonial->save();

        Inertia::flash('success', "Testimonial from {$testimonial->name} was added.");

        return to_route('admin.testimonials.index');
    }

    /**
     * Save changes, replacing or removing the photo when asked.
     */
    public function update(StoreTestimonialRequest $request, Testimonial $testimonial): RedirectResponse
    {
        $testimonial->fill($request->testimonialDetails());
        $oldAvatar = $testimonial->avatar;

        if ($request->hasFile('avatar')) {
            $testimonial->avatar = $request->file('avatar')->store(Testimonial::AVATAR_FOLDER, 'public');
        } elseif ($request->boolean('remove_avatar')) {
            $testimonial->avatar = null;
        }

        $testimonial->save();

        if ($oldAvatar && $oldAvatar !== $testimonial->avatar) {
            Storage::disk('public')->delete($oldAvatar);
        }

        Inertia::flash('success', "Testimonial from {$testimonial->name} was saved.");

        return to_route('admin.testimonials.index');
    }

    /**
     * Show or hide a testimonial on the website.
     */
    public function visibility(Request $request, Testimonial $testimonial): RedirectResponse
    {
        $testimonial->update($request->validate(['is_published' => ['required', 'boolean']]));

        Inertia::flash('success', $testimonial->is_published
            ? "{$testimonial->name}'s testimonial is shown on the website."
            : "{$testimonial->name}'s testimonial is hidden from the website.");

        return back();
    }

    /**
     * Move a testimonial one place up or down.
     */
    public function move(Request $request, Testimonial $testimonial): RedirectResponse
    {
        $direction = $request->validate(['direction' => ['required', 'in:up,down']])['direction'];

        $ids = Testimonial::query()->ordered()->pluck('id')->all();
        $from = array_search($testimonial->id, $ids, true);
        $to = $direction === 'up' ? $from - 1 : $from + 1;

        if (isset($ids[$to])) {
            [$ids[$from], $ids[$to]] = [$ids[$to], $ids[$from]];

            DB::transaction(function () use ($ids): void {
                foreach ($ids as $position => $id) {
                    Testimonial::query()->whereKey($id)->update(['sort_order' => $position + 1]);
                }
            });
        }

        return back();
    }

    /**
     * Delete a testimonial and its photo.
     */
    public function destroy(Testimonial $testimonial): RedirectResponse
    {
        $testimonial->delete();

        Inertia::flash('success', "Testimonial from {$testimonial->name} was deleted.");

        return to_route('admin.testimonials.index');
    }

    /**
     * Save the section heading and whether the home page shows it.
     */
    public function updateSection(UpdateTestimonialSectionRequest $request): RedirectResponse
    {
        Setting::put(Setting::TESTIMONIALS, $request->section());

        Inertia::flash('success', 'Testimonials section updated.');

        return to_route('admin.testimonials.index');
    }
}
