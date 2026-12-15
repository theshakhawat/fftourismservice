<?php

namespace Tests\Feature\Panel;

use App\Models\Booking;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminTravelerTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->admin()->create();
    }

    public function test_only_admins_can_manage_travelers(): void
    {
        $this->get(route('admin.travelers.index'))->assertRedirect(route('login'));

        $traveler = User::factory()->create();

        $this->actingAs($traveler)
            ->post(route('admin.travelers.store'), ['name' => 'X', 'email' => 'x@example.com', 'password' => 'password123'])
            ->assertRedirect(route('user.dashboard'));

        $this->assertDatabaseMissing('users', ['email' => 'x@example.com']);
    }

    public function test_list_shows_only_travelers_with_tabs_and_search(): void
    {
        $booked = User::factory()->create(['name' => 'Rahim Uddin', 'phone' => '01712345678']);
        Booking::factory()->count(2)->create(['user_id' => $booked->id]);
        User::factory()->create(['name' => 'Karim Old', 'created_at' => now()->subMonths(3)]);

        $this->actingAs($this->admin)
            ->get(route('admin.travelers.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Travelers')
                ->has('travelers.data', 2)
                ->where('counts', ['all' => 2, 'booked' => 1, 'new' => 1])
                ->where('travelers.data.0.name', 'Rahim Uddin')
                ->where('travelers.data.0.bookings_count', 2));

        $this->actingAs($this->admin)
            ->get(route('admin.travelers.index', ['search' => '0171234']))
            ->assertInertia(fn (Assert $page) => $page->has('travelers.data', 1)->where('travelers.data.0.name', 'Rahim Uddin'));

        $this->actingAs($this->admin)
            ->get(route('admin.travelers.index', ['filter' => 'new']))
            ->assertInertia(fn (Assert $page) => $page->has('travelers.data', 1)->where('travelers.data.0.name', 'Rahim Uddin'));
    }

    public function test_admin_can_view_a_traveler_with_their_bookings(): void
    {
        $traveler = User::factory()->create();
        Booking::factory()->confirmed()->create(['user_id' => $traveler->id, 'estimated_total' => 12000]);
        Booking::factory()->create(['user_id' => $traveler->id]);

        $this->actingAs($this->admin)
            ->get(route('admin.travelers.show', $traveler))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/TravelerDetails')
                ->where('traveler.email', $traveler->email)
                ->where('stats.bookings', 2)
                ->where('stats.confirmed', 1)
                ->where('stats.spent', 12000)
                ->has('bookings', 2));
    }

    public function test_admin_accounts_are_not_reachable_as_travelers(): void
    {
        $otherAdmin = User::factory()->admin()->create();

        $this->actingAs($this->admin)->get(route('admin.travelers.show', $otherAdmin->id))->assertNotFound();
        $this->actingAs($this->admin)->delete(route('admin.travelers.destroy', $otherAdmin->id))->assertNotFound();

        $this->assertModelExists($otherAdmin);
    }

    public function test_admin_can_add_a_traveler_who_can_sign_in(): void
    {
        $this->actingAs($this->admin)
            ->from(route('admin.travelers.index'))
            ->post(route('admin.travelers.store'), [
                'name' => '  Nadia   Islam ',
                'email' => 'Nadia@Example.com',
                'phone' => '01812345678',
                'password' => 'travel-pass-1',
            ])
            ->assertRedirect(route('admin.travelers.index'))
            ->assertSessionHasNoErrors();

        $traveler = User::query()->where('email', 'nadia@example.com')->sole();
        $this->assertSame('Nadia Islam', $traveler->name);
        $this->assertFalse($traveler->isAdmin());
        $this->assertTrue(Hash::check('travel-pass-1', $traveler->password));
    }

    public function test_admin_can_edit_a_traveler_and_keep_the_password(): void
    {
        $traveler = User::factory()->create(['password' => 'old-password-1']);

        $this->actingAs($this->admin)
            ->put(route('admin.travelers.update', $traveler), [
                'name' => 'New Name',
                'email' => $traveler->email,
                'phone' => '',
                'password' => '',
            ])
            ->assertSessionHasNoErrors();

        $traveler->refresh();
        $this->assertSame('New Name', $traveler->name);
        $this->assertTrue(Hash::check('old-password-1', $traveler->password));

        $this->actingAs($this->admin)
            ->put(route('admin.travelers.update', $traveler), [
                'name' => 'New Name',
                'email' => $traveler->email,
                'password' => 'brand-new-pass',
            ])
            ->assertSessionHasNoErrors();

        $this->assertTrue(Hash::check('brand-new-pass', $traveler->refresh()->password));
    }

    public function test_traveler_details_are_validated(): void
    {
        $existing = User::factory()->create(['email' => 'taken@example.com']);

        $this->actingAs($this->admin)
            ->post(route('admin.travelers.store'), [
                'name' => '',
                'email' => 'taken@example.com',
                'phone' => '01112345678',
                'password' => '',
            ])
            ->assertSessionHasErrors(['name', 'email', 'phone', 'password']);

        $this->actingAs($this->admin)
            ->put(route('admin.travelers.update', $existing), [
                'name' => 'Same Email',
                'email' => 'taken@example.com',
            ])
            ->assertSessionHasNoErrors();
    }

    public function test_deleting_a_traveler_keeps_their_bookings(): void
    {
        $traveler = User::factory()->create();
        $booking = Booking::factory()->create(['user_id' => $traveler->id]);

        $this->actingAs($this->admin)
            ->delete(route('admin.travelers.destroy', $traveler))
            ->assertRedirect(route('admin.travelers.index'));

        $this->assertModelMissing($traveler);
        $this->assertNull($booking->refresh()->user_id);
    }
}
