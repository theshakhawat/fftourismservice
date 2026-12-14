<?php

namespace Tests\Feature\Panel;

use App\Enums\BookingStatus;
use App\Models\Booking;
use App\Models\TourPackage;
use App\Models\User;
use App\Notifications\BookingRequested;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminBookingTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->admin()->create();
    }

    public function test_admin_sees_bookings_with_counts_per_status(): void
    {
        Booking::factory()->count(2)->create();
        Booking::factory()->confirmed()->create();

        $this->actingAs($this->admin)
            ->get(route('admin.bookings.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Bookings')
                ->has('bookings.data', 3)
                ->where('counts', ['all' => 3, 'pending' => 2, 'confirmed' => 1, 'cancelled' => 0])
                ->where('notifications.pendingBookings', 2)
            );
    }

    public function test_bookings_can_be_filtered_and_searched(): void
    {
        Booking::factory()->create(['name' => 'Tanvir Ahmed']);
        $confirmed = Booking::factory()->confirmed()->create(['name' => 'Nusrat Jahan']);

        $this->actingAs($this->admin)
            ->get(route('admin.bookings.index', ['status' => 'confirmed']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('bookings.data', 1)
                ->where('bookings.data.0.name', 'Nusrat Jahan')
            );

        $this->actingAs($this->admin)
            ->get(route('admin.bookings.index', ['search' => $confirmed->reference]))
            ->assertInertia(fn (Assert $page) => $page
                ->has('bookings.data', 1)
                ->where('bookings.data.0.reference', $confirmed->reference)
            );
    }

    public function test_opening_a_booking_marks_its_notification_as_read(): void
    {
        $booking = Booking::factory()->for(TourPackage::factory()->create(['title' => 'Nepal Explorer']))->create();
        $this->admin->notify(new BookingRequested($booking));

        $this->actingAs($this->admin)
            ->get(route('admin.bookings.show', $booking))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/BookingDetails')
                ->where('booking.reference', $booking->reference)
                ->where('booking.package', 'Nepal Explorer')
                ->where('booking.package_url', route('packages.show', $booking->tourPackage, absolute: false))
            );

        $this->assertSame(0, $this->admin->unreadNotifications()->count());
    }

    public function test_admin_can_confirm_and_cancel_a_booking(): void
    {
        $booking = Booking::factory()->create();

        $this->actingAs($this->admin)
            ->patch(route('admin.bookings.update', $booking), ['status' => 'confirmed'])
            ->assertInertiaFlash('success', "Booking {$booking->reference} is now Confirmed.");

        $this->assertSame(BookingStatus::Confirmed, $booking->refresh()->status);

        $this->actingAs($this->admin)
            ->patch(route('admin.bookings.update', $booking), ['status' => 'cancelled']);

        $this->assertSame(BookingStatus::Cancelled, $booking->refresh()->status);

        $this->actingAs($this->admin)
            ->patch(route('admin.bookings.update', $booking), ['status' => 'paid'])
            ->assertSessionHasErrors('status');
    }

    public function test_deleting_a_booking_also_removes_its_notifications(): void
    {
        $booking = Booking::factory()->create();
        $this->admin->notify(new BookingRequested($booking));

        $this->actingAs($this->admin)
            ->delete(route('admin.bookings.destroy', $booking))
            ->assertRedirect(route('admin.bookings.index'));

        $this->assertModelMissing($booking);
        $this->assertSame(0, $this->admin->notifications()->count());
    }

    public function test_travelers_cannot_see_bookings(): void
    {
        $booking = Booking::factory()->create();
        $traveler = User::factory()->create();

        $this->actingAs($traveler)->get(route('admin.bookings.index'))->assertRedirect(route('user.dashboard'));
        $this->actingAs($traveler)->patch(route('admin.bookings.update', $booking), ['status' => 'confirmed'])
            ->assertRedirect(route('user.dashboard'));

        $this->assertSame(BookingStatus::Pending, $booking->refresh()->status);
    }
}
