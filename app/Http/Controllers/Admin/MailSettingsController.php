<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SendTestMailRequest;
use App\Http\Requests\Admin\UpdateMailSettingsRequest;
use App\Mail\MailSettingsTest;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

class MailSettingsController extends Controller
{
    /**
     * Show the mail server settings and which ones the website uses now.
     */
    public function edit(): Response
    {
        return Inertia::render('Admin/MailSettings', [
            'settings' => Setting::mailSettings(),
            'encryptions' => Setting::MAIL_ENCRYPTIONS,
            // The mailer is not resolved on this page, so config still holds the .env values.
            'environment' => [
                'mailer' => (string) config('mail.default'),
                'host' => config('mail.mailers.smtp.host'),
                'port' => config('mail.mailers.smtp.port'),
                'from_address' => config('mail.from.address'),
            ],
        ]);
    }

    /**
     * Save the settings; from now on emails go through this server instead of the .env one.
     */
    public function update(UpdateMailSettingsRequest $request): RedirectResponse
    {
        Setting::put(Setting::MAIL, $request->mailSettings());

        Inertia::flash('success', 'Mail settings saved. Emails are now sent with these settings.');

        return to_route('admin.settings.mail.edit');
    }

    /**
     * Forget the saved settings and go back to the .env ones.
     */
    public function destroy(): RedirectResponse
    {
        Setting::query()->where('key', Setting::MAIL)->get()->each->delete();

        Inertia::flash('success', 'Saved mail settings removed. Emails are sent with the .env settings again.');

        return to_route('admin.settings.mail.edit');
    }

    /**
     * Send a test email right away so the admin knows the settings work.
     */
    public function test(SendTestMailRequest $request): RedirectResponse
    {
        $source = Setting::mailSettings() !== null ? 'database' : 'env';

        try {
            Mail::to($request->validated('email'))->send(new MailSettingsTest($source));
        } catch (TransportExceptionInterface $exception) {
            Log::warning('Mail settings test failed', ['error' => $exception->getMessage()]);

            Inertia::flash('error', 'The test email could not be sent: '.Str::limit($exception->getMessage(), 200));

            return to_route('admin.settings.mail.edit');
        }

        Inertia::flash('success', 'Test email sent to '.$request->validated('email').'. Check the inbox (and the spam folder).');

        return to_route('admin.settings.mail.edit');
    }
}
