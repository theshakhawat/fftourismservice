<?php

namespace Tests\Feature\Frontend;

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Enums\VisaApplicationStatus;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\Setting;
use App\Models\TourPackage;
use App\Models\User;
use App\Models\Visa;
use App\Models\VisaApplication;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SslCommerzPaymentTest extends TestCase
{
    use RefreshDatabase;

    private const string GATEWAY_URL = 'https://sandbox.sslcommerz.com/EasyCheckOut/testcde';

    protected function setUp(): void
    {
        parent::setUp();

        Notification::fake();
        Setting::put(Setting::SSLCOMMERZ, [
            'enabled' => true,
            'mode' => 'sandbox',
            'store_id' => 'fnftest01',
            'store_password' => Crypt::encryptString('secret'),
        ]);
    }

    /**
     * @param  array<string, mixed>  $validation
     */
    private function fakeSslCommerz(array $validation = []): void
    {
        Http::fake([
            'sandbox.sslcommerz.com/gwprocess/*' => Http::response(['status' => 'SUCCESS', 'GatewayPageURL' => self::GATEWAY_URL]),
            'sandbox.sslcommerz.com/validator/*' => Http::response([
                'status' => 'VALID',
                'currency_type' => 'BDT',
                'bank_tran_id' => 'BANK123',
                'card_type' => 'BKASH-BKash',
                ...$validation,
            ]),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function bookingPayload(): array
    {
        return [
            'travel_date' => now()->addMonth()->toDateString(),
            'adults' => 2,
            'children' => 0,
            'infants' => 0,
            'name' => 'Nusrat Jahan',
            'email' => 'nusrat@example.com',
            'phone' => '01811111111',
        ];
    }

    public function test_booking_goes_straight_to_the_sslcommerz_page(): void
    {
        $this->fakeSslCommerz();
        $tourPackage = TourPackage::factory()->create(['price' => 12000]);

        $this->post(route('packages.bookings.store', $tourPackage), $this->bookingPayload(), ['X-Inertia' => 'true'])
            ->assertStatus(409)
            ->assertHeader('X-Inertia-Location', self::GATEWAY_URL);

        $payment = Payment::query()->sole();
        $this->assertSame(24000, $payment->amount);
        $this->assertSame(PaymentStatus::Pending, $payment->status);
        $this->assertTrue($payment->payable->is(Booking::query()->sole()));

        Http::assertSent(fn ($request) => str_contains($request->url(), 'gwprocess')
            && $request['total_amount'] === 24000
            && $request['currency'] === 'BDT'
            && $request['tran_id'] === $payment->tran_id
            && $request['success_url'] === route('payments.sslcommerz.success')
            && $request['ipn_url'] === route('payments.sslcommerz.ipn'));
    }

    public function test_visa_payment_is_the_price_for_every_traveler(): void
    {
        $this->fakeSslCommerz();
        $visa = Visa::factory()->create(['requirements' => [], 'price' => 5000]);

        $this->post(route('visas.applications.store', $visa), [
            'name' => 'Nusrat Jahan',
            'email' => 'nusrat@example.com',
            'phone' => '01811111111',
            'travelers' => 2,
        ], ['X-Inertia' => 'true'])->assertHeader('X-Inertia-Location', self::GATEWAY_URL);

        $this->assertSame(10000, Payment::query()->sole()->amount);
        $this->assertSame(10000, VisaApplication::query()->sole()->total_amount);
    }

    public function test_a_confirmed_payment_marks_the_booking_paid_and_confirmed(): void
    {
        $booking = Booking::factory()->create(['estimated_total' => 24000]);
        $payment = Payment::startFor($booking);
        $this->fakeSslCommerz(['tran_id' => $payment->tran_id, 'amount' => '24000.00']);

        $this->post(route('payments.sslcommerz.success'), ['tran_id' => $payment->tran_id, 'val_id' => 'VAL1', 'status' => 'VALID'])
            ->assertRedirect(route('user.bookings.show', $booking).'?payment=success')
            ->assertCookieMissing(config('session.cookie'));

        $this->assertSame(PaymentStatus::Paid, $payment->refresh()->status);
        $this->assertSame('BKASH-BKash', $payment->card_type);
        $booking->refresh();
        $this->assertTrue($booking->isPaid());
        $this->assertSame(BookingStatus::Confirmed, $booking->status);
    }

    public function test_a_confirmed_visa_payment_moves_the_application_to_processing(): void
    {
        $application = VisaApplication::factory()->create(['travelers' => 2, 'unit_price' => 5000, 'total_amount' => 10000]);
        $payment = Payment::startFor($application);
        $this->fakeSslCommerz(['tran_id' => $payment->tran_id, 'amount' => '10000.00']);

        $this->post(route('payments.sslcommerz.ipn'), ['tran_id' => $payment->tran_id, 'val_id' => 'VAL1', 'status' => 'VALID'])
            ->assertOk();

        $application->refresh();
        $this->assertTrue($application->isPaid());
        $this->assertSame(VisaApplicationStatus::Processing, $application->status);
    }

    public function test_a_payment_is_not_trusted_when_sslcommerz_does_not_confirm_the_amount(): void
    {
        $booking = Booking::factory()->create(['estimated_total' => 24000]);
        $payment = Payment::startFor($booking);
        $this->fakeSslCommerz(['tran_id' => $payment->tran_id, 'amount' => '10.00']);

        $this->post(route('payments.sslcommerz.success'), ['tran_id' => $payment->tran_id, 'val_id' => 'VAL1', 'status' => 'VALID', 'amount' => '24000.00'])
            ->assertRedirect(route('user.bookings.show', $booking).'?payment=pending');

        $this->assertSame(PaymentStatus::Pending, $payment->refresh()->status);
        $this->assertFalse($booking->refresh()->isPaid());
    }

    public function test_failed_and_cancelled_payments_are_recorded(): void
    {
        $booking = Booking::factory()->create();
        $failed = Payment::startFor($booking);
        $cancelled = Payment::startFor($booking);

        $this->post(route('payments.sslcommerz.fail'), ['tran_id' => $failed->tran_id, 'error' => 'Insufficient balance'])
            ->assertRedirect(route('user.bookings.show', $booking).'?payment=failed');
        $this->post(route('payments.sslcommerz.cancel'), ['tran_id' => $cancelled->tran_id])
            ->assertRedirect(route('user.bookings.show', $booking).'?payment=cancelled');

        $this->assertSame(PaymentStatus::Failed, $failed->refresh()->status);
        $this->assertSame('Insufficient balance', $failed->failure_reason);
        $this->assertSame(PaymentStatus::Cancelled, $cancelled->refresh()->status);
        $this->assertFalse($booking->refresh()->isPaid());
    }

    public function test_unknown_transactions_are_ignored(): void
    {
        $this->post(route('payments.sslcommerz.success'), ['tran_id' => 'NOPE', 'val_id' => 'X'])->assertRedirect(route('home'));
        $this->post(route('payments.sslcommerz.ipn'), ['tran_id' => 'NOPE'])->assertNotFound();
    }

    public function test_without_online_payment_the_booking_is_saved_for_the_team(): void
    {
        Http::fake();
        Setting::put(Setting::SSLCOMMERZ, [...Setting::get(Setting::SSLCOMMERZ), 'enabled' => false]);
        $tourPackage = TourPackage::factory()->create();

        $this->post(route('packages.bookings.store', $tourPackage), $this->bookingPayload())
            ->assertRedirect(route('user.bookings.show', Booking::query()->sole()));

        $this->assertDatabaseCount('payments', 0);
        Http::assertNothingSent();
    }

    public function test_traveler_sees_and_can_retry_paying_their_own_booking(): void
    {
        $this->fakeSslCommerz();
        $traveler = User::factory()->create();
        $booking = Booking::factory()->for($traveler)->create(['estimated_total' => 9000]);
        Payment::startFor($booking)->markUnsuccessful(PaymentStatus::Cancelled, 'Cancelled by the traveler.');

        $this->actingAs($traveler)
            ->get(route('user.bookings.show', ['booking' => $booking, 'payment' => 'cancelled']))
            ->assertInertia(fn (Assert $page) => $page
                ->component('User/BookingDetails')
                ->where('booking.can_pay', true)
                ->where('payments.0.status', 'cancelled')
                ->where('paymentResult', 'cancelled')
            );

        $this->actingAs($traveler)
            ->post(route('user.bookings.pay', $booking), [], ['X-Inertia' => 'true'])
            ->assertHeader('X-Inertia-Location', self::GATEWAY_URL);

        $this->assertSame(2, $booking->payments()->count());

        $this->actingAs($traveler)
            ->get(route('user.bookings.index'))
            ->assertInertia(fn (Assert $page) => $page->component('User/Bookings')->where('bookings.data.0.reference', $booking->reference));
    }

    public function test_travelers_cannot_see_or_pay_other_travelers_bookings(): void
    {
        $booking = Booking::factory()->for(User::factory())->create();
        $application = VisaApplication::factory()->for(User::factory())->create();
        $stranger = User::factory()->create();

        $this->actingAs($stranger)->get(route('user.bookings.show', $booking))->assertNotFound();
        $this->actingAs($stranger)->post(route('user.bookings.pay', $booking))->assertNotFound();
        $this->actingAs($stranger)->get(route('user.visa-applications.show', $application))->assertNotFound();
    }

    public function test_paid_bookings_cannot_be_paid_again(): void
    {
        Http::fake();
        $traveler = User::factory()->create();
        $booking = Booking::factory()->for($traveler)->create(['paid_at' => now()]);

        $this->actingAs($traveler)
            ->post(route('user.bookings.pay', $booking))
            ->assertRedirect(route('user.bookings.show', $booking))
            ->assertInertiaFlash('error', 'This booking is already paid.');

        Http::assertNothingSent();
    }
}
