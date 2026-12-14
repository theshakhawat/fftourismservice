<?php

namespace App\Models;

use Database\Factories\TourTypeFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

/**
 * A kind of tour (Beach, Hill, Honeymoon...) that admins manage. Packages belong to one.
 */
#[Fillable(['name', 'slug', 'icon', 'sort_order'])]
class TourType extends Model
{
    /** @use HasFactory<TourTypeFactory> */
    use HasFactory;

    /**
     * Icons an admin can pick; the website draws each with a matching picture.
     *
     * @var array<int, string>
     */
    public const array ICONS = [
        'compass', 'palmtree', 'mountain', 'trees', 'globe', 'waves', 'tent', 'ship',
        'plane', 'landmark', 'camera', 'heart', 'sun', 'snowflake', 'bike', 'building',
    ];

    /**
     * Keep the slug in step with the name; the slug is used in search links like ?tour_type=hill.
     */
    protected static function booted(): void
    {
        static::saving(function (TourType $type): void {
            if (blank($type->slug) || ($type->exists && $type->isDirty('name') && ! $type->isDirty('slug'))) {
                $type->slug = static::uniqueSlugFor($type->name, $type->id);
            }
        });
    }

    /**
     * URL-friendly, unique slug for a name: "Hill Tour" becomes "hill-tour", then "hill-tour-2", ...
     */
    public static function uniqueSlugFor(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name) ?: 'tour-type';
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
     * Choices for the website's tour type filters, in order.
     *
     * @return array<int, array{value: string, label: string, icon: string}>
     */
    public static function options(): array
    {
        return static::query()
            ->ordered()
            ->get()
            ->map(fn (TourType $type): array => ['value' => $type->slug, 'label' => $type->name, 'icon' => $type->icon])
            ->all();
    }

    /**
     * @return HasMany<TourPackage, $this>
     */
    public function tourPackages(): HasMany
    {
        return $this->hasMany(TourPackage::class);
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
            'sort_order' => 'integer',
        ];
    }
}
