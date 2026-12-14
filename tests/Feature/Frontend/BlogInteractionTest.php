<?php

namespace Tests\Feature\Frontend;

use App\Models\BlogComment;
use App\Models\BlogPost;
use App\Models\BlogPostLike;
use App\Models\User;
use App\Notifications\BlogCommentPosted;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class BlogInteractionTest extends TestCase
{
    use RefreshDatabase;

    public function test_visitor_can_comment_and_admins_are_notified(): void
    {
        Notification::fake();
        $admin = User::factory()->admin()->create();
        $post = BlogPost::factory()->create();

        $this->from(route('blog.show', $post))
            ->post(route('blog.comments.store', $post), [
                'name' => 'Rahim',
                'email' => 'rahim@example.com',
                'body' => 'Great tips, thank you!',
            ])
            ->assertRedirect(route('blog.show', $post))
            ->assertInertiaFlash('success', 'Thanks! Your comment was posted.');

        $this->assertDatabaseHas('blog_comments', [
            'blog_post_id' => $post->id,
            'name' => 'Rahim',
            'body' => 'Great tips, thank you!',
            'parent_id' => null,
            'is_visible' => true,
        ]);
        Notification::assertSentTo($admin, BlogCommentPosted::class);
    }

    public function test_replies_to_replies_are_attached_to_the_top_comment(): void
    {
        Notification::fake();
        $post = BlogPost::factory()->create();
        $top = BlogComment::factory()->for($post, 'post')->create();
        $reply = BlogComment::factory()->for($post, 'post')->create(['parent_id' => $top->id]);

        $this->post(route('blog.comments.store', $post), [
            'name' => 'Karim',
            'body' => 'Me too!',
            'parent_id' => $reply->id,
        ])->assertInertiaFlash('success', 'Your reply was posted.');

        $this->assertDatabaseHas('blog_comments', ['name' => 'Karim', 'parent_id' => $top->id]);
    }

    public function test_comment_is_validated_and_bots_filling_the_honeypot_are_rejected(): void
    {
        $post = BlogPost::factory()->create();
        $otherPostComment = BlogComment::factory()->create();

        $this->post(route('blog.comments.store', $post), ['name' => '', 'body' => 'x'])
            ->assertSessionHasErrors(['name', 'body']);

        $this->post(route('blog.comments.store', $post), ['name' => 'Bot', 'body' => 'Buy now', 'website' => 'https://spam.test'])
            ->assertSessionHasErrors('website');

        $this->post(route('blog.comments.store', $post), ['name' => 'Ana', 'body' => 'Hello there', 'parent_id' => $otherPostComment->id])
            ->assertSessionHasErrors('parent_id');

        $this->assertDatabaseCount('blog_comments', 1);
    }

    public function test_comments_cannot_be_posted_when_turned_off_or_on_unpublished_posts(): void
    {
        $closed = BlogPost::factory()->create(['allow_comments' => false]);
        $draft = BlogPost::factory()->draft()->create();
        $payload = ['name' => 'Ana', 'body' => 'Hello there'];

        $this->post(route('blog.comments.store', $closed), $payload)->assertForbidden();
        $this->post(route('blog.comments.store', $draft), $payload)->assertForbidden();

        $this->assertDatabaseCount('blog_comments', 0);
    }

    public function test_guest_can_like_and_unlike_a_post_with_a_visitor_cookie(): void
    {
        $post = BlogPost::factory()->create();

        $response = $this->postJson(route('blog.like', $post))
            ->assertOk()
            ->assertJson(['liked' => true, 'likes_count' => 1])
            ->assertCookie(BlogPostLike::GUEST_COOKIE);

        $token = $response->getCookie(BlogPostLike::GUEST_COOKIE)->getValue();

        $this->withCredentials()
            ->withCookie(BlogPostLike::GUEST_COOKIE, $token)
            ->postJson(route('blog.like', $post))
            ->assertOk()
            ->assertJson(['liked' => false, 'likes_count' => 0]);

        $this->assertDatabaseCount('blog_post_likes', 0);
    }

    public function test_signed_in_user_likes_are_tied_to_their_account(): void
    {
        $user = User::factory()->create();
        $post = BlogPost::factory()->create();
        BlogPostLike::query()->create(['blog_post_id' => $post->id, 'liker_key' => 'guest:someone-else-token-1234']);

        $this->actingAs($user)
            ->postJson(route('blog.like', $post))
            ->assertJson(['liked' => true, 'likes_count' => 2]);

        $this->assertDatabaseHas('blog_post_likes', ['blog_post_id' => $post->id, 'liker_key' => "user:{$user->id}"]);
    }

    public function test_unpublished_posts_cannot_be_liked(): void
    {
        $this->postJson(route('blog.like', BlogPost::factory()->draft()->create()))->assertNotFound();
    }
}
