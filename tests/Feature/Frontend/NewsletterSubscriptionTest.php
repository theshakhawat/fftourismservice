<?php

namespace Tests\Feature\Frontend;

use App\Models\NewsletterSubscriber;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NewsletterSubscriptionTest extends TestCase
{
    use RefreshDatabase;

    public function test_visitor_can_subscribe_to_the_newsletter(): void
    {
        $this->from('/')
            ->post(route('newsletter.subscribe'), ['email' => '  Traveler@Example.com '])
            ->assertRedirect('/')
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('newsletter_subscribers', ['email' => 'traveler@example.com']);
    }

    public function test_email_is_required_and_must_be_valid(): void
    {
        $this->post(route('newsletter.subscribe'), ['email' => 'not-an-email'])
            ->assertSessionHasErrors('email');

        $this->post(route('newsletter.subscribe'), ['email' => ''])
            ->assertSessionHasErrors('email');

        $this->assertDatabaseCount('newsletter_subscribers', 0);
    }

    public function test_the_same_email_cannot_subscribe_twice(): void
    {
        NewsletterSubscriber::factory()->create(['email' => 'traveler@example.com']);

        $this->post(route('newsletter.subscribe'), ['email' => 'traveler@example.com'])
            ->assertSessionHasErrors(['email' => 'You are already subscribed to our newsletter.']);

        $this->assertDatabaseCount('newsletter_subscribers', 1);
    }

    public function test_someone_who_unsubscribed_can_subscribe_again(): void
    {
        $subscriber = NewsletterSubscriber::factory()->unsubscribed()->create(['email' => 'traveler@example.com']);

        $this->post(route('newsletter.subscribe'), ['email' => 'traveler@example.com'])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseCount('newsletter_subscribers', 1);
        $this->assertTrue($subscriber->refresh()->isSubscribed());
    }
}
