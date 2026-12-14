<?php

namespace App\Models;

use Database\Factories\BlogPostFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

#[Fillable([
    'blog_category_id', 'user_id', 'title', 'slug', 'excerpt', 'body', 'image', 'tags',
    'is_featured', 'allow_comments', 'views', 'published_at',
])]
class BlogPost extends Model
{
    /** @use HasFactory<BlogPostFactory> */
    use HasFactory;

    /**
     * Average reading speed used for the "5 min read" label.
     */
    private const int WORDS_PER_MINUTE = 200;

    /**
     * Keep the slug unique, and remove the cover photo with the post.
     */
    protected static function booted(): void
    {
        static::saving(function (BlogPost $post): void {
            if (blank($post->slug)) {
                $post->slug = static::uniqueSlugFor($post->title, $post->id);
            }
        });

        static::deleted(function (BlogPost $post): void {
            if ($post->image) {
                Storage::disk('public')->delete($post->image);
            }
        });
    }

    /**
     * URL-friendly, unique slug for a title: "Top 10 Beaches" becomes "top-10-beaches", then "top-10-beaches-2", ...
     */
    public static function uniqueSlugFor(string $title, ?int $ignoreId = null): string
    {
        $base = Str::limit(Str::slug($title), 180, '') ?: 'post';
        $slug = $base;
        $suffix = 2;

        while (static::query()
            ->where('slug', $slug)
            ->when($ignoreId, fn (Builder $query) => $query->whereKeyNot($ignoreId))
            ->exists()) {
            $slug = "{$base}-{$suffix}";
            $suffix++;
        }

        return $slug;
    }

    /**
     * @return BelongsTo<BlogCategory, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(BlogCategory::class, 'blog_category_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * @return HasMany<BlogComment, $this>
     */
    public function comments(): HasMany
    {
        return $this->hasMany(BlogComment::class);
    }

    /**
     * @return HasMany<BlogPostLike, $this>
     */
    public function likes(): HasMany
    {
        return $this->hasMany(BlogPostLike::class);
    }

    /**
     * "published" once its date has passed, "scheduled" for a future date, otherwise "draft".
     */
    public function status(): string
    {
        return match (true) {
            $this->published_at === null => 'draft',
            $this->published_at->isFuture() => 'scheduled',
            default => 'published',
        };
    }

    /**
     * Whether visitors can open the post.
     */
    public function isPublished(): bool
    {
        return $this->status() === 'published';
    }

    /**
     * Minutes it takes to read the post, at least one.
     */
    public function readingMinutes(): int
    {
        return max(1, (int) ceil(str_word_count(strip_tags((string) $this->body)) / self::WORDS_PER_MINUTE));
    }

    /**
     * The post body written in Markdown, as safe HTML: raw HTML is removed and unsafe links are dropped.
     */
    public function bodyHtml(): string
    {
        return static::renderMarkdown((string) $this->body);
    }

    /**
     * Markdown to safe HTML, shared by the website and the editor's preview.
     */
    public static function renderMarkdown(string $markdown): string
    {
        return (string) Str::markdown($markdown, [
            'html_input' => 'strip',
            'allow_unsafe_links' => false,
            'max_nesting_level' => 20,
        ]);
    }

    /**
     * Public URL of the cover photo, if there is one.
     */
    public function imageUrl(): ?string
    {
        return $this->image ? Storage::disk('public')->url($this->image) : null;
    }

    #[Scope]
    protected function published(Builder $query): void
    {
        $query->whereNotNull('published_at')->where('published_at', '<=', now());
    }

    /**
     * Filter by the blog page's search box, category and tag.
     *
     * @param  array{search?: string|null, category?: string|null, tag?: string|null}  $filters
     */
    #[Scope]
    protected function search(Builder $query, array $filters): void
    {
        $query
            ->when($filters['search'] ?? null, function (Builder $query, string $term) {
                $query->where(function (Builder $query) use ($term) {
                    $query->where('title', 'like', "%{$term}%")
                        ->orWhere('excerpt', 'like', "%{$term}%")
                        ->orWhere('body', 'like', "%{$term}%");
                });
            })
            ->when($filters['category'] ?? null, fn (Builder $query, string $slug) => $query->whereRelation('category', 'slug', $slug))
            ->when($filters['tag'] ?? null, fn (Builder $query, string $tag) => $query->whereJsonContains('tags', $tag));
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'published_at' => 'datetime',
            'tags' => 'array',
            'is_featured' => 'boolean',
            'allow_comments' => 'boolean',
            'views' => 'integer',
        ];
    }
}
