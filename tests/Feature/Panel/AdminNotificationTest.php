<?php

namespace Tests\Feature\Panel;

use App\Models\ContactMessage;
use App\Models\User;
use App\Notifications\ContactMessageReceived;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminNotificationTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->admin()->create();
    }

    private function notifyAbout(string $name): ContactMessage
    {
        $message = ContactMessage::factory()->create(['name' => $name]);
        $this->admin->notify(new ContactMessageReceived($message));

        return $message;
    }

    public function test_bell_shows_unread_count_and_latest_notifications(): void
    {
        foreach (range(1, 6) as $i) {
            $this->notifyAbout("Sender {$i}");
        }

        $this->actingAs($this->admin)
            ->get(route('admin.dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('notifications.unread', 6)
                ->has('notifications.latest', 5)
                ->where('notifications.latest.0.kind', 'contact_message')
                ->where('notifications.latest.0.is_unread', true)
            );
    }

    public function test_see_all_page_lists_every_notification(): void
    {
        foreach (range(1, 3) as $i) {
            $this->notifyAbout("Sender {$i}");
        }
        $this->admin->notifications()->latest()->first()->markAsRead();

        $this->actingAs($this->admin)
            ->get(route('admin.notifications.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Notifications')
                ->has('items.data', 3)
                ->where('notifications.unread', 2)
                ->where('counts', ['all' => 3, 'unread' => 2])
            );

        $this->actingAs($this->admin)
            ->get(route('admin.notifications.index', ['filter' => 'unread']))
            ->assertInertia(fn (Assert $page) => $page->has('items.data', 2));
    }

    public function test_opening_a_notification_marks_it_read_and_goes_to_the_message(): void
    {
        $message = $this->notifyAbout('Karim Hasan');
        $notification = $this->admin->notifications()->sole();

        $this->actingAs($this->admin)
            ->get(route('admin.notifications.show', $notification->id))
            ->assertRedirect(route('admin.contacts.show', $message, absolute: false));

        $this->assertNotNull($notification->refresh()->read_at);
    }

    public function test_admin_cannot_open_someone_elses_notification(): void
    {
        $otherAdmin = User::factory()->admin()->create();
        $otherAdmin->notify(new ContactMessageReceived(ContactMessage::factory()->create()));

        $this->actingAs($this->admin)
            ->get(route('admin.notifications.show', $otherAdmin->notifications()->sole()->id))
            ->assertNotFound();
    }

    public function test_all_notifications_can_be_marked_as_read(): void
    {
        $this->notifyAbout('One');
        $this->notifyAbout('Two');

        $this->actingAs($this->admin)
            ->post(route('admin.notifications.read-all'))
            ->assertInertiaFlash('success', 'All notifications marked as read.');

        $this->assertSame(0, $this->admin->unreadNotifications()->count());
    }

    public function test_travelers_have_no_notification_center(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('admin.notifications.index'))
            ->assertRedirect(route('user.dashboard'));
    }
}
