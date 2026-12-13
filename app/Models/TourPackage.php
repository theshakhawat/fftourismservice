<?php

namespace App\Models;

use App\Enums\TourType;
use Database\Factories\TourPackageFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

#[Fillable([
    'destination_id', 'title', 'slug', 'tour_type', 'duration_days', 'duration_nights',
    'price', 'image', 'inclusions', 'is_featured', 'sort_order',
])]
class TourPackage extends Model
{
    /** @use HasFactory<TourPackageFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<Destination, $this>
     */
    public function destination(): BelongsTo
    {
        return $this->belongsTo(Destination::class);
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
            ->when($filters['tour_type'] ?? null, fn (Builder $query, string $type) => $query->where('tour_type', $type));
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tour_type' => TourType::class,
            'inclusions' => 'array',
            'is_featured' => 'boolean',
            'duration_days' => 'integer',
            'duration_nights' => 'integer',
            'price' => 'integer',
        ];
    }
}
