<?php

namespace Tests\Feature\Panel;

use App\Enums\SubscriberStatus;
use App\Models\NewsletterSubscriber;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminNewsletterSubscriberTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->admin()->create();
    }

    public function test_only_admins_can_manage_subscribers(): void
    {
        $this->get(route('admin.subscribers.index'))->assertRedirect(route('login'));
        $this->get(route('admin.subscribers.export'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create())
            ->post(route('admin.subscribers.store'), ['email' => 'x@example.com'])
            ->assertRedirect(route('user.dashboard'));

        $this->assertDatabaseCount('newsletter_subscribers', 0);
    }

    public function test_list_has_status_tabs_and_search(): void
    {
        NewsletterSubscriber::factory()->create(['email' => 'rahim@example.com']);
        NewsletterSubscriber::factory()->create(['email' => 'karim@example.com']);
        NewsletterSubscriber::factory()->unsubscribed()->create(['email' => 'left@example.com']);

        $this->actingAs($this->admin)
            ->get(route('admin.subscribers.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Subscribers')
                ->has('subscribers.data', 3)
                ->where('counts', ['all' => 3, 'subscribed' => 2, 'unsubscribed' => 1]));

        $this->actingAs($this->admin)
            ->get(route('admin.subscribers.index', ['status' => 'unsubscribed']))
            ->assertInertia(fn (Assert $page) => $page->has('subscribers.data', 1)->where('subscribers.data.0.email', 'left@example.com'));

        $this->actingAs($this->admin)
            ->get(route('admin.subscribers.index', ['search' => 'rahim']))
            ->assertInertia(fn (Assert $page) => $page->has('subscribers.data', 1)->where('subscribers.data.0.email', 'rahim@example.com'));
    }

    public function test_admin_can_add_a_subscriber(): void
    {
        $this->actingAs($this->admin)
            ->post(route('admin.subscribers.store'), ['email' => ' New@Example.com '])
            ->assertSessionHasNoErrors();

        $this->assertTrue(NewsletterSubscriber::query()->where('email', 'new@example.com')->sole()->isSubscribed());

        $this->actingAs($this->admin)
            ->post(route('admin.subscribers.store'), ['email' => 'new@example.com'])
            ->assertSessionHasErrors('email');
    }

    public function test_admin_can_unsubscribe_and_resubscribe_by_uuid(): void
    {
        $subscriber = NewsletterSubscriber::factory()->create();

        $this->actingAs($this->admin)->patch(route('admin.subscribers.status', $subscriber->uuid));
        $this->assertSame(SubscriberStatus::Unsubscribed, $subscriber->refresh()->status);

        $this->actingAs($this->admin)->patch(route('admin.subscribers.status', $subscriber->uuid));
        $this->assertSame(SubscriberStatus::Subscribed, $subscriber->refresh()->status);
    }

    public function test_admin_can_delete_a_subscriber(): void
    {
        $subscriber = NewsletterSubscriber::factory()->create();

        $this->actingAs($this->admin)
            ->delete(route('admin.subscribers.destroy', $subscriber->uuid))
            ->assertRedirect();

        $this->assertModelMissing($subscriber);
    }

    public function test_export_downloads_the_filtered_list_as_csv(): void
    {
        $kept = NewsletterSubscriber::factory()->create(['email' => 'kept@example.com']);
        NewsletterSubscriber::factory()->unsubscribed()->create(['email' => 'gone@example.com']);

        $response = $this->actingAs($this->admin)
            ->get(route('admin.subscribers.export', ['status' => 'subscribed']))
            ->assertOk()
            ->assertDownload('newsletter-subscribers-'.now()->format('Y-m-d').'.csv');

        $csv = $response->streamedContent();

        $this->assertStringStartsWith("\u{FEFF}UUID,Email,Status,\"Subscribed on\"", $csv);
        $this->assertStringContainsString("{$kept->uuid},kept@example.com,Subscribed,", $csv);
        $this->assertStringNotContainsString('gone@example.com', $csv);
    }
}
