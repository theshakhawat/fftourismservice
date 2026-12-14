<?php

namespace App\Models;

use Database\Factories\ServiceFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/**
 * A service card in the "Our Services" section of the home page.
 */
#[Fillable(['title', 'slug', 'icon', 'description', 'link', 'is_published', 'sort_order'])]
class Service extends Model
{
    /** @use HasFactory<ServiceFactory> */
    use HasFactory;

    /**
     * Icons an admin can pick; the frontend has a matching icon for each key.
     *
     * @var array<int, string>
     */
    public const array ICONS = [
        'plane', 'hotel', 'car', 'visa', 'group', 'corporate', 'passport', 'ticket', 'bus', 'ship',
        'train', 'map', 'camera', 'umbrella', 'mountain', 'heart', 'shield', 'headset', 'wallet', 'utensils',
    ];

    /**
     * Keep the slug unique and in step with the title.
     */
    protected static function booted(): void
    {
        static::saving(function (Service $service): void {
            if (blank($service->slug) || ($service->exists && $service->isDirty('title') && ! $service->isDirty('slug'))) {
                $service->slug = static::uniqueSlugFor($service->title, $service->id);
            }
        });
    }

    /**
     * URL-friendly, unique slug for a title.
     */
    public static function uniqueSlugFor(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title) ?: 'service';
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

    #[Scope]
    protected function published(Builder $query): void
    {
        $query->where('is_published', true);
    }

    #[Scope]
    protected function ordered(Builder $query): void
    {
        $query->orderBy('sort_order')->orderBy('id');
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_published' => 'boolean',
        ];
    }
}
