<?php

namespace Tests\Feature\Frontend;

use App\Enums\ContactSubject;
use App\Models\ContactMessage;
use App\Models\Setting;
use App\Models\User;
use App\Models\Visa;
use App\Notifications\ContactMessageReceived;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class VisaPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_visa_list_shows_published_visas_in_order(): void
    {
        $second = Visa::factory()->create(['country' => 'Thailand', 'sort_order' => 2]);
        $first = Visa::factory()->create(['country' => 'Nepal', 'sort_order' => 1, 'price' => 3500]);
        Visa::factory()->unpublished()->create(['country' => 'Japan']);

        $this->get(route('visas.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Frontend/Visas')
                ->where('visas.total', 2)
                ->where('visas.data.0.id', $first->id)
                ->where('visas.data.0.title', 'Nepal Visa Application & Requirements for Bangladeshi')
                ->where('visas.data.0.price', 3500)
                ->where('visas.data.1.id', $second->id)
                ->where('types', ['Tourist Visa'])
            );
    }

    public function test_visas_can_be_searched_and_filtered_by_type(): void
    {
        Visa::factory()->create(['country' => 'Thailand']);
        $business = Visa::factory()->create(['country' => 'Malaysia', 'visa_type' => 'Business Visa']);

        $this->get(route('visas.index', ['search' => 'thai']))
            ->assertInertia(fn (Assert $page) => $page->where('visas.total', 1)->where('visas.data.0.country', 'Thailand'));

        $this->get(route('visas.index', ['type' => 'Business Visa']))
            ->assertInertia(fn (Assert $page) => $page->where('visas.total', 1)->where('visas.data.0.id', $business->id));
    }

    public function test_visa_page_shows_documents_price_and_contact_numbers(): void
    {
        Setting::put(Setting::VISA_CONTACTS, [['name' => 'Mr Rahim', 'phone' => '01700000000']]);
        $visa = Visa::factory()->create([
            'country' => 'Canada',
            'price' => 35000,
            'notes' => "## Good to know\n\n<script>alert(1)</script>",
        ]);

        $this->get(route('visas.show', $visa))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Frontend/VisaDetails')
                ->where('visa.country', 'Canada')
                ->where('visa.price', 35000)
                ->where('visa.price_note', 'Visa Fee + Service Charge')
                ->where('visa.requirements.0.title', 'Passport')
                ->where('visa.notes_html', fn (string $html) => str_contains($html, '<h2>Good to know</h2>') && ! str_contains($html, '<script>'))
                ->where('contacts', [['name' => 'Mr Rahim', 'phone' => '01700000000']])
                ->where('editUrl', null)
            );
    }

    public function test_contact_list_falls_back_to_the_office_phone(): void
    {
        $visa = Visa::factory()->create();

        $this->get(route('visas.show', $visa))
            ->assertInertia(fn (Assert $page) => $page->where('contacts.0.name', 'Visa Desk')->where('contacts.0.phone', Setting::contact()['phone']));
    }

    public function test_hidden_visas_are_only_visible_to_admins(): void
    {
        $visa = Visa::factory()->unpublished()->create();

        $this->get(route('visas.show', $visa))->assertNotFound();

        $this->actingAs(User::factory()->admin()->create())
            ->get(route('visas.show', $visa))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('editUrl', route('admin.visas.edit', $visa, absolute: false)));
    }

    public function test_visitor_can_send_a_visa_application_request(): void
    {
        Notification::fake();
        $admin = User::factory()->admin()->create();
        $visa = Visa::factory()->create(['country' => 'Thailand']);

        $this->from(route('visas.show', $visa))
            ->post(route('visas.applications.store', $visa), [
                'name' => 'Karim Uddin',
                'email' => 'karim@example.com',
                'phone' => '01711111111',
                'travelers' => 2,
                'travel_date' => now()->addMonth()->toDateString(),
                'message' => 'We are a couple.',
            ])
            ->assertRedirect(route('visas.show', $visa))
            ->assertSessionHasNoErrors();

        $message = ContactMessage::query()->sole();
        $this->assertSame(ContactSubject::VisaAssistance, $message->subject);
        $this->assertStringContainsString('Visa: Thailand – Tourist Visa', $message->message);
        $this->assertStringContainsString('Travelers: 2', $message->message);
        $this->assertStringContainsString('We are a couple.', $message->message);
        Notification::assertSentTo($admin, ContactMessageReceived::class);
    }

    public function test_visa_application_is_validated(): void
    {
        $visa = Visa::factory()->create();

        $this->post(route('visas.applications.store', $visa), [
            'name' => '',
            'email' => 'not-an-email',
            'phone' => 'abc',
            'travelers' => 0,
            'travel_date' => now()->subDay()->toDateString(),
            'website' => 'spam',
        ])->assertSessionHasErrors(['name', 'email', 'phone', 'travelers', 'travel_date', 'website']);

        $this->post(route('visas.applications.store', Visa::factory()->unpublished()->create()), [
            'name' => 'Ana', 'email' => 'ana@example.com', 'phone' => '01711111111', 'travelers' => 1,
        ])->assertNotFound();

        $this->assertDatabaseCount('contact_messages', 0);
    }
}
