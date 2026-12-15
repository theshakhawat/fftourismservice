<?php

namespace App\Models;

use Database\Factories\VisaFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * A visa the agency helps travelers apply for, with its price and required documents.
 *
 * requirements: [{ title: "Passport", points: ["Valid for 6 months...", ...], optional: false }, ...]
 * Travelers upload a file for each group when they apply; optional groups may be skipped.
 */
#[Fillable([
    'country', 'visa_type', 'slug', 'title', 'image', 'price', 'fees', 'price_note', 'processing_time',
    'validity', 'entry_type', 'overview', 'requirements', 'notes', 'is_published', 'sort_order',
])]
class Visa extends Model
{
    /** @use HasFactory<VisaFactory> */
    use HasFactory;

    /**
     * Folder on the public disk for visa cover photos.
     */
    public const string IMAGE_FOLDER = 'visas';

    /**
     * Visa types offered as suggestions; admins may type any other.
     *
     * @var array<int, string>
     */
    public const array SUGGESTED_TYPES = [
        'Tourist Visa', 'Business Visa', 'Student Visa', 'Medical Visa', 'Work Visa', 'Transit Visa', 'Family Visit Visa',
    ];

    /**
     * Cost line names offered as one-click suggestions in the admin form.
     *
     * @var array<int, string>
     */
    public const array SUGGESTED_FEES = [
        'Embassy fee', 'Service charge', 'VFS / processing fee', 'Courier fee', 'Travel insurance', 'Other charges',
    ];

    /**
     * Keep the slug in step with the country and type; it is used in links like /visa/canada-tourist-visa.
     */
    protected static function booted(): void
    {
        static::saving(function (Visa $visa): void {
            $renamed = $visa->exists && $visa->isDirty(['country', 'visa_type']) && ! $visa->isDirty('slug');

            if (blank($visa->slug) || $renamed) {
                $visa->slug = static::uniqueSlugFor("{$visa->country} {$visa->visa_type}", $visa->id);
            }
        });

        static::deleted(function (Visa $visa): void {
            if ($visa->image) {
                Storage::disk('public')->delete($visa->image);
            }
        });
    }

    /**
     * URL-friendly, unique slug for a text.
     */
    public static function uniqueSlugFor(string $text, ?int $ignoreId = null): string
    {
        $base = Str::slug($text) ?: 'visa';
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
     * The heading shown on the website: the admin's title, or one made from the country.
     */
    public function displayTitle(): string
    {
        return $this->title ?: "{$this->country} Visa Application & Requirements for Bangladeshi";
    }

    /**
     * @return HasMany<VisaApplication, $this>
     */
    public function applications(): HasMany
    {
        return $this->hasMany(VisaApplication::class);
    }

    /**
     * The document groups, each with its optional flag; groups saved before the flag existed are required.
     *
     * @return array<int, array{title: string, points: array<int, string>, optional: bool}>
     */
    public function documentRequirements(): array
    {
        return collect($this->requirements ?? [])
            ->filter(fn (mixed $group): bool => is_array($group) && filled($group['title'] ?? null))
            ->map(fn (array $group): array => [
                'title' => (string) $group['title'],
                'points' => array_values((array) ($group['points'] ?? [])),
                'optional' => (bool) ($group['optional'] ?? false),
            ])
            ->values()
            ->all();
    }

    /**
     * Public URL of the cover photo, if there is one.
     */
    public function imageUrl(): ?string
    {
        return $this->image ? Storage::disk('public')->url($this->image) : null;
    }

    /**
     * Extra information written in Markdown, as safe HTML.
     */
    public function notesHtml(): ?string
    {
        return filled($this->notes) ? BlogPost::renderMarkdown($this->notes) : null;
    }

    #[Scope]
    protected function published(Builder $query): void
    {
        $query->where('is_published', true);
    }

    #[Scope]
    protected function ordered(Builder $query): void
    {
        $query->orderBy('sort_order')->orderBy('country');
    }

    /**
     * Search by country or visa type, and filter by an exact visa type.
     *
     * @param  array{search?: string|null, type?: string|null}  $filters
     */
    #[Scope]
    protected function search(Builder $query, array $filters): void
    {
        $query
            ->when($filters['search'] ?? null, function (Builder $query, string $search): void {
                $query->where(fn (Builder $query) => $query
                    ->where('country', 'like', "%{$search}%")
                    ->orWhere('visa_type', 'like', "%{$search}%")
                    ->orWhere('title', 'like', "%{$search}%"));
            })
            ->when($filters['type'] ?? null, fn (Builder $query, string $type) => $query->where('visa_type', $type));
    }

    /**
     * The cost lines shown in the Cost Summary (embassy fee, service charge, ...);
     * a visa without lines shows its total price as one line.
     *
     * @return array<int, array{label: string, amount: int}>
     */
    public function feeLines(): array
    {
        $lines = collect($this->fees ?? [])
            ->filter(fn (mixed $fee): bool => is_array($fee) && filled($fee['label'] ?? null))
            ->map(fn (array $fee): array => ['label' => (string) $fee['label'], 'amount' => (int) ($fee['amount'] ?? 0)])
            ->values()
            ->all();

        return $lines !== [] ? $lines : [['label' => 'Visa fee & service charge', 'amount' => (int) $this->price]];
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'fees' => 'array',
            'requirements' => 'array',
            'is_published' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
