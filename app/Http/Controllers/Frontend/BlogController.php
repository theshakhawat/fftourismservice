<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Http\Requests\Frontend\BlogFilterRequest;
use App\Http\Resources\BlogPostResource;
use App\Models\BlogCategory;
use App\Models\BlogComment;
use App\Models\BlogPost;
use App\Models\BlogPostLike;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class BlogController extends Controller
{
    /**
     * Number of posts on each page of the blog.
     */
    private const int PER_PAGE = 9;

    /**
     * The blog: a featured post, then every published post a page at a time, with search, categories and tags.
     */
    public function index(BlogFilterRequest $request): Response
    {
        $filters = $request->filters();
        $showFeatured = $filters === [] && $request->integer('page', 1) <= 1;

        $featured = $showFeatured
            ? $this->cardQuery()->where('is_featured', true)->latest('published_at')->first()
            : null;

        $posts = $this->cardQuery()
            ->search($filters)
            ->when($featured, fn (Builder $query) => $query->whereKeyNot($featured->id))
            ->latest('published_at')
            ->latest('id')
            ->paginate(self::PER_PAGE)
            ->withQueryString()
            ->through(fn (BlogPost $post) => BlogPostResource::make($post)->resolve());

        return Inertia::render('Frontend/Blog', [
            'posts' => $posts,
            'featured' => $featured ? BlogPostResource::make($featured)->resolve() : null,
            'categories' => $this->categories(),
            'tags' => $this->popularTags(),
            'filters' => [
                'search' => $filters['search'] ?? '',
                'category' => $filters['category'] ?? '',
                'tag' => $filters['tag'] ?? '',
            ],
        ]);
    }

    /**
     * One post with its comments, likes and related posts. Admins can also preview drafts.
     */
    public function show(Request $request, BlogPost $post): Response
    {
        $isAdmin = (bool) $request->user()?->isAdmin();

        abort_unless($post->isPublished() || $isAdmin, 404);

        $this->countView($request, $post);

        $post->load(['category', 'author'])->loadCount('likes');
        $likerKey = BlogPostLike::keyFor($request);

        $comments = $post->comments()
            ->visible()
            ->whereNull('parent_id')
            ->with(['replies' => fn ($query) => $query->visible()->oldest()])
            ->oldest()
            ->get();

        return Inertia::render('Frontend/BlogPost', [
            'post' => [
                'id' => $post->id,
                'title' => $post->title,
                'slug' => $post->slug,
                'excerpt' => $post->excerpt,
                'image' => $post->imageUrl(),
                'body_html' => $post->bodyHtml(),
                'category' => $post->category ? ['name' => $post->category->name, 'slug' => $post->category->slug] : null,
                'tags' => $post->tags ?? [],
                'author' => $post->author
                    ? ['name' => $post->author->name, 'avatar' => $post->author->avatarUrl()]
                    : ['name' => config('site.name'), 'avatar' => null],
                'published_at' => $post->published_at?->toDateString(),
                'published_at_formatted' => $post->published_at?->format('F j, Y'),
                'reading_minutes' => $post->readingMinutes(),
                'views' => $post->views,
                'likes_count' => $post->likes_count,
                'liked' => $likerKey !== null && $post->likes()->where('liker_key', $likerKey)->exists(),
                'allow_comments' => $post->allow_comments,
                'status' => $post->status(),
                'url' => route('blog.show', $post),
            ],
            'comments' => $comments->map(fn (BlogComment $comment) => [
                ...$this->commentData($comment),
                'replies' => $comment->replies->map(fn (BlogComment $reply) => $this->commentData($reply))->all(),
            ])->all(),
            'commentsCount' => $comments->sum(fn (BlogComment $comment) => 1 + $comment->replies->count()),
            'related' => BlogPostResource::collection($this->relatedPosts($post))->resolve(),
            'previous' => $this->neighbour($post, '<'),
            'next' => $this->neighbour($post, '>'),
            'editUrl' => $isAdmin ? route('admin.posts.edit', $post, absolute: false) : null,
            'categories' => $this->categories(),
            'recentPosts' => $this->recentPosts($post),
            'popularTags' => $this->popularTags(),
        ]);
    }

    /**
     * Published posts with what the cards need.
     *
     * @return Builder<BlogPost>
     */
    private function cardQuery(): Builder
    {
        return BlogPost::query()
            ->published()
            ->with(['category', 'author'])
            ->withCount(['comments' => fn (Builder $query) => $query->visible(), 'likes']);
    }

    /**
     * Count a view once per visitor session, and never for admins.
     */
    private function countView(Request $request, BlogPost $post): void
    {
        $sessionKey = "blog.viewed.{$post->id}";

        if (! $post->isPublished() || $request->user()?->isAdmin() || $request->session()->has($sessionKey)) {
            return;
        }

        $request->session()->put($sessionKey, true);
        $post->increment('views');
    }

    /**
     * @return array{id: int, name: string, body: string, date: string, date_iso: string, is_admin_reply: bool}
     */
    private function commentData(BlogComment $comment): array
    {
        return [
            'id' => $comment->id,
            'name' => $comment->name,
            'body' => $comment->body,
            'date' => $comment->created_at->diffForHumans(),
            'date_iso' => $comment->created_at->toIso8601String(),
            'is_admin_reply' => $comment->is_admin_reply,
        ];
    }

    /**
     * Up to three published posts from the same category, topped up with the latest posts.
     *
     * @return Collection<int, BlogPost>
     */
    private function relatedPosts(BlogPost $post): Collection
    {
        $sameCategory = $post->blog_category_id
            ? $this->cardQuery()->where('blog_category_id', $post->blog_category_id)->whereKeyNot($post->id)->latest('published_at')->take(3)->get()
            : collect();

        if ($sameCategory->count() >= 3) {
            return $sameCategory;
        }

        $others = $this->cardQuery()
            ->whereKeyNot([$post->id, ...$sameCategory->pluck('id')])
            ->latest('published_at')
            ->take(3 - $sameCategory->count())
            ->get();

        return $sameCategory->concat($others)->values();
    }

    /**
     * The latest published posts other than this one, for the sidebar.
     *
     * @return array<int, array{title: string, slug: string, image: string|null, date: string|null}>
     */
    private function recentPosts(BlogPost $post): array
    {
        return BlogPost::query()
            ->published()
            ->whereKeyNot($post->id)
            ->latest('published_at')
            ->take(4)
            ->get()
            ->map(fn (BlogPost $recent) => [
                'title' => $recent->title,
                'slug' => $recent->slug,
                'image' => $recent->imageUrl(),
                'date' => $recent->published_at?->format('M j, Y'),
            ])
            ->all();
    }

    /**
     * The published post just before ("<") or after (">") this one.
     *
     * @return array{title: string, slug: string}|null
     */
    private function neighbour(BlogPost $post, string $direction): ?array
    {
        if ($post->published_at === null) {
            return null;
        }

        $neighbour = BlogPost::query()
            ->published()
            ->where('published_at', $direction, $post->published_at)
            ->orderBy('published_at', $direction === '<' ? 'desc' : 'asc')
            ->first(['title', 'slug']);

        return $neighbour ? ['title' => $neighbour->title, 'slug' => $neighbour->slug] : null;
    }

    /**
     * Categories that have published posts, with their counts.
     *
     * @return array<int, array{name: string, slug: string, count: int}>
     */
    private function categories(): array
    {
        return BlogCategory::query()
            ->withCount(['posts' => fn (Builder $query) => $query->published()])
            ->ordered()
            ->get()
            ->filter(fn (BlogCategory $category) => $category->posts_count > 0)
            ->map(fn (BlogCategory $category) => [
                'name' => $category->name,
                'slug' => $category->slug,
                'count' => $category->posts_count,
            ])
            ->values()
            ->all();
    }

    /**
     * The most used tags on published posts.
     *
     * @return array<int, string>
     */
    private function popularTags(): array
    {
        return BlogPost::query()
            ->published()
            ->pluck('tags')
            ->flatten()
            ->filter()
            ->countBy()
            ->sortDesc()
            ->take(15)
            ->keys()
            ->all();
    }
}
