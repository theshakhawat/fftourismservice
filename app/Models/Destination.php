<?php

namespace App\Models;

use Database\Factories\DestinationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

#[Fillable(['name', 'slug', 'location', 'image', 'is_featured', 'sort_order'])]
class Destination extends Model
{
    /** @use HasFactory<DestinationFactory> */
    use HasFactory;

    /**
     * Keep the slug in step with the name, and remove the image file with the record.
     */
    protected static function booted(): void
    {
        static::saving(function (Destination $destination): void {
            if (blank($destination->slug) || $destination->isDirty('name')) {
                $destination->slug = static::uniqueSlugFor($destination->name, $destination->id);
            }
        });

        static::deleted(function (Destination $destination): void {
            if ($destination->image) {
                Storage::disk('public')->delete($destination->image);
            }
        });
    }

    /**
     * URL-friendly, unique slug for a name: "Cox's Bazar" becomes "coxs-bazar", then "coxs-bazar-2", ...
     */
    public static function uniqueSlugFor(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name) ?: 'destination';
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
     * @return HasMany<TourPackage, $this>
     */
    public function tourPackages(): HasMany
    {
        return $this->hasMany(TourPackage::class);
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
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_featured' => 'boolean',
        ];
    }
}
