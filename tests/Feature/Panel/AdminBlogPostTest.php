<?php

namespace Tests\Feature\Panel;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminBlogPostTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->admin()->create();
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        return [
            'title' => 'Ten Things to Pack for the Beach',
            'slug' => '',
            'excerpt' => 'Our short packing list.',
            'body' => "## Sunscreen\n\nAlways bring it.",
            'blog_category_id' => null,
            'tags' => ['Beach ', 'packing', 'beach'],
            'is_featured' => '1',
            'allow_comments' => '1',
            'status' => 'published',
            'publish_at' => '',
            ...$overrides,
        ];
    }

    public function test_only_admins_can_manage_posts(): void
    {
        $this->get(route('admin.posts.index'))->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create())
            ->post(route('admin.posts.store'), $this->payload())
            ->assertRedirect(route('user.dashboard'));

        $this->assertDatabaseCount('blog_posts', 0);
    }

    public function test_list_can_be_filtered_by_status_and_search(): void
    {
        BlogPost::factory()->create(['title' => 'Live beach story']);
        $draft = BlogPost::factory()->draft()->create(['title' => 'Unfinished hill story']);
        BlogPost::factory()->scheduled()->create();

        $this->actingAs($this->admin)
            ->get(route('admin.posts.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/BlogPosts')
                ->where('posts.total', 3)
                ->where('posts.data.0.id', $draft->id)
                ->where('counts', ['all' => 3, 'published' => 1, 'scheduled' => 1, 'draft' => 1])
            );

        $this->actingAs($this->admin)
            ->get(route('admin.posts.index', ['status' => 'draft']))
            ->assertInertia(fn (Assert $page) => $page->where('posts.total', 1)->where('posts.data.0.status', 'draft'));

        $this->actingAs($this->admin)
            ->get(route('admin.posts.index', ['search' => 'beach']))
            ->assertInertia(fn (Assert $page) => $page->where('posts.total', 1)->where('posts.data.0.title', 'Live beach story'));
    }

    public function test_admin_can_publish_a_post_with_a_cover_photo(): void
    {
        Storage::fake('public');
        $category = BlogCategory::factory()->create();

        $this->actingAs($this->admin)
            ->post(route('admin.posts.store'), $this->payload([
                'blog_category_id' => $category->id,
                'image' => UploadedFile::fake()->image('beach.jpg', 1200, 700),
            ]))
            ->assertSessionHasNoErrors()
            ->assertInertiaFlash('success', 'Post added and published.');

        $post = BlogPost::query()->sole();

        $this->assertSame('ten-things-to-pack-for-the-beach', $post->slug);
        $this->assertSame(['beach', 'packing'], $post->tags);
        $this->assertTrue($post->is_featured);
        $this->assertTrue($post->isPublished());
        $this->assertSame($this->admin->id, $post->user_id);
        $this->assertSame($category->id, $post->blog_category_id);
        Storage::disk('public')->assertExists($post->image);
    }

    public function test_admin_can_save_a_draft_and_schedule_a_post(): void
    {
        $this->actingAs($this->admin)
            ->post(route('admin.posts.store'), $this->payload(['status' => 'draft']))
            ->assertInertiaFlash('success', 'Post added as a draft. Only admins can see it.');

        $this->assertNull(BlogPost::query()->sole()->published_at);

        $goLive = now()->addDays(3)->startOfMinute();

        $this->actingAs($this->admin)
            ->post(route('admin.posts.store'), $this->payload([
                'title' => 'Coming soon',
                'status' => 'scheduled',
                'publish_at' => $goLive->format('Y-m-d\TH:i'),
            ]))
            ->assertSessionHasNoErrors();

        $scheduled = BlogPost::query()->where('title', 'Coming soon')->sole();
        $this->assertSame('scheduled', $scheduled->status());
        $this->assertTrue($scheduled->published_at->equalTo($goLive));
    }

    public function test_post_is_validated(): void
    {
        BlogPost::factory()->create(['slug' => 'taken']);

        $this->actingAs($this->admin)
            ->post(route('admin.posts.store'), $this->payload([
                'title' => '',
                'slug' => 'Taken',
                'body' => '',
                'status' => 'scheduled',
                'publish_at' => now()->subDay()->format('Y-m-d\TH:i'),
                'tags' => array_map(fn (int $i) => "tag {$i}", range(1, 11)),
            ]))
            ->assertSessionHasErrors(['title', 'slug', 'body', 'publish_at', 'tags']);

        $this->assertDatabaseCount('blog_posts', 1);
    }

    public function test_updating_keeps_the_original_publish_date_and_can_remove_the_photo(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('blog/old.jpg', 'image');
        $publishedAt = now()->subMonth()->startOfSecond();
        $post = BlogPost::factory()->create(['published_at' => $publishedAt, 'image' => 'blog/old.jpg']);

        $this->actingAs($this->admin)
            ->put(route('admin.posts.update', $post), $this->payload([
                'title' => 'A new title',
                'slug' => $post->slug,
                'remove_image' => '1',
            ]))
            ->assertRedirect(route('admin.posts.edit', $post))
            ->assertInertiaFlash('success', 'Post saved and published.');

        $post->refresh();
        $this->assertSame('A new title', $post->title);
        $this->assertTrue($post->published_at->equalTo($publishedAt));
        $this->assertNull($post->image);
        Storage::disk('public')->assertMissing('blog/old.jpg');
    }

    public function test_edit_page_has_the_post_and_form_options(): void
    {
        $category = BlogCategory::factory()->create();
        $post = BlogPost::factory()->scheduled()->for($category, 'category')->create(['tags' => ['beach']]);

        $this->actingAs($this->admin)
            ->get(route('admin.posts.edit', $post))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/BlogPostForm')
                ->where('post.id', $post->id)
                ->where('post.status', 'scheduled')
                ->where('post.publish_at', $post->published_at->format('Y-m-d\TH:i'))
                ->where('post.tags', ['beach'])
                ->where('categories.0.value', $category->id)
                ->where('maxTags', 10)
            );
    }

    public function test_admin_can_delete_a_post_and_its_photo(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('blog/cover.jpg', 'image');
        $post = BlogPost::factory()->create(['image' => 'blog/cover.jpg']);

        $this->actingAs($this->admin)
            ->delete(route('admin.posts.destroy', $post))
            ->assertRedirect(route('admin.posts.index'));

        $this->assertModelMissing($post);
        Storage::disk('public')->assertMissing('blog/cover.jpg');
    }

    public function test_preview_renders_markdown_safely(): void
    {
        $this->actingAs($this->admin)
            ->postJson(route('admin.posts.preview'), ['body' => '**Hi** <script>alert(1)</script> [x](javascript:alert(1))'])
            ->assertOk()
            ->assertJsonPath('html', fn (string $html) => str_contains($html, '<strong>Hi</strong>')
                && ! str_contains($html, '<script>')
                && ! str_contains($html, 'javascript:'));
    }

    public function test_admin_can_upload_images_for_the_article_body(): void
    {
        Storage::fake('public');

        $response = $this->actingAs($this->admin)
            ->postJson(route('admin.posts.images.store'), ['image' => UploadedFile::fake()->image('view.png')])
            ->assertCreated();

        $this->assertStringContainsString('/storage/blog/content/', $response->json('url'));
        $this->assertCount(1, Storage::disk('public')->files('blog/content'));

        $this->actingAs($this->admin)
            ->postJson(route('admin.posts.images.store'), ['image' => UploadedFile::fake()->create('notes.pdf', 10, 'application/pdf')])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('image');
    }

    public function test_admin_can_manage_blog_categories(): void
    {
        $this->actingAs($this->admin)
            ->post(route('admin.blog-categories.store'), ['name' => '  Travel   Tips '])
            ->assertSessionHasNoErrors();

        $category = BlogCategory::query()->sole();
        $this->assertSame('Travel Tips', $category->name);
        $this->assertSame('travel-tips', $category->slug);

        $this->actingAs($this->admin)
            ->post(route('admin.blog-categories.store'), ['name' => 'Travel Tips'])
            ->assertSessionHasErrors('name');

        $this->actingAs($this->admin)
            ->put(route('admin.blog-categories.update', $category), ['name' => 'Packing Tips'])
            ->assertSessionHasNoErrors();
        $this->assertSame('packing-tips', $category->fresh()->slug);

        $post = BlogPost::factory()->for($category, 'category')->create();

        $this->actingAs($this->admin)
            ->get(route('admin.blog-categories.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/BlogCategories')
                ->where('categories.0.posts_count', 1)
            );

        $this->actingAs($this->admin)->delete(route('admin.blog-categories.destroy', $category));

        $this->assertModelMissing($category);
        $this->assertNull($post->fresh()->blog_category_id);
    }
}
