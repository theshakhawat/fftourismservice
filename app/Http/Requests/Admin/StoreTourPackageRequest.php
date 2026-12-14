<?php

namespace App\Http\Requests\Admin;

use App\Models\TourPackage;
use App\Models\TourType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;

class StoreTourPackageRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * Trim text, drop empty list rows and accept a pasted Google Maps <iframe>.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'title' => trim((string) $this->input('title')),
            'destination_id' => $this->input('destination_id') ?: null,
            'overview' => trim((string) $this->input('overview')) ?: null,
            'highlights' => $this->cleanList('highlights'),
            'included' => $this->cleanList('included'),
            'excluded' => $this->cleanList('excluded'),
            'itinerary' => collect((array) $this->input('itinerary'))
                ->map(fn ($day) => is_array($day) ? [
                    'title' => trim((string) ($day['title'] ?? '')),
                    'description' => trim((string) ($day['description'] ?? '')),
                ] : $day)
                ->reject(fn ($day) => is_array($day) && $day['title'] === '' && $day['description'] === '')
                ->values()
                ->all(),
            'inclusions' => array_values((array) $this->input('inclusions')),
            'group_size' => trim((string) $this->input('group_size')) ?: null,
            'languages' => trim((string) $this->input('languages')) ?: null,
            'map_embed_url' => UpdateContactSettingsRequest::mapUrlFrom($this->input('map_embed_url')),
            'is_featured' => $this->boolean('is_featured'),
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
            'title' => ['required', 'string', 'max:150'],
            'destination_id' => ['nullable', 'integer', Rule::exists('destinations', 'id')],
            'tour_type_id' => ['required', 'integer', Rule::exists(TourType::class, 'id')],
            'duration_days' => ['required', 'integer', 'min:1', 'max:60'],
            'duration_nights' => ['required', 'integer', 'min:0', 'max:60'],
            'price' => ['required', 'integer', 'min:0', 'max:10000000'],
            'child_price' => ['required', 'integer', 'min:0', 'max:10000000'],
            'max_children' => ['required', 'integer', 'min:0', 'max:30'],
            'max_infants' => ['required', 'integer', 'min:0', 'max:10'],
            'image' => ['required', File::image()->types(['jpg', 'jpeg', 'png', 'webp'])->max('4mb')],
            'is_featured' => ['boolean'],
            'inclusions' => ['array'],
            'inclusions.*' => [Rule::in(TourPackage::INCLUSION_KEYS)],
            'overview' => ['nullable', 'string', 'max:5000'],
            'highlights' => ['array', 'max:20'],
            'highlights.*' => ['string', 'max:200'],
            'itinerary' => ['array', 'max:30'],
            'itinerary.*' => ['array:title,description'],
            'itinerary.*.title' => ['required', 'string', 'max:120'],
            'itinerary.*.description' => ['nullable', 'string', 'max:2000'],
            'included' => ['array', 'max:30'],
            'included.*' => ['string', 'max:200'],
            'excluded' => ['array', 'max:30'],
            'excluded.*' => ['string', 'max:200'],
            'group_size' => ['nullable', 'string', 'max:60'],
            'languages' => ['nullable', 'string', 'max:120'],
            'map_embed_url' => ['nullable', 'url:https', 'max:2000', 'regex:'.UpdateContactSettingsRequest::MAP_URL_PATTERN],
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
            'image.required' => 'Please choose a cover photo for this package.',
            'image.max' => 'The photo must be 4 MB or smaller.',
            'price.max' => 'The price looks too high.',
            'child_price.max' => 'The price looks too high.',
            'itinerary.*.title.required' => 'Give this day a title, e.g. "Arrival in Sylhet".',
            'map_embed_url.regex' => 'Paste the link from Google Maps → Share → Embed a map.',
            'map_embed_url.url' => 'Paste the link from Google Maps → Share → Embed a map.',
        ];
    }

    /**
     * Get custom attributes for validator errors.
     *
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'destination_id' => 'destination',
            'tour_type_id' => 'tour type',
            'duration_days' => 'days',
            'duration_nights' => 'nights',
            'price' => 'adult price',
            'child_price' => 'child price',
            'max_children' => 'maximum children',
            'max_infants' => 'maximum infants',
            'highlights.*' => 'highlight',
            'included.*' => 'item',
            'excluded.*' => 'item',
        ];
    }

    /**
     * The validated package details, ready to save (the image is handled separately).
     *
     * @return array<string, mixed>
     */
    public function packageDetails(): array
    {
        return $this->safe()->except('image');
    }

    /**
     * Trimmed, non-empty strings from a list field.
     *
     * @return array<int, mixed>
     */
    private function cleanList(string $key): array
    {
        return collect((array) $this->input($key))
            ->map(fn ($item) => is_string($item) ? trim($item) : $item)
            ->reject(fn ($item) => $item === '' || $item === null)
            ->values()
            ->all();
    }
}
