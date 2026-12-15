<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_page_renders(): void
    {
        $this->get(route('login'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Auth/Login')
                ->where('auth.user', null)
            );
    }

    public function test_traveler_is_sent_to_the_user_panel_after_login(): void
    {
        $user = User::factory()->create();

        $this->post(route('login.store'), [
            'email' => strtoupper($user->email),
            'password' => 'password',
        ])->assertRedirect(route('user.dashboard'));

        $this->assertAuthenticatedAs($user);
    }

    public function test_admin_is_sent_to_the_admin_panel_after_login(): void
    {
        $admin = User::factory()->admin()->create();

        $this->post(route('login.store'), [
            'email' => $admin->email,
            'password' => 'password',
        ])->assertRedirect(route('admin.dashboard'));

        $this->assertAuthenticatedAs($admin);
    }

    public function test_wrong_password_is_rejected(): void
    {
        $user = User::factory()->create();

        $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'wrong-password',
        ])->assertSessionHasErrors('email');

        $this->assertGuest();
    }

    public function test_login_is_locked_after_too_many_failed_attempts(): void
    {
        $this->freezeTime();

        $user = User::factory()->create();

        foreach (range(1, 5) as $attempt) {
            $this->post(route('login.store'), ['email' => $user->email, 'password' => 'wrong']);
        }

        $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'password',
        ])->assertSessionHasErrors(['email' => __('auth.throttle', ['seconds' => 60, 'minutes' => 1])]);

        $this->assertGuest();
    }

    public function test_user_can_log_out(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('logout'))
            ->assertRedirect(route('home'));

        $this->assertGuest();
    }

    public function test_signed_in_users_are_sent_to_their_panel_from_guest_pages(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('login'))
            ->assertRedirect(route('user.dashboard'));

        $this->actingAs(User::factory()->admin()->create())
            ->get(route('register'))
            ->assertRedirect(route('admin.dashboard'));
    }

    public function test_shared_auth_prop_exposes_only_safe_fields(): void
    {
        $user = User::factory()->create(['name' => 'Karim Hasan']);

        $this->actingAs($user)
            ->get(route('home'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.user', [
                    'id' => $user->id,
                    'name' => 'Karim Hasan',
                    'email' => $user->email,
                    'phone' => $user->phone,
                    'avatar' => null,
                    'role' => 'user',
                    'role_label' => 'Traveler',
                ])
            );
    }
}
