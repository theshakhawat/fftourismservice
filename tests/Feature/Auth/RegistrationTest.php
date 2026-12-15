<?php

namespace Tests\Feature\Auth;

use App\Enums\SubscriberStatus;
use App\Enums\UserRole;
use App\Models\NewsletterSubscriber;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function validPayload(array $overrides = []): array
    {
        return [
            'name' => 'Nusrat Jahan',
            'email' => 'Nusrat@Example.com',
            'phone' => '01812000000',
            'password' => 'secret-pass-123',
            'password_confirmation' => 'secret-pass-123',
            'terms' => true,
            ...$overrides,
        ];
    }

    public function test_ticking_the_newsletter_box_adds_the_email_to_the_newsletter(): void
    {
        $this->post(route('register.store'), $this->validPayload(['newsletter' => true]))
            ->assertRedirect(route('user.dashboard'));

        $subscriber = NewsletterSubscriber::sole();
        $this->assertSame('nusrat@example.com', $subscriber->email);
        $this->assertSame(SubscriberStatus::Subscribed, $subscriber->status);
        $this->assertTrue(Str::isUuid($subscriber->uuid));
    }

    public function test_without_the_newsletter_box_no_subscription_is_made(): void
    {
        $this->post(route('register.store'), $this->validPayload())
            ->assertRedirect(route('user.dashboard'));

        $this->assertDatabaseCount('newsletter_subscribers', 0);
    }

    public function test_registration_page_renders(): void
    {
        $this->get(route('register'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Auth/Register'));
    }

    public function test_new_user_is_registered_and_signed_into_the_user_panel(): void
    {
        $this->post(route('register.store'), $this->validPayload())
            ->assertRedirect(route('user.dashboard'));

        $user = User::sole();

        $this->assertAuthenticatedAs($user);
        $this->assertSame('nusrat@example.com', $user->email);
        $this->assertSame(UserRole::User, $user->role);
        $this->assertTrue(Hash::check('secret-pass-123', $user->password));
    }

    public function test_registration_can_never_create_an_admin(): void
    {
        $this->post(route('register.store'), $this->validPayload(['role' => 'admin']))
            ->assertRedirect(route('user.dashboard'));

        $this->assertSame(UserRole::User, User::sole()->role);
    }

    public function test_email_must_be_unique(): void
    {
        User::factory()->create(['email' => 'nusrat@example.com']);

        $this->post(route('register.store'), $this->validPayload())
            ->assertSessionHasErrors('email');

        $this->assertGuest();
    }

    public function test_registration_is_validated(): void
    {
        $this->post(route('register.store'), [
            'name' => '',
            'email' => 'not-an-email',
            'phone' => 'abc',
            'password' => 'short',
            'password_confirmation' => 'different',
        ])->assertSessionHasErrors(['name', 'email', 'phone', 'password', 'terms']);

        $this->assertDatabaseCount('users', 0);
    }
}
