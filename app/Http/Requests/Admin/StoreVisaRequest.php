<?php

namespace App\Http\Requests\Admin;

use App\Models\Visa;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;

/**
 * Adding or changing a visa service.
 */
class StoreVisaRequest extends FormRequest
{
    public const int MAX_GROUPS = 15;

    public const int MAX_POINTS = 20;

    public const int MAX_FEES = 10;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * Tidy the text, drop empty document points and read the switches before validating.
     */
    protected function prepareForValidation(): void
    {
        $slug = trim((string) $this->input('slug'));
        $optional = fn (string $field): ?string => Str::squish((string) $this->input($field)) ?: null;

        $this->merge([
            'country' => Str::squish((string) $this->input('country')),
            'visa_type' => Str::squish((string) $this->input('visa_type')),
            'slug' => $slug === '' ? null : Str::slug($slug),
            'title' => $optional('title'),
            'price_note' => $optional('price_note'),
            'processing_time' => $optional('processing_time'),
            'validity' => $optional('validity'),
            'entry_type' => $optional('entry_type'),
            'overview' => trim((string) $this->input('overview')) ?: null,
            'notes' => trim((string) $this->input('notes')) ?: null,
            'requirements' => collect((array) $this->input('requirements'))
                ->map(fn (mixed $group): mixed => is_array($group) ? [
                    'title' => Str::squish((string) ($group['title'] ?? '')),
                    'points' => collect((array) ($group['points'] ?? []))
                        ->map(fn (mixed $point): string => Str::squish((string) $point))
                        ->filter()
                        ->values()
                        ->all(),
                    'optional' => filter_var($group['optional'] ?? false, FILTER_VALIDATE_BOOLEAN),
                ] : $group)
                ->reject(fn (mixed $group): bool => is_array($group) && $group['title'] === '' && $group['points'] === [])
                ->values()
                ->all(),
            'fees' => collect((array) $this->input('fees'))
                ->map(fn (mixed $fee): mixed => is_array($fee) ? [
                    'label' => Str::squish((string) ($fee['label'] ?? '')),
                    'amount' => is_numeric($fee['amount'] ?? null) ? (int) $fee['amount'] : ($fee['amount'] ?? null),
                ] : $fee)
                ->reject(fn (mixed $fee): bool => is_array($fee) && $fee['label'] === '' && blank($fee['amount']))
                ->values()
                ->all(),
            'is_published' => $this->boolean('is_published'),
            'remove_image' => $this->boolean('remove_image'),
        ]);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'country' => ['required', 'string', 'max:80'],
            'visa_type' => ['required', 'string', 'max:60'],
            'slug' => ['nullable', 'string', 'max:160', Rule::unique(Visa::class, 'slug')->ignore($this->route('visa'))],
            'title' => ['nullable', 'string', 'max:180'],
            'fees' => ['required', 'array', 'min:1', 'max:'.self::MAX_FEES],
            'fees.*' => ['array:label,amount'],
            'fees.*.label' => ['required', 'string', 'max:60'],
            'fees.*.amount' => ['required', 'integer', 'min:0', 'max:10000000'],
            'price_note' => ['nullable', 'string', 'max:100'],
            'processing_time' => ['nullable', 'string', 'max:60'],
            'validity' => ['nullable', 'string', 'max:60'],
            'entry_type' => ['nullable', 'string', 'max:60'],
            'overview' => ['nullable', 'string', 'max:2000'],
            'requirements' => ['array', 'max:'.self::MAX_GROUPS],
            'requirements.*' => ['array:title,points,optional'],
            'requirements.*.optional' => ['boolean'],
            'requirements.*.title' => ['required', 'string', 'max:120'],
            'requirements.*.points' => ['array', 'max:'.self::MAX_POINTS],
            'requirements.*.points.*' => ['string', 'max:300'],
            'notes' => ['nullable', 'string', 'max:20000'],
            'image' => ['nullable', File::image()->types(['jpg', 'jpeg', 'png', 'webp'])->max('4mb')],
            'remove_image' => ['boolean'],
            'is_published' => ['boolean'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'slug.unique' => 'Another visa already uses this link.',
            'fees.required' => 'Add at least one cost, e.g. the embassy fee.',
            'fees.max' => 'Use up to '.self::MAX_FEES.' cost lines.',
            'fees.*.label.required' => 'Name this cost, e.g. "Service charge".',
            'fees.*.amount.required' => 'Enter the amount in taka.',
            'fees.*.amount.integer' => 'Enter a whole number of taka.',
            'image.max' => 'The photo must be 4 MB or smaller.',
            'requirements.*.title.required' => 'Give this document group a name, e.g. "Passport".',
            'requirements.max' => 'Use up to '.self::MAX_GROUPS.' document groups.',
            'requirements.*.points.max' => 'Use up to '.self::MAX_POINTS.' points in a group.',
        ];
    }

    /**
     * The visa's fields ready to save; the photo is handled separately.
     * Without a link (slug), the model makes one from the country and visa type.
     *
     * @return array<string, mixed>
     */
    public function visaDetails(): array
    {
        $details = $this->safe()->except(['image', 'remove_image']);

        // The price shown on cards and used for sorting is the sum of the cost lines.
        return [...$details, 'price' => (int) collect($details['fees'])->sum('amount')];
    }
}
