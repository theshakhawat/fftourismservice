<?php

namespace Tests\Feature\Frontend;

use App\Enums\ContactSubject;
use App\Models\ContactMessage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ContactPageTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array<string, string>
     */
    private function validPayload(array $overrides = []): array
    {
        return [
            'name' => 'Rahim Uddin',
            'email' => 'Rahim@Example.com',
            'phone' => '01712345679',
            'subject' => ContactSubject::TourPackage->value,
            'message' => 'I want a 3 day family trip to Sajek Valley in January.',
            ...$overrides,
        ];
    }

    public function test_contact_page_renders(): void
    {
        $this->get(route('contact'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Frontend/Contact')
                ->has('subjects', count(ContactSubject::cases()))
                ->where('subjects.0.value', ContactSubject::General->value)
                ->has('site.office_hours')
                ->has('site.map_embed_url')
            );
    }

    public function test_visitor_can_send_a_message(): void
    {
        $this->from(route('contact'))
            ->post(route('contact.store'), $this->validPayload())
            ->assertRedirect(route('contact'))
            ->assertSessionHasNoErrors();

        $message = ContactMessage::sole();

        $this->assertSame('rahim@example.com', $message->email);
        $this->assertSame(ContactSubject::TourPackage, $message->subject);
        $this->assertNotNull($message->ip_address);
        $this->assertNull($message->read_at);
    }

    public function test_phone_is_optional(): void
    {
        $this->post(route('contact.store'), $this->validPayload(['phone' => '']))
            ->assertSessionHasNoErrors();

        $this->assertNull(ContactMessage::sole()->phone);
    }

    public function test_phone_must_be_a_valid_bangladeshi_mobile_number(): void
    {
        foreach (['01112345678', '017123456789', '0171234567', '+8801712345678'] as $phone) {
            $this->post(route('contact.store'), $this->validPayload(['phone' => $phone]))
                ->assertSessionHasErrors('phone');
        }

        $this->assertDatabaseCount('contact_messages', 0);
    }

    public function test_required_fields_are_validated(): void
    {
        $this->post(route('contact.store'), [
            'name' => '',
            'email' => 'not-an-email',
            'phone' => 'abc',
            'subject' => 'space-travel',
            'message' => 'Hi',
        ])->assertSessionHasErrors(['name', 'email', 'phone', 'subject', 'message']);

        $this->assertDatabaseCount('contact_messages', 0);
    }

    public function test_bots_filling_the_honeypot_are_rejected(): void
    {
        $this->post(route('contact.store'), $this->validPayload(['website' => 'http://spam.example']))
            ->assertSessionHasErrors('website');

        $this->assertDatabaseCount('contact_messages', 0);
    }
}
