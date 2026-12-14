<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Arr;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;

class UpdateAboutSettingsRequest extends FormRequest
{
    /**
     * Icons an admin can pick for the "What we do" cards.
     *
     * @var array<int, string>
     */
    public const array SERVICE_ICONS = [
        'map', 'plane', 'hotel', 'bus', 'car', 'passport', 'users', 'briefcase',
        'compass', 'camera', 'mountain', 'palmtree', 'ship', 'headset', 'shield', 'heart',
    ];

    /**
     * Sections that can be switched off.
     *
     * @var array<int, string>
     */
    public const array TOGGLEABLE_SECTIONS = ['story', 'stats', 'services', 'steps', 'mission', 'why', 'cta'];

    /**
     * Largest number of entries in each list.
     *
     * @var array<string, int>
     */
    public const array LIST_LIMITS = ['stats' => 6, 'services' => 12, 'steps' => 6, 'why' => 12];

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * Trim text, read the on/off switches and drop empty list rows.
     */
    protected function prepareForValidation(): void
    {
        $sections = collect(self::TOGGLEABLE_SECTIONS)
            ->mapWithKeys(fn (string $section): array => [
                $section => [...$this->section($section), 'enabled' => $this->boolean("{$section}.enabled")],
            ])
            ->all();

        $sections['stats']['items'] = $this->cleanRows('stats.items', ['value', 'label']);
        $sections['services']['items'] = $this->cleanRows('services.items', ['icon', 'title', 'description']);
        $sections['steps']['items'] = $this->cleanRows('steps.items', ['title', 'description']);
        $sections['why']['items'] = collect((array) $this->input('why.items'))
            ->map(fn (mixed $item) => is_string($item) ? trim($item) : $item)
            ->reject(fn (mixed $item) => $item === '' || $item === null)
            ->values()
            ->all();

        $this->merge([
            'hero' => $this->section('hero'),
            ...$sections,
            'remove_hero_image' => $this->boolean('remove_hero_image'),
            'remove_story_image' => $this->boolean('remove_story_image'),
        ]);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $image = ['nullable', File::image()->types(['jpg', 'jpeg', 'png', 'webp'])->max('4mb')];

        return [
            'hero.title' => ['required', 'string', 'max:120'],
            'hero.subtitle' => ['nullable', 'string', 'max:300'],
            'hero_image' => $image,
            'remove_hero_image' => ['boolean'],

            'story.enabled' => ['boolean'],
            'story.tag' => ['nullable', 'string', 'max:40'],
            'story.heading' => ['required_if_accepted:story.enabled', 'nullable', 'string', 'max:150'],
            'story.body' => ['required_if_accepted:story.enabled', 'nullable', 'string', 'max:5000'],
            'story_image' => $image,
            'remove_story_image' => ['boolean'],

            'stats.enabled' => ['boolean'],
            'stats.items' => ['array', 'max:'.self::LIST_LIMITS['stats'], 'required_if_accepted:stats.enabled'],
            'stats.items.*.value' => ['required', 'string', 'max:20'],
            'stats.items.*.label' => ['required', 'string', 'max:60'],

            'services.enabled' => ['boolean'],
            'services.heading' => ['required_if_accepted:services.enabled', 'nullable', 'string', 'max:120'],
            'services.intro' => ['nullable', 'string', 'max:300'],
            'services.items' => ['array', 'max:'.self::LIST_LIMITS['services'], 'required_if_accepted:services.enabled'],
            'services.items.*.icon' => ['required', Rule::in(self::SERVICE_ICONS)],
            'services.items.*.title' => ['required', 'string', 'max:80'],
            'services.items.*.description' => ['nullable', 'string', 'max:300'],

            'steps.enabled' => ['boolean'],
            'steps.heading' => ['required_if_accepted:steps.enabled', 'nullable', 'string', 'max:120'],
            'steps.intro' => ['nullable', 'string', 'max:300'],
            'steps.items' => ['array', 'max:'.self::LIST_LIMITS['steps'], 'required_if_accepted:steps.enabled'],
            'steps.items.*.title' => ['required', 'string', 'max:80'],
            'steps.items.*.description' => ['nullable', 'string', 'max:300'],

            'mission.enabled' => ['boolean'],
            'mission.mission' => ['required_if_accepted:mission.enabled', 'nullable', 'string', 'max:1000'],
            'mission.vision' => ['required_if_accepted:mission.enabled', 'nullable', 'string', 'max:1000'],

            'why.enabled' => ['boolean'],
            'why.heading' => ['required_if_accepted:why.enabled', 'nullable', 'string', 'max:120'],
            'why.items' => ['array', 'max:'.self::LIST_LIMITS['why'], 'required_if_accepted:why.enabled'],
            'why.items.*' => ['string', 'max:150'],

            'cta.enabled' => ['boolean'],
            'cta.heading' => ['required_if_accepted:cta.enabled', 'nullable', 'string', 'max:120'],
            'cta.text' => ['nullable', 'string', 'max:300'],
            'cta.button_label' => ['required_if_accepted:cta.enabled', 'nullable', 'string', 'max:40'],
            'cta.button_url' => ['required_if_accepted:cta.enabled', 'nullable', 'string', 'max:255', 'regex:/^(\/(?!\/)|https?:\/\/)/i'],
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
            '*.items.required_if_accepted' => 'Add at least one item, or switch the section off.',
            '*.*.required_if_accepted' => 'This is needed while the section is shown.',
            'hero_image.max' => 'The photo must be 4 MB or smaller.',
            'story_image.max' => 'The photo must be 4 MB or smaller.',
            'cta.button_url.regex' => 'Use a page on this site like /contact, or a full link starting with https://.',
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
            'hero.title' => 'page title',
            'stats.items.*.value' => 'number',
            'stats.items.*.label' => 'label',
            'services.items.*.icon' => 'icon',
            'services.items.*.title' => 'title',
            'steps.items.*.title' => 'title',
            'why.items.*' => 'reason',
        ];
    }

    /**
     * The validated page content, section by section (photos are handled separately).
     *
     * @return array<string, array<string, mixed>>
     */
    public function aboutContent(): array
    {
        return Arr::only($this->validated(), ['hero', ...self::TOGGLEABLE_SECTIONS]);
    }

    /**
     * A section from the input with its text fields trimmed.
     *
     * @return array<string, mixed>
     */
    private function section(string $key): array
    {
        return collect((array) $this->input($key))
            ->map(fn (mixed $value) => is_string($value) ? (trim($value) ?: null) : $value)
            ->all();
    }

    /**
     * Rows of a card list with trimmed text, leaving out rows where every field is empty.
     *
     * @param  array<int, string>  $fields
     * @return array<int, mixed>
     */
    private function cleanRows(string $key, array $fields): array
    {
        return collect((array) $this->input($key))
            ->map(fn (mixed $row) => is_array($row)
                ? collect($fields)->mapWithKeys(fn (string $field): array => [$field => trim((string) ($row[$field] ?? ''))])->all()
                : $row)
            ->reject(fn (mixed $row) => is_array($row) && collect($row)->except('icon')->every(fn (string $value) => $value === ''))
            ->values()
            ->all();
    }
}
