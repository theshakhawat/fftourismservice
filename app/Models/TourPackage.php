<?php

namespace App\Models;

use Database\Factories\TourPackageFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

#[Fillable([
    'destination_id', 'tour_type_id', 'title', 'slug', 'duration_days', 'duration_nights',
    'price', 'child_price', 'max_children', 'max_infants', 'image', 'overview', 'highlights', 'itinerary', 'inclusions', 'included', 'excluded',
    'group_size', 'languages', 'map_embed_url', 'is_featured', 'sort_order',
])]
class TourPackage extends Model
{
    /** @use HasFactory<TourPackageFactory> */
    use HasFactory;

    /**
     * Things a package can include, shown as icons on the package cards.
     *
     * @var array<int, string>
     */
    public const array INCLUSION_KEYS = ['hotel', 'transport', 'meals'];

    /**
     * Keep the slug in step with the title, and remove the image file with the record.
     */
    protected static function booted(): void
    {
        static::saving(function (TourPackage $package): void {
            if (blank($package->slug) || $package->isDirty('title')) {
                $package->slug = static::uniqueSlugFor($package->title, $package->id);
            }
        });

        static::deleted(function (TourPackage $package): void {
            if ($package->image) {
                Storage::disk('public')->delete($package->image);
            }
        });
    }

    /**
     * URL-friendly, unique slug for a title: "Cox's Bazar Tour" becomes "coxs-bazar-tour", then "coxs-bazar-tour-2", ...
     */
    public static function uniqueSlugFor(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title) ?: 'tour-package';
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
     * @return BelongsTo<Destination, $this>
     */
    public function destination(): BelongsTo
    {
        return $this->belongsTo(Destination::class);
    }

    /**
     * @return BelongsTo<TourType, $this>
     */
    public function tourType(): BelongsTo
    {
        return $this->belongsTo(TourType::class);
    }

    /**
     * @return HasMany<Booking, $this>
     */
    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    /**
     * Public URL of the cover image, if there is one.
     */
    public function imageUrl(): ?string
    {
        return $this->image ? Storage::disk('public')->url($this->image) : null;
    }

    /**
     * Estimated cost for a group: adults and children pay their own price, infants travel free.
     */
    public function priceFor(int $adults, int $children): int
    {
        return $this->price * $adults + $this->child_price * $children;
    }

    /**
     * Human readable duration, e.g. "3 Days 2 Nights".
     *
     * @return Attribute<string, never>
     */
    protected function durationLabel(): Attribute
    {
        return Attribute::get(fn (): string => sprintf(
            '%d %s %d %s',
            $this->duration_days,
            Str::plural('Day', $this->duration_days),
            $this->duration_nights,
            Str::plural('Night', $this->duration_nights),
        ));
    }

    #[Scope]
    protected function featured(Builder $query): void
    {
        $query->where('is_featured', true);
    }

    #[Scope]
    protected function ordered(Builder $query): void
    {
        $query->orderBy('sort_order')->orderBy('id');
    }

    /**
     * Filter by the hero search bar fields.
     *
     * @param  array{destination?: string|null, tour_type?: string|null}  $filters
     */
    #[Scope]
    protected function search(Builder $query, array $filters): void
    {
        $query
            ->when($filters['destination'] ?? null, function (Builder $query, string $term) {
                $query->where(function (Builder $query) use ($term) {
                    $query->where('title', 'like', "%{$term}%")
                        ->orWhereHas('destination', fn (Builder $query) => $query->where('name', 'like', "%{$term}%"));
                });
            })
            ->when($filters['tour_type'] ?? null, fn (Builder $query, string $type) => $query->whereRelation('tourType', 'slug', $type));
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'highlights' => 'array',
            'itinerary' => 'array',
            'inclusions' => 'array',
            'included' => 'array',
            'excluded' => 'array',
            'is_featured' => 'boolean',
            'duration_days' => 'integer',
            'duration_nights' => 'integer',
            'price' => 'integer',
            'child_price' => 'integer',
            'max_children' => 'integer',
            'max_infants' => 'integer',
        ];
    }
}
