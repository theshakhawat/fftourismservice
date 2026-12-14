<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    /**
     * Every notification the admin has received, newest first.
     */
    public function index(Request $request): Response
    {
        $filter = $request->validate(['filter' => ['nullable', Rule::in(['all', 'unread'])]])['filter'] ?? 'all';
        $user = $request->user();

        $notifications = ($filter === 'unread' ? $user->unreadNotifications() : $user->notifications())
            ->paginate(20)
            ->withQueryString()
            ->through(fn (DatabaseNotification $notification) => self::present($notification));

        return Inertia::render('Admin/Notifications', [
            'items' => $notifications,
            'filter' => $filter,
            'counts' => [
                'all' => $user->notifications()->count(),
                'unread' => $user->unreadNotifications()->count(),
            ],
        ]);
    }

    /**
     * Open a notification: mark it as read and go to what it is about.
     */
    public function show(Request $request, string $notification): RedirectResponse
    {
        $notification = $request->user()->notifications()->findOrFail($notification);

        $notification->markAsRead();

        $url = $notification->data['url'] ?? null;

        // Only follow links inside this site.
        if (! is_string($url) || ! Str::startsWith($url, '/') || Str::startsWith($url, '//')) {
            return to_route('admin.notifications.index');
        }

        return redirect($url);
    }

    /**
     * Mark every notification as read.
     */
    public function markAllAsRead(Request $request): RedirectResponse
    {
        $request->user()->unreadNotifications()->update(['read_at' => now()]);

        Inertia::flash('success', 'All notifications marked as read.');

        return back();
    }

    /**
     * Shape a notification for the panel.
     *
     * @return array{id: string, kind: string|null, title: string, body: string|null, sender: string|null, is_unread: bool, time: string, time_full: string}
     */
    public static function present(DatabaseNotification $notification): array
    {
        return [
            'id' => $notification->id,
            'kind' => $notification->data['kind'] ?? null,
            'title' => $notification->data['title'] ?? 'Notification',
            'body' => $notification->data['body'] ?? null,
            'sender' => $notification->data['sender'] ?? null,
            'is_unread' => $notification->read_at === null,
            'time' => $notification->created_at->diffForHumans(),
            'time_full' => $notification->created_at->format('j M Y, g:i A'),
        ];
    }
}
