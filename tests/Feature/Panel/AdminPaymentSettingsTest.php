<?php

namespace Tests\Feature\Panel;

use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminPaymentSettingsTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->admin()->create();
    }

    public function test_only_admins_can_change_payment_settings(): void
    {
        $this->get(route('admin.settings.payment.edit'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create())
            ->put(route('admin.settings.payment.update'), ['mode' => 'sandbox', 'store_id' => 'abc', 'store_password' => 'x'])
            ->assertRedirect(route('user.dashboard'));

        $this->assertNull(Setting::sslCommerzSettings());
    }

    public function test_admin_can_save_the_sslcommerz_account(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.payment.update'), [
                'enabled' => true,
                'mode' => 'sandbox',
                'store_id' => ' fnftest01 ',
                'store_password' => 'secret@ssl',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('admin.settings.payment.edit'));

        $this->assertSame([
            'enabled' => true,
            'mode' => 'sandbox',
            'store_id' => 'fnftest01',
            'has_password' => true,
        ], Setting::sslCommerzSettings());
        $this->assertNotSame('secret@ssl', Setting::get(Setting::SSLCOMMERZ)['store_password'], 'The password is stored encrypted.');
        $this->assertSame('secret@ssl', Setting::sslCommerzCredentials()['store_password']);
        $this->assertSame('https://sandbox.sslcommerz.com/gwprocess/v4/api.php', Setting::sslCommerzCredentials()['session_url']);
        $this->assertTrue(Setting::acceptsOnlinePayments());

        $this->actingAs($this->admin)
            ->get(route('admin.settings.payment.edit'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/PaymentSettings')
                ->where('settings.store_id', 'fnftest01')
                ->missing('settings.store_password')
            );
    }

    public function test_an_empty_password_keeps_the_saved_one(): void
    {
        $this->saveAccount();

        $this->actingAs($this->admin)
            ->put(route('admin.settings.payment.update'), ['enabled' => false, 'mode' => 'live', 'store_id' => 'fnflive', 'store_password' => ''])
            ->assertSessionHasNoErrors();

        $credentials = Setting::sslCommerzCredentials();
        $this->assertSame('secret', $credentials['store_password']);
        $this->assertFalse($credentials['sandbox']);
        $this->assertSame('https://securepay.sslcommerz.com/gwprocess/v4/api.php', $credentials['session_url']);
        $this->assertFalse(Setting::acceptsOnlinePayments());
    }

    public function test_settings_are_validated(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.payment.update'), ['mode' => 'test', 'store_id' => 'has space', 'store_password' => ''])
            ->assertSessionHasErrors(['mode', 'store_id', 'store_password']);
    }

    public function test_admin_can_remove_the_settings(): void
    {
        $this->saveAccount();

        $this->actingAs($this->admin)
            ->delete(route('admin.settings.payment.destroy'))
            ->assertRedirect(route('admin.settings.payment.edit'));

        $this->assertNull(Setting::sslCommerzSettings());
        $this->assertFalse(Setting::acceptsOnlinePayments());
    }

    public function test_connection_check_reports_working_credentials(): void
    {
        $this->saveAccount();
        Http::fake(['sandbox.sslcommerz.com/*' => Http::response(['status' => 'SUCCESS', 'GatewayPageURL' => 'https://sandbox.sslcommerz.com/pay'])]);

        $this->actingAs($this->admin)
            ->post(route('admin.settings.payment.test'))
            ->assertInertiaFlash('success', 'Connected to SSLCommerz (Sandbox). The Store ID and Store Password are correct.');

        Http::assertSent(fn ($request) => $request['store_id'] === 'fnftest01' && $request['store_passwd'] === 'secret');
    }

    public function test_connection_check_reports_wrong_credentials(): void
    {
        $this->saveAccount();
        Http::fake(['sandbox.sslcommerz.com/*' => Http::response(['status' => 'FAILED', 'failedreason' => 'Store Credential Error Or Store is De-active'])]);

        $this->actingAs($this->admin)
            ->post(route('admin.settings.payment.test'))
            ->assertInertiaFlash('error', 'SSLCommerz (Sandbox) refused the account: Store Credential Error Or Store is De-active');
    }

    private function saveAccount(): void
    {
        $this->actingAs($this->admin)->put(route('admin.settings.payment.update'), [
            'enabled' => true,
            'mode' => 'sandbox',
            'store_id' => 'fnftest01',
            'store_password' => 'secret',
        ]);
    }
}
