<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreBlogPostRequest;
use App\Models\BlogCategory;
use App\Models\BlogPost;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class BlogPostController extends Controller
{
    /**
     * Status tabs on the list, in order.
     *
     * @var array<int, string>
     */
    private const array STATUSES = ['all', 'published', 'scheduled', 'draft'];

    /**
     * List posts, newest first, by status with an optional title search.
     */
    public function index(Request $request): Response
    {
        $status = in_array($request->query('status'), self::STATUSES, true) ? $request->query('status') : 'all';
        $search = trim((string) $request->query('search', ''));

        $posts = BlogPost::query()
            ->with('category')
            ->withCount(['comments', 'likes'])
            ->when($search !== '', fn (Builder $query) => $query->where('title', 'like', "%{$search}%"))
            ->when($status !== 'all', fn (Builder $query) => $this->whereStatus($query, $status))
            ->orderByRaw('published_at is null desc')
            ->latest('published_at')
            ->latest('id')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (BlogPost $post) => [
                'id' => $post->id,
                'title' => $post->title,
                'slug' => $post->slug,
                'image' => $post->imageUrl(),
                'category' => $post->category?->name,
                'status' => $post->status(),
                'is_featured' => $post->is_featured,
                'date' => $post->published_at?->format('j M Y, g:i A'),
                'views' => $post->views,
                'likes_count' => $post->likes_count,
                'comments_count' => $post->comments_count,
            ]);

        return Inertia::render('Admin/BlogPosts', [
            'posts' => $posts,
            'filters' => ['status' => $status, 'search' => $search],
            'counts' => collect(self::STATUSES)->mapWithKeys(fn (string $tab) => [
                $tab => $tab === 'all'
                    ? BlogPost::query()->count()
                    : $this->whereStatus(BlogPost::query(), $tab)->count(),
            ]),
        ]);
    }

    /**
     * Show the editor for a new post.
     */
    public function create(): Response
    {
        return Inertia::render('Admin/BlogPostForm', [
            'post' => null,
            ...$this->formOptions(),
        ]);
    }

    /**
     * Save a new post written by the signed-in admin.
     */
    public function store(StoreBlogPostRequest $request): RedirectResponse
    {
        $post = new BlogPost($request->postDetails());
        $post->user_id = $request->user()->id;

        if ($request->hasFile('image')) {
            $post->image = $request->file('image')->store('blog', 'public');
        }

        $post->save();

        Inertia::flash('success', $this->savedMessage($post, 'added'));

        return to_route('admin.posts.edit', $post);
    }

    /**
     * Show the editor for an existing post.
     */
    public function edit(BlogPost $post): Response
    {
        return Inertia::render('Admin/BlogPostForm', [
            'post' => [
                'id' => $post->id,
                'title' => $post->title,
                'slug' => $post->slug,
                'excerpt' => $post->excerpt ?? '',
                'body' => $post->body ?? '',
                'image' => $post->imageUrl(),
                'blog_category_id' => $post->blog_category_id,
                'tags' => $post->tags ?? [],
                'is_featured' => $post->is_featured,
                'allow_comments' => $post->allow_comments,
                'status' => $post->status(),
                'publish_at' => $post->status() === 'scheduled' ? $post->published_at->format('Y-m-d\TH:i') : '',
                'published_at' => $post->published_at?->format('j M Y, g:i A'),
                'views' => $post->views,
            ],
            ...$this->formOptions(),
        ]);
    }

    /**
     * Save changes to a post, replacing or removing the cover photo when asked.
     */
    public function update(StoreBlogPostRequest $request, BlogPost $post): RedirectResponse
    {
        $post->fill($request->postDetails($post));
        $oldImage = $post->image;

        if ($request->hasFile('image')) {
            $post->image = $request->file('image')->store('blog', 'public');
        } elseif ($request->boolean('remove_image')) {
            $post->image = null;
        }

        $post->save();

        if ($oldImage && $oldImage !== $post->image) {
            Storage::disk('public')->delete($oldImage);
        }

        Inertia::flash('success', $this->savedMessage($post, 'saved'));

        return to_route('admin.posts.edit', $post);
    }

    /**
     * Delete a post with its comments and likes.
     */
    public function destroy(BlogPost $post): RedirectResponse
    {
        $post->delete();

        Inertia::flash('success', "\"{$post->title}\" was deleted.");

        return to_route('admin.posts.index');
    }

    /**
     * The editor's preview: the text as it will look on the website.
     */
    public function preview(Request $request): JsonResponse
    {
        $body = $request->validate(['body' => ['nullable', 'string', 'max:100000']])['body'] ?? '';

        return response()->json(['html' => BlogPost::renderMarkdown($body)]);
    }

    /**
     * Limit a query to one status tab.
     *
     * @param  Builder<BlogPost>  $query
     * @return Builder<BlogPost>
     */
    private function whereStatus(Builder $query, string $status): Builder
    {
        return match ($status) {
            'published' => $query->published(),
            'scheduled' => $query->where('published_at', '>', now()),
            default => $query->whereNull('published_at'),
        };
    }

    private function savedMessage(BlogPost $post, string $verb): string
    {
        return match ($post->status()) {
            'published' => "Post {$verb} and published.",
            'scheduled' => "Post {$verb}. It goes live on {$post->published_at->format('j M Y \a\t g:i A')}.",
            default => "Post {$verb} as a draft. Only admins can see it.",
        };
    }

    /**
     * Categories for the editor's select.
     *
     * @return array<string, mixed>
     */
    private function formOptions(): array
    {
        return [
            'categories' => BlogCategory::query()
                ->ordered()
                ->get(['id', 'name'])
                ->map(fn (BlogCategory $category) => ['value' => $category->id, 'label' => $category->name])
                ->all(),
            'maxTags' => StoreBlogPostRequest::MAX_TAGS,
        ];
    }
}
