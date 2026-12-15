<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * Sent from Admin → Mail Settings to prove the mail server settings work.
 */
class MailSettingsTest extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public string $source) {}

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Test email from '.config('site.name'),
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            markdown: 'mail.settings-test',
            with: [
                'siteName' => config('site.name'),
                'host' => config('mail.mailers.smtp.host'),
            ],
        );
    }
}
