<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\Password;

/**
 * Welcomes a traveler whose account was made while booking or applying,
 * with a link to choose a password for logging in later.
 */
class TravelerAccountCreated extends Notification
{
    use Queueable;

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(User $notifiable): MailMessage
    {
        $site = (string) config('site.name', config('app.name'));
        $url = route('password.reset', [
            'token' => Password::broker()->createToken($notifiable),
            'email' => $notifiable->email,
        ]);

        return (new MailMessage)
            ->subject("Welcome to {$site}: your account is ready")
            ->greeting("Hello {$notifiable->name},")
            ->line("We made a {$site} account for you with this email address, so you can follow your bookings, visa applications and payments.")
            ->action('Choose your password', $url)
            ->line('You will need the password to log in next time. The link works for '.config('auth.passwords.users.expire', 60).' minutes; after that, use "Forgot password" on the login page.');
    }
}
