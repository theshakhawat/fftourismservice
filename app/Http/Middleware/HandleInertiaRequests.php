<?php

namespace App\Http\Middleware;

use App\Models\ContactMessage;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'site' => config('site'),
            'auth' => [
                'user' => fn () => $this->authenticatedUser($request),
            ],
            'notifications' => fn () => $this->adminNotifications($request),
        ];
    }

    /**
     * The signed-in user's public details, or null for guests.
     *
     * @return array{id: int, name: string, email: string, role: string, role_label: string}|null
     */
    private function authenticatedUser(Request $request): ?array
    {
        $user = $request->user();

        if ($user === null) {
            return null;
        }

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role->value,
            'role_label' => $user->role->label(),
        ];
    }

    /**
     * Unread contact messages for the admin top bar; null for everyone else.
     *
     * @return array{unread: int, latest: array<int, array{id: int, name: string, subject: string, received: string}>}|null
     */
    private function adminNotifications(Request $request): ?array
    {
        if (! $request->user()?->isAdmin()) {
            return null;
        }

        return [
            'unread' => ContactMessage::query()->unread()->count(),
            'latest' => ContactMessage::query()
                ->unread()
                ->latest()
                ->take(4)
                ->get()
                ->map(fn (ContactMessage $message) => [
                    'id' => $message->id,
                    'name' => $message->name,
                    'subject' => $message->subject->label(),
                    'received' => $message->created_at->diffForHumans(),
                ])
                ->all(),
        ];
    }
}
