<?php

namespace App\Http\Resources;

use App\Models\BlogPost;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * A blog post as shown on cards: no body text.
 *
 * @mixin BlogPost
 */
class BlogPostResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'excerpt' => $this->excerpt,
            'image' => $this->imageUrl(),
            'published_at' => $this->published_at?->toDateString(),
            'published_at_formatted' => $this->published_at?->format('M j, Y'),
            'reading_minutes' => $this->readingMinutes(),
            'views' => $this->views,
            'category' => $this->whenLoaded('category', fn () => $this->category
                ? ['name' => $this->category->name, 'slug' => $this->category->slug]
                : null),
            'author' => $this->whenLoaded('author', fn () => $this->author?->name),
            'comments_count' => $this->whenCounted('comments'),
            'likes_count' => $this->whenCounted('likes'),
        ];
    }
}
