<?php

namespace App\Http\Middleware;

use App\Http\Controllers\Admin\NotificationController;
use App\Models\Booking;
use App\Models\ContactMessage;
use App\Models\Setting;
use App\Models\VisaApplication;
use Illuminate\Http\Request;
use Illuminate\Notifications\DatabaseNotification;
use Illuminate\Support\Arr;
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
            'site' => fn () => [
                ...config('site'),
                ...Setting::contact(),
                ...Arr::only(Setting::branding(), ['name', 'tagline', 'logo', 'meta_title', 'meta_description', 'custom_css']),
                'socials' => Setting::visibleSocials(),
                'online_payments' => Setting::acceptsOnlinePayments(),
            ],
            'navigation' => fn () => Setting::visibleNavigation(),
            'footer' => fn () => Setting::visibleFooter(),
            'auth' => [
                'user' => fn () => $this->authenticatedUser($request),
            ],
            'notifications' => fn () => $this->adminNotifications($request),
        ];
    }

    /**
     * The signed-in user's public details, or null for guests.
     *
     * @return array{id: int, name: string, email: string, phone: ?string, avatar: string|null, role: string, role_label: string}|null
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
            'phone' => $user->phone,
            'avatar' => $user->avatarUrl(),
            'role' => $user->role->value,
            'role_label' => $user->role->label(),
        ];
    }

    /**
     * The admin's notification bell and sidebar badges; null for everyone else.
     *
     * @return array{unread: int, unreadContacts: int, pendingBookings: int, pendingVisaApplications: int, latest: array<int, array<string, mixed>>}|null
     */
    private function adminNotifications(Request $request): ?array
    {
        $user = $request->user();

        if (! $user?->isAdmin()) {
            return null;
        }

        return [
            'unread' => $user->unreadNotifications()->count(),
            'unreadContacts' => ContactMessage::query()->unread()->count(),
            'pendingBookings' => Booking::query()->pending()->count(),
            'pendingVisaApplications' => VisaApplication::query()->pending()->count(),
            'latest' => $user->notifications()
                ->take(5)
                ->get()
                ->map(fn (DatabaseNotification $notification) => NotificationController::present($notification))
                ->all(),
        ];
    }
}
