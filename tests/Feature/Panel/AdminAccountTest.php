<?php

namespace Tests\Feature\Panel;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminAccountTest extends TestCase
{
    use RefreshDatabase;

    private function admin(array $attributes = []): User
    {
        return User::factory()->admin()->create([
            'name' => 'FNF Admin',
            'email' => 'admin@example.com',
            'phone' => '+880 1700-000001',
            ...$attributes,
        ]);
    }

    public function test_profile_page_shows_the_admins_details(): void
    {
        $this->actingAs($this->admin())
            ->get(route('admin.profile.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Profile')
                ->where('profile.name', 'FNF Admin')
                ->where('profile.email', 'admin@example.com')
                ->where('profile.phone', '+880 1700-000001')
                ->where('profile.role', 'Administrator')
            );
    }

    public function test_admin_can_update_their_profile(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)
            ->patch(route('admin.profile.update'), [
                'name' => '  Karim Hasan ',
                'email' => 'Karim@Example.com',
                'phone' => '',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('admin.profile.edit'))
            ->assertInertiaFlash('success', 'Your profile has been updated.');

        $admin->refresh();

        $this->assertSame('Karim Hasan', $admin->name);
        $this->assertSame('karim@example.com', $admin->email);
        $this->assertNull($admin->phone);
        $this->assertNull($admin->email_verified_at);
        $this->assertSame(UserRole::Admin, $admin->role);
    }

    public function test_keeping_the_same_email_keeps_it_verified(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->patch(route('admin.profile.update'), [
            'name' => 'Renamed Admin',
            'email' => 'admin@example.com',
        ])->assertSessionHasNoErrors();

        $this->assertNotNull($admin->refresh()->email_verified_at);
    }

    public function test_profile_cannot_take_another_accounts_email(): void
    {
        User::factory()->create(['email' => 'taken@example.com']);

        $this->actingAs($this->admin())
            ->patch(route('admin.profile.update'), [
                'name' => 'FNF Admin',
                'email' => 'taken@example.com',
            ])
            ->assertSessionHasErrors('email');
    }

    public function test_profile_cannot_be_used_to_change_the_role(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->patch(route('admin.profile.update'), [
            'name' => 'FNF Admin',
            'email' => 'admin@example.com',
            'role' => 'user',
        ]);

        $this->assertSame(UserRole::Admin, $admin->refresh()->role);
    }

    public function test_change_password_page_renders(): void
    {
        $this->actingAs($this->admin())
            ->get(route('admin.password.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Admin/ChangePassword'));
    }

    public function test_admin_can_change_their_password(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)
            ->put(route('admin.password.update'), [
                'current_password' => 'password',
                'password' => 'new-secret-123',
                'password_confirmation' => 'new-secret-123',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('admin.password.edit'))
            ->assertInertiaFlash('success', 'Your password has been changed.');

        $this->assertTrue(Hash::check('new-secret-123', $admin->refresh()->password));
        $this->assertAuthenticatedAs($admin);
    }

    public function test_wrong_current_password_is_rejected(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)
            ->put(route('admin.password.update'), [
                'current_password' => 'not-my-password',
                'password' => 'new-secret-123',
                'password_confirmation' => 'new-secret-123',
            ])
            ->assertSessionHasErrors('current_password');

        $this->assertTrue(Hash::check('password', $admin->refresh()->password));
    }

    public function test_new_password_must_be_confirmed_and_different(): void
    {
        $this->actingAs($this->admin())
            ->put(route('admin.password.update'), [
                'current_password' => 'password',
                'password' => 'password',
                'password_confirmation' => 'something-else',
            ])
            ->assertSessionHasErrors('password');
    }

    public function test_travelers_cannot_reach_admin_account_pages(): void
    {
        $traveler = User::factory()->create();

        $this->actingAs($traveler)->get(route('admin.profile.edit'))->assertRedirect(route('user.dashboard'));
        $this->actingAs($traveler)->get(route('admin.password.edit'))->assertRedirect(route('user.dashboard'));

        $this->actingAs($traveler)->put(route('admin.password.update'), [
            'current_password' => 'password',
            'password' => 'new-secret-123',
            'password_confirmation' => 'new-secret-123',
        ])->assertRedirect(route('user.dashboard'));

        $this->assertTrue(Hash::check('password', $traveler->refresh()->password));
    }

    public function test_admin_can_upload_a_profile_photo_shown_in_the_navbar(): void
    {
        Storage::fake('public');
        $admin = $this->admin();

        $this->actingAs($admin)
            ->from(route('admin.profile.edit'))
            ->post(route('admin.profile.avatar.update'), [
                'avatar' => UploadedFile::fake()->image('me.jpg', 400, 400),
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('admin.profile.edit'))
            ->assertInertiaFlash('success', 'Your profile photo has been updated.');

        $path = $admin->refresh()->avatar;

        $this->assertStringStartsWith('avatars/', $path);
        Storage::disk('public')->assertExists($path);

        $url = Storage::disk('public')->url($path);

        $this->actingAs($admin)
            ->get(route('admin.profile.edit'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.user.avatar', $url)
                ->where('profile.avatar', $url)
            );
    }

    public function test_new_photo_replaces_and_deletes_the_old_one(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('avatars/old.jpg', 'image');
        $admin = $this->admin(['avatar' => 'avatars/old.jpg']);

        $this->actingAs($admin)->post(route('admin.profile.avatar.update'), [
            'avatar' => UploadedFile::fake()->image('new.png', 300, 300),
        ])->assertSessionHasNoErrors();

        Storage::disk('public')->assertMissing('avatars/old.jpg');
        Storage::disk('public')->assertExists($admin->refresh()->avatar);
    }

    public function test_admin_can_remove_their_profile_photo(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('avatars/me.jpg', 'image');
        $admin = $this->admin(['avatar' => 'avatars/me.jpg']);

        $this->actingAs($admin)
            ->delete(route('admin.profile.avatar.destroy'))
            ->assertInertiaFlash('success', 'Your profile photo has been removed.');

        $this->assertNull($admin->refresh()->avatar);
        Storage::disk('public')->assertMissing('avatars/me.jpg');
    }

    public function test_profile_photo_must_be_a_reasonable_image(): void
    {
        Storage::fake('public');
        $admin = $this->admin();

        $this->actingAs($admin)->post(route('admin.profile.avatar.update'), [
            'avatar' => UploadedFile::fake()->create('cv.pdf', 50, 'application/pdf'),
        ])->assertSessionHasErrors('avatar');

        $this->actingAs($admin)->post(route('admin.profile.avatar.update'), [
            'avatar' => UploadedFile::fake()->image('tiny.png', 40, 40),
        ])->assertSessionHasErrors('avatar');

        $this->actingAs($admin)->post(route('admin.profile.avatar.update'), [
            'avatar' => UploadedFile::fake()->image('huge.jpg', 800, 800)->size(3000),
        ])->assertSessionHasErrors('avatar');

        $this->assertNull($admin->refresh()->avatar);
    }

    public function test_travelers_cannot_use_the_admin_photo_upload(): void
    {
        Storage::fake('public');
        $traveler = User::factory()->create();

        $this->actingAs($traveler)->post(route('admin.profile.avatar.update'), [
            'avatar' => UploadedFile::fake()->image('me.jpg', 400, 400),
        ])->assertRedirect(route('user.dashboard'));

        $this->assertNull($traveler->refresh()->avatar);
    }

    public function test_guests_are_sent_to_login(): void
    {
        $this->get(route('admin.profile.edit'))->assertRedirect(route('login'));
        $this->patch(route('admin.profile.update'), [])->assertRedirect(route('login'));
    }
}
