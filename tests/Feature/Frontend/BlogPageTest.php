<?php

namespace Tests\Feature\Frontend;

use App\Models\BlogCategory;
use App\Models\BlogComment;
use App\Models\BlogPost;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BlogPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_blog_lists_only_published_posts_newest_first(): void
    {
        $older = BlogPost::factory()->create(['published_at' => now()->subDays(5)]);
        $newer = BlogPost::factory()->create(['published_at' => now()->subDay()]);
        BlogPost::factory()->draft()->create();
        BlogPost::factory()->scheduled()->create();

        $this->get(route('blog.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Frontend/Blog')
                ->where('posts.total', 2)
                ->where('posts.data.0.id', $newer->id)
                ->where('posts.data.1.id', $older->id)
                ->where('featured', null)
            );
    }

    public function test_featured_post_is_shown_on_its_own_and_left_out_of_the_grid(): void
    {
        $featured = BlogPost::factory()->create(['is_featured' => true]);
        $other = BlogPost::factory()->create();

        $this->get(route('blog.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('featured.id', $featured->id)
                ->where('posts.total', 1)
                ->where('posts.data.0.id', $other->id)
            );

        $this->get(route('blog.index', ['search' => $featured->title]))
            ->assertInertia(fn (Assert $page) => $page
                ->where('featured', null)
                ->where('posts.data.0.id', $featured->id)
            );
    }

    public function test_blog_can_be_filtered_by_search_category_and_tag(): void
    {
        $tips = BlogCategory::factory()->create(['name' => 'Travel Tips', 'slug' => 'travel-tips']);
        $packing = BlogPost::factory()->for($tips, 'category')->create(['title' => 'Packing for the beach', 'tags' => ['beach', 'packing']]);
        $hills = BlogPost::factory()->create(['title' => 'Walking in the hills', 'tags' => ['hills']]);

        $this->get(route('blog.index', ['search' => 'packing']))
            ->assertInertia(fn (Assert $page) => $page->where('posts.total', 1)->where('posts.data.0.id', $packing->id));

        $this->get(route('blog.index', ['category' => 'travel-tips']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('posts.total', 1)
                ->where('posts.data.0.id', $packing->id)
                ->where('categories.0.slug', 'travel-tips')
                ->where('categories.0.count', 1)
            );

        $this->get(route('blog.index', ['tag' => 'hills']))
            ->assertInertia(fn (Assert $page) => $page->where('posts.total', 1)->where('posts.data.0.id', $hills->id));
    }

    public function test_unknown_category_redirects_back_to_the_blog(): void
    {
        $this->get(route('blog.index', ['category' => 'nope']))->assertRedirect(route('blog.index'));
    }

    public function test_post_page_shows_the_article_with_rendered_markdown_and_visible_comments(): void
    {
        $post = BlogPost::factory()->create([
            'body' => "## Getting there\n\nTake the **night bus**.\n\n<script>alert(1)</script>",
            'tags' => ['bus'],
        ]);
        $comment = BlogComment::factory()->for($post, 'post')->create();
        BlogComment::factory()->for($post, 'post')->create(['parent_id' => $comment->id, 'is_admin_reply' => true]);
        BlogComment::factory()->for($post, 'post')->hidden()->create();

        $this->get(route('blog.show', $post))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Frontend/BlogPost')
                ->where('post.id', $post->id)
                ->where('post.body_html', fn (string $html) => str_contains($html, '<h2>Getting there</h2>')
                    && str_contains($html, '<strong>night bus</strong>')
                    && ! str_contains($html, '<script>'))
                ->where('post.tags', ['bus'])
                ->where('post.liked', false)
                ->has('comments', 1)
                ->has('comments.0.replies', 1)
                ->where('comments.0.replies.0.is_admin_reply', true)
                ->where('commentsCount', 2)
                ->where('editUrl', null)
            );
    }

    public function test_drafts_and_scheduled_posts_are_hidden_from_visitors_but_admins_can_preview(): void
    {
        $draft = BlogPost::factory()->draft()->create();
        $scheduled = BlogPost::factory()->scheduled()->create();

        $this->get(route('blog.show', $draft))->assertNotFound();
        $this->get(route('blog.show', $scheduled))->assertNotFound();

        $this->actingAs(User::factory()->admin()->create())
            ->get(route('blog.show', $draft))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('post.status', 'draft')
                ->where('editUrl', route('admin.posts.edit', $draft, absolute: false))
            );
    }

    public function test_views_are_counted_once_per_visitor_session_and_never_for_admins(): void
    {
        $post = BlogPost::factory()->create(['views' => 0]);

        $this->get(route('blog.show', $post));
        $this->get(route('blog.show', $post));

        $this->assertSame(1, $post->fresh()->views);

        $this->actingAs(User::factory()->admin()->create())->get(route('blog.show', $post));

        $this->assertSame(1, $post->fresh()->views);
    }

    public function test_post_page_links_to_related_and_neighbouring_posts(): void
    {
        $category = BlogCategory::factory()->create();
        $first = BlogPost::factory()->for($category, 'category')->create(['published_at' => now()->subDays(3)]);
        $middle = BlogPost::factory()->for($category, 'category')->create(['published_at' => now()->subDays(2)]);
        $last = BlogPost::factory()->create(['published_at' => now()->subDay()]);

        $this->get(route('blog.show', $middle))
            ->assertInertia(fn (Assert $page) => $page
                ->where('previous.slug', $first->slug)
                ->where('next.slug', $last->slug)
                ->has('related', 2)
                ->where('related.0.id', $first->id)
            );
    }
}
