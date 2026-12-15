<?php

namespace Tests\Feature\Panel;

use App\Mail\MailSettingsTest;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminMailSettingsTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->admin()->create();
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        return [
            'host' => ' SMTP.Example.com ',
            'port' => '465',
            'encryption' => 'ssl',
            'username' => 'support@example.com',
            'password' => 'secret-pass',
            'from_address' => 'Support@Example.com',
            'from_name' => 'FNF Tourism',
            ...$overrides,
        ];
    }

    public function test_only_admins_can_change_the_mail_settings(): void
    {
        $this->get(route('admin.settings.mail.edit'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create())
            ->put(route('admin.settings.mail.update'), $this->payload())
            ->assertRedirect(route('user.dashboard'));

        $this->assertDatabaseMissing('settings', ['key' => Setting::MAIL]);
    }

    public function test_page_shows_the_env_settings_until_settings_are_saved(): void
    {
        $this->actingAs($this->admin)
            ->get(route('admin.settings.mail.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/MailSettings')
                ->where('settings', null)
                ->where('environment.mailer', config('mail.default'))
                ->has('encryptions', 3));
    }

    public function test_admin_can_save_settings_and_mail_is_sent_with_them(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.mail.update'), $this->payload())
            ->assertRedirect(route('admin.settings.mail.edit'))
            ->assertSessionHasNoErrors();

        $stored = Setting::get(Setting::MAIL);
        $this->assertNotSame('secret-pass', $stored['password']);
        $this->assertSame('secret-pass', Crypt::decryptString($stored['password']));
        $this->assertSame([
            'host' => 'smtp.example.com',
            'port' => 465,
            'encryption' => 'ssl',
            'username' => 'support@example.com',
            'from_address' => 'support@example.com',
            'from_name' => 'FNF Tourism',
            'has_password' => true,
        ], Setting::mailSettings());

        $this->app->forgetInstance('mail.manager');
        $this->app->make('mail.manager');

        $this->assertSame('smtp', config('mail.default'));
        $this->assertSame('smtp.example.com', config('mail.mailers.smtp.host'));
        $this->assertSame('smtps', config('mail.mailers.smtp.scheme'));
        $this->assertSame(465, config('mail.mailers.smtp.port'));
        $this->assertSame('secret-pass', config('mail.mailers.smtp.password'));
        $this->assertSame('support@example.com', config('mail.from.address'));
        $this->assertSame('FNF Tourism', config('mail.from.name'));
    }

    public function test_the_password_is_never_sent_to_the_page(): void
    {
        Setting::put(Setting::MAIL, [...$this->payload(), 'password' => Crypt::encryptString('secret-pass')]);

        $this->actingAs($this->admin)
            ->get(route('admin.settings.mail.edit'))
            ->assertDontSee('secret-pass')
            ->assertInertia(fn (Assert $page) => $page
                ->where('settings.has_password', true)
                ->missing('settings.password'));
    }

    public function test_an_empty_password_keeps_the_saved_one_and_it_can_be_removed(): void
    {
        $this->actingAs($this->admin)->put(route('admin.settings.mail.update'), $this->payload());

        $this->actingAs($this->admin)
            ->put(route('admin.settings.mail.update'), $this->payload(['password' => '', 'from_name' => 'FNF Desk']))
            ->assertSessionHasNoErrors();

        $this->assertSame('secret-pass', Setting::mailPassword());
        $this->assertSame('FNF Desk', Setting::mailSettings()['from_name']);

        $this->actingAs($this->admin)
            ->put(route('admin.settings.mail.update'), $this->payload(['password' => '', 'remove_password' => true]))
            ->assertSessionHasNoErrors();

        $this->assertNull(Setting::mailPassword());
        $this->assertFalse(Setting::mailSettings()['has_password']);
    }

    public function test_mail_settings_are_validated(): void
    {
        $this->actingAs($this->admin)
            ->put(route('admin.settings.mail.update'), [
                'host' => 'https://smtp.example.com',
                'port' => '70000',
                'encryption' => 'starttls',
                'from_address' => 'not-an-email',
                'from_name' => '',
            ])
            ->assertSessionHasErrors(['host', 'port', 'encryption', 'from_address', 'from_name']);

        $this->assertDatabaseMissing('settings', ['key' => Setting::MAIL]);
    }

    public function test_admin_can_go_back_to_the_env_settings(): void
    {
        Setting::put(Setting::MAIL, [...$this->payload(), 'password' => null]);

        $this->actingAs($this->admin)
            ->delete(route('admin.settings.mail.destroy'))
            ->assertRedirect(route('admin.settings.mail.edit'));

        $this->assertNull(Setting::mailSettings());
    }

    public function test_admin_can_send_a_test_email(): void
    {
        Mail::fake();

        $this->actingAs($this->admin)
            ->post(route('admin.settings.mail.test'), ['email' => 'owner@example.com'])
            ->assertRedirect(route('admin.settings.mail.edit'))
            ->assertSessionHasNoErrors();

        Mail::assertSent(MailSettingsTest::class, fn (MailSettingsTest $mail) => $mail->hasTo('owner@example.com') && $mail->source === 'env');

        $this->actingAs($this->admin)
            ->post(route('admin.settings.mail.test'), ['email' => 'nope'])
            ->assertSessionHasErrors('email');
    }
}
