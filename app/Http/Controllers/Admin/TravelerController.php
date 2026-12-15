<?php

namespace App\Http\Controllers\Admin;

use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreTravelerRequest;
use App\Http\Requests\Admin\TravelerFilterRequest;
use App\Models\BlogComment;
use App\Models\Booking;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class TravelerController extends Controller
{
    /**
     * List traveler accounts, newest first, with search and tabs.
     */
    public function index(TravelerFilterRequest $request): Response
    {
        $filter = $request->filter();
        $search = $request->search();

        $travelers = User::query()
            ->travelers()
            ->withCount('bookings')
            ->when($filter === 'booked', fn (Builder $query) => $query->has('bookings'))
            ->when($filter === 'new', fn (Builder $query) => $query->where('created_at', '>=', now()->subDays(30)))
            ->when($search !== '', fn (Builder $query) => $query->search($search))
            ->latest()
            ->latest('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (User $traveler): array => [
                ...$this->details($traveler),
                'bookings_count' => $traveler->bookings_count,
            ]);

        return Inertia::render('Admin/Travelers', [
            'travelers' => $travelers,
            'filters' => ['filter' => $filter, 'search' => $search],
            'counts' => [
                'all' => User::query()->travelers()->count(),
                'booked' => User::query()->travelers()->has('bookings')->count(),
                'new' => User::query()->travelers()->where('created_at', '>=', now()->subDays(30))->count(),
            ],
        ]);
    }

    /**
     * One traveler's profile and booking history.
     */
    public function show(User $traveler): Response
    {
        $bookings = $traveler->bookings()->latest()->latest('id');

        return Inertia::render('Admin/TravelerDetails', [
            'traveler' => $this->details($traveler),
            'stats' => [
                'bookings' => (clone $bookings)->count(),
                'confirmed' => (clone $bookings)->where('status', BookingStatus::Confirmed)->count(),
                'spent' => (int) (clone $bookings)->where('status', BookingStatus::Confirmed)->sum('estimated_total'),
                'comments' => BlogComment::query()->where('user_id', $traveler->id)->count(),
            ],
            'bookings' => $bookings->limit(20)->get()->map(fn (Booking $booking): array => [
                'id' => $booking->id,
                'reference' => $booking->reference,
                'package' => $booking->package_title,
                'travel_date' => $booking->travel_date->format('j M Y'),
                'travelers' => $booking->travelerCount(),
                'estimated_total' => $booking->estimated_total,
                'status' => $booking->status->value,
                'status_label' => $booking->status->label(),
                'received' => $booking->created_at->format('j M Y'),
            ]),
        ]);
    }

    /**
     * Add a traveler account the person can sign in with.
     */
    public function store(StoreTravelerRequest $request): RedirectResponse
    {
        $traveler = User::create($request->account());

        Inertia::flash('success', "{$traveler->name} was added. They can sign in with their email and the password you set.");

        return back();
    }

    /**
     * Change a traveler's details; an empty password keeps the current one.
     */
    public function update(StoreTravelerRequest $request, User $traveler): RedirectResponse
    {
        $traveler->update($request->account());

        Inertia::flash('success', "{$traveler->name}'s details were saved.");

        return back();
    }

    /**
     * Delete the account. Their bookings stay, without the account link.
     */
    public function destroy(User $traveler): RedirectResponse
    {
        $avatar = $traveler->avatar;

        // Sign them out everywhere (database sessions).
        DB::table(config('session.table'))->where('user_id', $traveler->id)->delete();
        $traveler->delete();

        if ($avatar) {
            Storage::disk('public')->delete($avatar);
        }

        Inertia::flash('success', "{$traveler->name}'s account was deleted. Their bookings are kept.");

        return to_route('admin.travelers.index');
    }

    /**
     * Fields shown for a traveler in the list and on the details page.
     *
     * @return array<string, mixed>
     */
    private function details(User $traveler): array
    {
        return [
            'id' => $traveler->id,
            'name' => $traveler->name,
            'email' => $traveler->email,
            'phone' => $traveler->phone,
            'avatar' => $traveler->avatarUrl(),
            'joined' => $traveler->created_at->format('j M Y'),
            'joined_ago' => $traveler->created_at->diffForHumans(),
        ];
    }
}
