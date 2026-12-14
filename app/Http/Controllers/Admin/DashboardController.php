<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ContactSubject;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\DashboardFilterRequest;
use App\Models\ContactMessage;
use App\Models\NewsletterSubscriber;
use App\Models\TourPackage;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Show the admin overview.
     */
    public function index(DashboardFilterRequest $request): Response
    {
        $range = $request->range();

        return Inertia::render('Admin/Dashboard', [
            'stats' => fn () => $this->stats($range),
            'activity' => fn () => $this->activity($range),
            'messagesBySubject' => fn () => $this->messagesBySubject($range),
            'recentMessages' => fn () => $this->recentMessages(),
            'recentUsers' => fn () => $this->recentUsers(),
            'packages' => fn () => $this->packages(),
            'filters' => ['range' => $range],
            'ranges' => DashboardFilterRequest::RANGES,
        ]);
    }

    /**
     * Headline numbers: totals plus how many arrived in the selected period
     * compared with the period of the same length before it.
     *
     * @return array<string, array<string, int>>
     */
    private function stats(int $days): array
    {
        $travelers = User::query()->where('role', UserRole::User);

        return [
            'travelers' => $this->trend($travelers, $days),
            'messages' => [
                ...$this->trend(ContactMessage::query(), $days),
                'unread' => ContactMessage::query()->unread()->count(),
            ],
            'subscribers' => $this->trend(NewsletterSubscriber::query(), $days),
            'packages' => [
                'total' => TourPackage::query()->count(),
                'featured' => TourPackage::query()->featured()->count(),
            ],
        ];
    }

    /**
     * @param  Builder<covariant \Illuminate\Database\Eloquent\Model>  $query
     * @return array{total: int, current: int, previous: int}
     */
    private function trend(Builder $query, int $days): array
    {
        $periodStart = $this->periodStart($days);
        $previousStart = $periodStart->copy()->subDays($days);

        return [
            'total' => (clone $query)->count(),
            'current' => (clone $query)->where('created_at', '>=', $periodStart)->count(),
            'previous' => (clone $query)
                ->where('created_at', '>=', $previousStart)
                ->where('created_at', '<', $periodStart)
                ->count(),
        ];
    }

    /**
     * First moment of a period of `$days` days that ends today.
     */
    private function periodStart(int $days): Carbon
    {
        return today()->subDays($days - 1);
    }

    /**
     * Daily sign-ups and enquiries for the last `$days` days (today included).
     *
     * @return array<int, array{date: string, label: string, travelers: int, messages: int}>
     */
    private function activity(int $days): array
    {
        $start = $this->periodStart($days);

        $travelers = $this->countPerDay(User::query()->where('role', UserRole::User), $start);
        $messages = $this->countPerDay(ContactMessage::query(), $start);

        return collect(range(0, $days - 1))
            ->map(function (int $offset) use ($start, $travelers, $messages) {
                $day = $start->copy()->addDays($offset);
                $key = $day->toDateString();

                return [
                    'date' => $key,
                    'label' => $day->format('j M'),
                    'travelers' => $travelers[$key] ?? 0,
                    'messages' => $messages[$key] ?? 0,
                ];
            })
            ->all();
    }

    /**
     * @param  Builder<covariant \Illuminate\Database\Eloquent\Model>  $query
     * @return array<string, int>
     */
    private function countPerDay(Builder $query, Carbon $start): array
    {
        return $query
            ->where('created_at', '>=', $start)
            ->pluck('created_at')
            ->countBy(fn (Carbon $createdAt) => $createdAt->toDateString())
            ->all();
    }

    /**
     * @return array<int, array{subject: string, label: string, count: int}>
     */
    private function messagesBySubject(int $days): array
    {
        $counts = ContactMessage::query()
            ->where('created_at', '>=', $this->periodStart($days))
            ->toBase()
            ->selectRaw('subject, count(*) as aggregate')
            ->groupBy('subject')
            ->pluck('aggregate', 'subject');

        return collect(ContactSubject::cases())
            ->map(fn (ContactSubject $subject) => [
                'subject' => $subject->value,
                'label' => $subject->label(),
                'count' => (int) ($counts[$subject->value] ?? 0),
            ])
            ->sortByDesc('count')
            ->values()
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function recentMessages(): array
    {
        return ContactMessage::query()
            ->latest()
            ->take(6)
            ->get()
            ->map(fn (ContactMessage $message) => [
                'id' => $message->id,
                'name' => $message->name,
                'email' => $message->email,
                'subject' => $message->subject->label(),
                'excerpt' => str($message->message)->squish()->limit(70)->toString(),
                'is_unread' => $message->read_at === null,
                'received' => $message->created_at->diffForHumans(),
                'received_at' => $message->created_at->format('j M Y, g:i A'),
            ])
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function recentUsers(): array
    {
        return User::query()
            ->where('role', UserRole::User)
            ->latest()
            ->take(5)
            ->get()
            ->map(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'joined' => $user->created_at->diffForHumans(),
            ])
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function packages(): array
    {
        return TourPackage::query()
            ->with(['destination', 'tourType'])
            ->ordered()
            ->take(5)
            ->get()
            ->map(fn (TourPackage $package) => [
                'id' => $package->id,
                'title' => $package->title,
                'destination' => $package->destination?->name,
                'type' => $package->tourType?->name,
                'duration' => $package->duration_label,
                'price' => $package->price,
                'is_featured' => $package->is_featured,
                'image' => $package->image ? Storage::disk('public')->url($package->image) : null,
            ])
            ->all();
    }
}
