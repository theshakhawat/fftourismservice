<?php

namespace Tests\Feature\Panel;

use App\Models\BlogComment;
use App\Models\BlogPost;
use App\Models\User;
use App\Notifications\BlogCommentPosted;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminBlogCommentTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->admin()->create();
    }

    public function test_only_admins_can_moderate_comments(): void
    {
        $comment = BlogComment::factory()->create();

        $this->get(route('admin.comments.index'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create())
            ->delete(route('admin.comments.destroy', $comment))
            ->assertRedirect(route('user.dashboard'));

        $this->assertModelExists($comment);
    }

    public function test_list_can_be_filtered_and_opening_it_marks_comment_notifications_read(): void
    {
        $post = BlogPost::factory()->create(['title' => 'Beach guide']);
        $shown = BlogComment::factory()->for($post, 'post')->create(['body' => 'Lovely beaches']);
        BlogComment::factory()->for($post, 'post')->hidden()->create(['body' => 'Spam link']);
        $this->admin->notify(new BlogCommentPosted($shown));

        $this->actingAs($this->admin)
            ->get(route('admin.comments.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/BlogComments')
                ->where('comments.total', 2)
                ->where('counts', ['all' => 2, 'visible' => 1, 'hidden' => 1])
                ->where('comments.data.1.post.title', 'Beach guide')
            );

        $this->assertSame(0, $this->admin->fresh()->unreadNotifications()->count());

        $this->actingAs($this->admin)
            ->get(route('admin.comments.index', ['show' => 'hidden']))
            ->assertInertia(fn (Assert $page) => $page->where('comments.total', 1)->where('comments.data.0.body', 'Spam link'));

        $this->actingAs($this->admin)
            ->get(route('admin.comments.index', ['search' => 'lovely']))
            ->assertInertia(fn (Assert $page) => $page->where('comments.total', 1)->where('comments.data.0.id', $shown->id));
    }

    public function test_admin_can_hide_and_show_a_comment(): void
    {
        $comment = BlogComment::factory()->create();

        $this->actingAs($this->admin)
            ->patch(route('admin.comments.update', $comment), ['is_visible' => false])
            ->assertInertiaFlash('success', 'Comment hidden from the website.');

        $this->assertFalse($comment->fresh()->is_visible);
    }

    public function test_admin_reply_is_attached_to_the_top_comment_with_a_team_badge(): void
    {
        $top = BlogComment::factory()->create();
        $reply = BlogComment::factory()->for($top->post, 'post')->create(['parent_id' => $top->id]);

        $this->actingAs($this->admin)
            ->post(route('admin.comments.reply', $reply), ['body' => 'Thanks for reading!'])
            ->assertInertiaFlash('success', 'Your reply was posted.');

        $this->assertDatabaseHas('blog_comments', [
            'parent_id' => $top->id,
            'blog_post_id' => $top->blog_post_id,
            'body' => 'Thanks for reading!',
            'is_admin_reply' => true,
            'user_id' => $this->admin->id,
        ]);

        $this->actingAs($this->admin)
            ->post(route('admin.comments.reply', $top), ['body' => ''])
            ->assertSessionHasErrors('body');
    }

    public function test_deleting_a_comment_also_deletes_its_replies(): void
    {
        $top = BlogComment::factory()->create();
        BlogComment::factory()->count(2)->for($top->post, 'post')->create(['parent_id' => $top->id]);

        $this->actingAs($this->admin)
            ->delete(route('admin.comments.destroy', $top))
            ->assertInertiaFlash('success', 'Comment and 2 replies deleted.');

        $this->assertDatabaseCount('blog_comments', 0);
    }
}
