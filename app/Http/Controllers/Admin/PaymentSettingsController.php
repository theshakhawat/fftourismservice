<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdatePaymentSettingsRequest;
use App\Models\Setting;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PaymentSettingsController extends Controller
{
    /**
     * Show the SSLCommerz settings.
     */
    public function edit(): Response
    {
        return Inertia::render('Admin/PaymentSettings', [
            'settings' => Setting::sslCommerzSettings(),
        ]);
    }

    /**
     * Save the SSLCommerz store account.
     */
    public function update(UpdatePaymentSettingsRequest $request): RedirectResponse
    {
        $settings = $request->paymentSettings();

        Setting::put(Setting::SSLCOMMERZ, $settings);

        Inertia::flash('success', $settings['enabled']
            ? 'SSLCommerz settings saved. Online payments are on.'
            : 'SSLCommerz settings saved. Online payments are off until you turn them on.');

        return to_route('admin.settings.payment.edit');
    }

    /**
     * Forget the SSLCommerz account; online payments stop.
     */
    public function destroy(): RedirectResponse
    {
        Setting::query()->where('key', Setting::SSLCOMMERZ)->get()->each->delete();

        Inertia::flash('success', 'SSLCommerz settings removed. Online payments are off.');

        return to_route('admin.settings.payment.edit');
    }

    /**
     * Ask SSLCommerz to open a small test payment session with the saved account.
     * Nothing is charged: the session is only created, never paid.
     */
    public function test(): RedirectResponse
    {
        $credentials = Setting::sslCommerzCredentials();

        if ($credentials === null) {
            Inertia::flash('error', 'Save the Store ID and Store Password first.');

            return to_route('admin.settings.payment.edit');
        }

        try {
            $response = Http::asForm()
                ->timeout(20)
                ->post($credentials['session_url'], $this->testSession($credentials));
        } catch (ConnectionException $exception) {
            Log::warning('SSLCommerz connection check failed', ['error' => $exception->getMessage()]);

            Inertia::flash('error', 'Could not reach SSLCommerz. Check the server\'s internet connection and try again.');

            return to_route('admin.settings.payment.edit');
        }

        $mode = $credentials['sandbox'] ? 'Sandbox' : 'Live';

        if ($response->successful() && strtoupper((string) $response->json('status')) === 'SUCCESS') {
            Inertia::flash('success', "Connected to SSLCommerz ({$mode}). The Store ID and Store Password are correct.");
        } else {
            $reason = (string) ($response->json('failedreason') ?: 'SSLCommerz answered with HTTP '.$response->status().'.');

            Inertia::flash('error', "SSLCommerz ({$mode}) refused the account: ".Str::limit($reason, 200));
        }

        return to_route('admin.settings.payment.edit');
    }

    /**
     * A minimal payment session for the connection check.
     *
     * @param  array{store_id: string, store_password: string}  $credentials
     * @return array<string, string|int>
     */
    private function testSession(array $credentials): array
    {
        $home = route('home');
        $contact = Setting::contact();

        return [
            'store_id' => $credentials['store_id'],
            'store_passwd' => $credentials['store_password'],
            'total_amount' => 10,
            'currency' => 'BDT',
            'tran_id' => 'CHECK-'.Str::upper(Str::random(10)),
            'success_url' => $home,
            'fail_url' => $home,
            'cancel_url' => $home,
            'cus_name' => (string) config('site.name', 'FNF Tourism'),
            'cus_email' => (string) ($contact['email'] ?: 'info@example.com'),
            'cus_add1' => 'Dhaka',
            'cus_city' => 'Dhaka',
            'cus_country' => 'Bangladesh',
            'cus_phone' => (string) ($contact['phone'] ?: '01700000000'),
            'shipping_method' => 'NO',
            'product_name' => 'Connection check',
            'product_category' => 'Travel',
            'product_profile' => 'non-physical-goods',
        ];
    }
}
