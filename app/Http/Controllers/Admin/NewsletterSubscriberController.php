<?php

namespace App\Http\Controllers\Admin;

use App\Enums\SubscriberStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\NewsletterSubscriberFilterRequest;
use App\Http\Requests\Admin\StoreNewsletterSubscriberRequest;
use App\Models\NewsletterSubscriber;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class NewsletterSubscriberController extends Controller
{
    /**
     * List newsletter subscribers, newest first, with search and status tabs.
     */
    public function index(NewsletterSubscriberFilterRequest $request): Response
    {
        $subscribers = $this->filtered($request)
            ->paginate(20)
            ->withQueryString()
            ->through(fn (NewsletterSubscriber $subscriber): array => [
                'uuid' => $subscriber->uuid,
                'email' => $subscriber->email,
                'status' => $subscriber->status->value,
                'status_label' => $subscriber->status->label(),
                'subscribed' => $subscriber->created_at->format('j M Y'),
                'subscribed_ago' => $subscriber->created_at->diffForHumans(),
            ]);

        $counts = NewsletterSubscriber::query()->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');

        return Inertia::render('Admin/Subscribers', [
            'subscribers' => $subscribers,
            'filters' => ['status' => $request->status(), 'search' => $request->search()],
            'counts' => [
                'all' => (int) $counts->sum(),
                ...collect(SubscriberStatus::cases())->mapWithKeys(fn (SubscriberStatus $status): array => [
                    $status->value => (int) ($counts[$status->value] ?? 0),
                ]),
            ],
        ]);
    }

    /**
     * Add an email address to the list.
     */
    public function store(StoreNewsletterSubscriberRequest $request): RedirectResponse
    {
        NewsletterSubscriber::subscribe($request->validated('email'));

        Inertia::flash('success', $request->validated('email').' was added to the newsletter.');

        return back();
    }

    /**
     * Switch a subscriber between subscribed and unsubscribed.
     */
    public function status(NewsletterSubscriber $subscriber): RedirectResponse
    {
        $subscriber->update([
            'status' => $subscriber->isSubscribed() ? SubscriberStatus::Unsubscribed : SubscriberStatus::Subscribed,
        ]);

        Inertia::flash('success', "{$subscriber->email} is now ".strtolower($subscriber->status->label()).'.');

        return back();
    }

    /**
     * Remove an email address from the list for good.
     */
    public function destroy(NewsletterSubscriber $subscriber): RedirectResponse
    {
        $subscriber->delete();

        Inertia::flash('success', "{$subscriber->email} was deleted.");

        return back();
    }

    /**
     * Download the subscribers matching the current search and tab as a CSV file that opens in Excel.
     */
    public function export(NewsletterSubscriberFilterRequest $request): StreamedResponse
    {
        $query = $this->filtered($request);

        return response()->streamDownload(function () use ($query): void {
            $output = fopen('php://output', 'w');

            // Byte order mark so Excel reads the file as UTF-8.
            fwrite($output, "\u{FEFF}");
            fputcsv($output, ['UUID', 'Email', 'Status', 'Subscribed on'], escape: '');

            $query->lazy(500)->each(function (NewsletterSubscriber $subscriber) use ($output): void {
                fputcsv($output, [
                    $subscriber->uuid,
                    $subscriber->email,
                    $subscriber->status->label(),
                    $subscriber->created_at->format('Y-m-d H:i'),
                ], escape: '');
            });

            fclose($output);
        }, 'newsletter-subscribers-'.now()->format('Y-m-d').'.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * Subscribers matching the request's tab and search, newest first.
     *
     * @return Builder<NewsletterSubscriber>
     */
    private function filtered(NewsletterSubscriberFilterRequest $request): Builder
    {
        $status = $request->status();
        $search = $request->search();

        return NewsletterSubscriber::query()
            ->when($status !== 'all', fn (Builder $query) => $query->where('status', $status))
            ->when($search !== '', fn (Builder $query) => $query->search($search))
            ->latest()
            ->latest('id');
    }
}
