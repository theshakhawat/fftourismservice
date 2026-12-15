<?php

namespace Tests\Feature\Frontend;

use App\Enums\BookingStatus;
use App\Enums\ContactSubject;
use App\Models\Booking;
use App\Models\ContactMessage;
use App\Models\Destination;
use App\Models\TourPackage;
use App\Models\User;
use App\Notifications\BookingRequested;
use App\Notifications\ContactMessageReceived;
use App\Notifications\TravelerAccountCreated;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PackageDetailsPageTest extends TestCase
{
    use RefreshDatabase;

    private TourPackage $tourPackage;

    protected function setUp(): void
    {
        parent::setUp();

        $this->tourPackage = TourPackage::factory()
            ->for(Destination::factory()->create(['name' => 'Sylhet']))
            ->create([
                'title' => 'Srimangal and Sylhet Tour',
                'price' => 14500,
                'child_price' => 10000,
                'max_children' => 2,
                'max_infants' => 1,
                'duration_days' => 4,
                'duration_nights' => 3,
                'overview' => 'Tea gardens and waterfalls.',
                'highlights' => ['Enjoy Srimangal tour'],
                'itinerary' => [['title' => 'Arrival', 'description' => 'Hotel check-in.']],
                'included' => ['Daily breakfast'],
                'excluded' => ['Entry fees'],
                'group_size' => 'Unlimited',
                'languages' => 'Bengali, English',
            ]);
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function bookingPayload(array $overrides = []): array
    {
        return [
            'travel_date' => now()->addMonth()->toDateString(),
            'adults' => 2,
            'children' => 1,
            'infants' => 1,
            'name' => ' Tanvir Ahmed ',
            'email' => 'Tanvir@Example.com',
            'phone' => '01911000111',
            'note' => 'Hill-view room please.',
            ...$overrides,
        ];
    }

    public function test_package_page_shows_all_details(): void
    {
        $sameDestination = TourPackage::factory()->create(['destination_id' => $this->tourPackage->destination_id, 'sort_order' => 9]);
        TourPackage::factory()->create(['sort_order' => 1]);

        $this->get(route('packages.show', $this->tourPackage))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Frontend/PackageDetails')
                ->where('tourPackage.title', 'Srimangal and Sylhet Tour')
                ->where('tourPackage.duration', '4 Days 3 Nights')
                ->where('tourPackage.destination', ['name' => 'Sylhet', 'slug' => 'sylhet'])
                ->where('tourPackage.itinerary.0.title', 'Arrival')
                ->where('tourPackage.included', ['Daily breakfast'])
                ->where('tourPackage.excluded', ['Entry fees'])
                ->where('tourPackage.group_size', 'Unlimited')
                ->where('tourPackage.price', 14500)
                ->where('tourPackage.child_price', 10000)
                ->where('tourPackage.max_children', 2)
                ->where('tourPackage.max_infants', 1)
                ->has('related', 2)
                ->where('related.0.id', $sameDestination->id)
            );
    }

    public function test_booking_forms_start_empty_for_signed_in_users(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('packages.show', $this->tourPackage))
            ->assertInertia(fn (Assert $page) => $page->missing('traveler'));
    }

    public function test_unknown_package_is_not_found(): void
    {
        $this->get('/packages/no-such-tour')->assertNotFound();
    }

    public function test_guest_booking_creates_an_account_signs_in_and_notifies_admins(): void
    {
        Notification::fake();
        $admin = User::factory()->admin()->create();

        $this->post(route('packages.bookings.store', $this->tourPackage), $this->bookingPayload([
            'unit_price' => 1,
            'estimated_total' => 1,
        ]))
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('user.bookings.show', Booking::sole()))
            ->assertInertiaFlash('success');

        $booking = Booking::sole();
        $traveler = User::query()->where('email', 'tanvir@example.com')->sole();

        $this->assertAuthenticatedAs($traveler);
        $this->assertFalse($traveler->isAdmin());
        $this->assertSame('Tanvir Ahmed', $traveler->name);
        $this->assertSame($traveler->id, $booking->user_id);
        $this->assertMatchesRegularExpression('/^FNF-[A-Z0-9]{6}$/', $booking->reference);
        $this->assertSame('Srimangal and Sylhet Tour', $booking->package_title);
        $this->assertSame(BookingStatus::Pending, $booking->status);
        $this->assertSame(14500, $booking->unit_price);
        $this->assertSame(10000, $booking->child_unit_price);
        $this->assertSame(14500 * 2 + 10000, $booking->estimated_total, 'Adults and children pay their own price, infants travel free.');

        Notification::assertSentTo($admin, BookingRequested::class);
        Notification::assertSentTo($traveler, TravelerAccountCreated::class);
    }

    public function test_guest_whose_email_has_an_account_must_log_in(): void
    {
        User::factory()->create(['email' => 'tanvir@example.com']);

        $this->from(route('packages.show', $this->tourPackage))
            ->post(route('packages.bookings.store', $this->tourPackage), $this->bookingPayload())
            ->assertSessionHasErrors(['email' => 'This email already has an account. Please log in to continue.']);

        $this->assertGuest();
        $this->assertDatabaseCount('bookings', 0);
        $this->assertSame(route('packages.show', $this->tourPackage), session('url.intended'));
    }

    public function test_admins_cannot_book(): void
    {
        $this->actingAs(User::factory()->admin()->create())
            ->post(route('packages.bookings.store', $this->tourPackage), $this->bookingPayload())
            ->assertSessionHasErrors('account');

        $this->assertDatabaseCount('bookings', 0);
    }

    public function test_booking_is_linked_to_the_signed_in_traveler(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('packages.bookings.store', $this->tourPackage), $this->bookingPayload())
            ->assertSessionHasNoErrors();

        $this->assertSame($user->id, Booking::sole()->user_id);
    }

    public function test_booking_notification_links_to_the_admin_page(): void
    {
        $admin = User::factory()->admin()->create();

        $this->post(route('packages.bookings.store', $this->tourPackage), $this->bookingPayload());

        $booking = Booking::sole();
        $data = $admin->notifications()->sole()->data;

        $this->assertSame('booking', $data['kind']);
        $this->assertSame($booking->id, $data['booking_id']);
        $this->assertSame('New booking request from Tanvir Ahmed', $data['title']);
        $this->assertSame(route('admin.bookings.show', $booking, absolute: false), $data['url']);
    }

    public function test_children_and_infants_cannot_exceed_the_package_limits(): void
    {
        $this->post(route('packages.bookings.store', $this->tourPackage), $this->bookingPayload([
            'children' => 3,
            'infants' => 2,
        ]))->assertSessionHasErrors([
            'children' => 'This tour takes up to 2 children per booking.',
            'infants' => 'This tour takes up to 1 infant per booking.',
        ]);

        $this->assertDatabaseCount('bookings', 0);
    }

    public function test_adults_only_package_rejects_children(): void
    {
        $this->tourPackage->update(['max_children' => 0, 'max_infants' => 0]);

        $this->post(route('packages.bookings.store', $this->tourPackage), $this->bookingPayload())
            ->assertSessionHasErrors([
                'children' => 'This tour is for adults only.',
                'infants' => 'Infants cannot join this tour.',
            ]);

        $this->post(route('packages.bookings.store', $this->tourPackage), $this->bookingPayload(['children' => 0, 'infants' => 0]))
            ->assertSessionHasNoErrors();
    }

    public function test_booking_details_are_validated(): void
    {
        $this->post(route('packages.bookings.store', $this->tourPackage), $this->bookingPayload([
            'travel_date' => now()->subDay()->toDateString(),
            'adults' => 0,
            'phone' => '',
            'email' => 'nope',
        ]))->assertSessionHasErrors(['travel_date', 'adults', 'phone', 'email']);

        $this->post(route('packages.bookings.store', $this->tourPackage), $this->bookingPayload(['website' => 'spam']))
            ->assertSessionHasErrors('website');

        $this->assertDatabaseCount('bookings', 0);
    }

    public function test_question_about_a_package_is_saved_under_contacts(): void
    {
        Notification::fake();
        $admin = User::factory()->admin()->create();

        $this->post(route('packages.inquiries.store', $this->tourPackage), [
            'name' => 'Nusrat Jahan',
            'email' => 'nusrat@example.com',
            'message' => 'Is this tour available for a group of 20?',
        ])->assertSessionHasNoErrors();

        $message = ContactMessage::sole();

        $this->assertSame(ContactSubject::TourPackage, $message->subject);
        $this->assertStringContainsString('Srimangal and Sylhet Tour', $message->message);
        $this->assertStringContainsString('group of 20', $message->message);
        Notification::assertSentTo($admin, ContactMessageReceived::class);
    }
}
