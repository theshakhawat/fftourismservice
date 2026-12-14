<?php

namespace Tests\Feature\Panel;

use App\Enums\ContactSubject;
use App\Models\ContactMessage;
use App\Models\User;
use App\Notifications\ContactMessageReceived;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminContactMessageTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->admin()->create();
    }

    public function test_contact_form_notifies_every_admin_but_not_travelers(): void
    {
        Notification::fake();

        $otherAdmin = User::factory()->admin()->create();
        $traveler = User::factory()->create();

        $this->post(route('contact.store'), [
            'name' => 'Rahim Uddin',
            'email' => 'rahim@example.com',
            'subject' => ContactSubject::TourPackage->value,
            'message' => 'I want a 3 day family trip to Sajek Valley in January.',
        ])->assertSessionHasNoErrors();

        $message = ContactMessage::sole();

        Notification::assertSentTo(
            [$this->admin, $otherAdmin],
            ContactMessageReceived::class,
            fn (ContactMessageReceived $notification) => $notification->contactMessage->is($message),
        );
        Notification::assertNotSentTo($traveler, ContactMessageReceived::class);
    }

    public function test_notification_is_stored_with_a_link_to_the_message(): void
    {
        $this->post(route('contact.store'), [
            'name' => 'Rahim Uddin',
            'email' => 'rahim@example.com',
            'subject' => ContactSubject::VisaAssistance->value,
            'message' => 'Do you help with Thailand visa applications?',
        ]);

        $notification = $this->admin->notifications()->sole();
        $message = ContactMessage::sole();

        $this->assertSame('New message from Rahim Uddin', $notification->data['title']);
        $this->assertSame("/admin/contacts/{$message->id}", $notification->data['url']);
        $this->assertStringStartsWith('Visa Assistance', $notification->data['body']);
    }

    public function test_admin_sees_all_contacts_with_counts(): void
    {
        ContactMessage::factory()->count(2)->create();
        ContactMessage::factory()->create(['read_at' => now()]);

        $this->actingAs($this->admin)
            ->get(route('admin.contacts.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Contacts')
                ->has('messages.data', 3)
                ->where('counts', ['all' => 3, 'unread' => 2, 'read' => 1])
                ->where('filters.status', 'all')
            );
    }

    public function test_contacts_can_be_filtered_and_searched(): void
    {
        ContactMessage::factory()->create(['name' => 'Karim Hasan']);
        ContactMessage::factory()->create(['name' => 'Nusrat Jahan', 'read_at' => now()]);

        $this->actingAs($this->admin)
            ->get(route('admin.contacts.index', ['status' => 'unread']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('messages.data', 1)
                ->where('messages.data.0.name', 'Karim Hasan')
            );

        $this->actingAs($this->admin)
            ->get(route('admin.contacts.index', ['search' => 'nusrat']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('messages.data', 1)
                ->where('messages.data.0.name', 'Nusrat Jahan')
            );
    }

    public function test_opening_a_message_marks_it_and_its_notification_as_read(): void
    {
        $message = ContactMessage::factory()->create(['name' => 'Karim Hasan']);
        $this->admin->notify(new ContactMessageReceived($message));

        $this->actingAs($this->admin)
            ->get(route('admin.contacts.show', $message))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/ContactDetails')
                ->where('message.name', 'Karim Hasan')
                ->where('message.body', $message->message)
                ->where('notifications.unread', 0)
                ->where('notifications.unreadContacts', 0)
            );

        $this->assertNotNull($message->refresh()->read_at);
        $this->assertNotNull($this->admin->notifications()->sole()->read_at);
    }

    public function test_message_can_be_marked_as_unread_again(): void
    {
        $message = ContactMessage::factory()->create(['read_at' => now()]);

        $this->actingAs($this->admin)
            ->patch(route('admin.contacts.update', $message), ['is_read' => false])
            ->assertRedirect(route('admin.contacts.index'));

        $this->assertNull($message->refresh()->read_at);
    }

    public function test_deleting_a_message_also_removes_its_notifications(): void
    {
        $message = ContactMessage::factory()->create(['name' => 'Karim Hasan']);
        $this->admin->notify(new ContactMessageReceived($message));

        $this->actingAs($this->admin)
            ->delete(route('admin.contacts.destroy', $message))
            ->assertRedirect(route('admin.contacts.index'))
            ->assertInertiaFlash('success', 'Message from Karim Hasan was deleted.');

        $this->assertModelMissing($message);
        $this->assertSame(0, $this->admin->notifications()->count());
    }

    public function test_travelers_cannot_read_contact_messages(): void
    {
        $message = ContactMessage::factory()->create();
        $traveler = User::factory()->create();

        $this->actingAs($traveler)->get(route('admin.contacts.index'))->assertRedirect(route('user.dashboard'));
        $this->actingAs($traveler)->get(route('admin.contacts.show', $message))->assertRedirect(route('user.dashboard'));
        $this->actingAs($traveler)->delete(route('admin.contacts.destroy', $message));

        $this->assertModelExists($message);
        $this->assertNull($message->refresh()->read_at);
    }
}
