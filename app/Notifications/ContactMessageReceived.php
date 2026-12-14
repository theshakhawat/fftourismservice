<?php

namespace App\Notifications;

use App\Models\ContactMessage;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

/**
 * Tells admins that someone sent a message from the contact page.
 * Stored in the database and shown in the admin panel's notification bell.
 */
class ContactMessageReceived extends Notification
{
    use Queueable;

    public function __construct(public ContactMessage $contactMessage) {}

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
        $message = $this->contactMessage;

        return [
            'kind' => 'contact_message',
            'contact_message_id' => $message->id,
            'title' => "New message from {$message->name}",
            'body' => $message->subject->label().' · '.str($message->message)->squish()->limit(90),
            'sender' => $message->name,
            'url' => route('admin.contacts.show', $message, absolute: false),
        ];
    }
}
