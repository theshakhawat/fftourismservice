<?php

namespace App\Notifications;

use App\Models\VisaApplication;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

/**
 * Tells admins that a traveler applied for a visa from a visa page.
 * Stored in the database and shown in the admin panel's notification bell.
 */
class VisaApplicationReceived extends Notification
{
    use Queueable;

    public function __construct(public VisaApplication $visaApplication) {}

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Data stored with the notification. `title`, `body` and `url` are what the panel displays.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $application = $this->visaApplication;
        $files = $application->documents()->count();

        return [
            'kind' => 'visa_application',
            'visa_application_id' => $application->id,
            'title' => "New visa application from {$application->name}",
            'body' => sprintf('%s · %d %s · %d %s', $application->visa_name, $application->travelers, str('traveler')->plural($application->travelers), $files, str('document')->plural($files)),
            'sender' => $application->name,
            'url' => route('admin.visa-applications.show', $application, absolute: false),
        ];
    }
}
