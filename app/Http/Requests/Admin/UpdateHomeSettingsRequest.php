<?php

namespace App\Http\Requests\Admin;

use App\Models\Setting;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * The home page: banner, highlights strip, section headings and the call to action.
 */
class UpdateHomeSettingsRequest extends FormRequest
{
    public const int MAX_HIGHLIGHTS = 4;

    /**
     * Most items each catalogue section may show.
     *
     * @var array<string, int>
     */
    public const array MAX_COUNTS = ['destinations' => 10, 'packages' => 12, 'services' => 12, 'blog' => 6];

    /**
     * Icons an admin can pick for the highlights; keys of resources/js/Data/homeIcons.js.
     *
     * @var array<int, string>
     */
    public const array ICONS = [
        'plane', 'shield', 'headset', 'award', 'map', 'hotel', 'bus', 'car', 'passport', 'users',
        'briefcase', 'compass', 'camera', 'mountain', 'palmtree', 'ship', 'heart', 'star', 'wallet', 'clock',
    ];

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * Tidy the text and read the switches before validating.
     */
    protected function prepareForValidation(): void
    {
        $text = fn (array $values, string $key): string => Str::squish((string) ($values[$key] ?? ''));
        $flag = fn (array $values): bool => filter_var($values['is_visible'] ?? false, FILTER_VALIDATE_BOOLEAN);
        $hero = (array) $this->input('hero');
        $highlights = (array) $this->input('highlights');
        $cta = (array) $this->input('cta');

        $lists = collect(Setting::HOME_LIST_SECTIONS)->mapWithKeys(function (string $name) use ($text, $flag): array {
            $values = (array) $this->input($name);

            return [$name => [
                'is_visible' => $flag($values),
                'tag' => $text($values, 'tag'),
                'title' => $text($values, 'title'),
                'description' => $text($values, 'description'),
                'count' => is_numeric($values['count'] ?? null) ? (int) $values['count'] : ($values['count'] ?? null),
            ]];
        })->all();

        $this->merge([
            'hero' => [
                'badge' => $text($hero, 'badge'),
                'title' => $text($hero, 'title'),
                'description' => $text($hero, 'description'),
                'primary_label' => $text($hero, 'primary_label'),
                'primary_url' => trim((string) ($hero['primary_url'] ?? '')),
                'secondary_label' => $text($hero, 'secondary_label'),
                'secondary_url' => trim((string) ($hero['secondary_url'] ?? '')),
            ],
            'search' => ['is_visible' => $flag((array) $this->input('search'))],
            'highlights' => [
                'is_visible' => $flag($highlights),
                'items' => collect((array) ($highlights['items'] ?? []))
                    ->map(fn (mixed $item): mixed => is_array($item) ? [
                        'icon' => (string) ($item['icon'] ?? ''),
                        'title' => $text($item, 'title'),
                        'subtitle' => $text($item, 'subtitle'),
                    ] : $item)
                    ->reject(fn (mixed $item): bool => is_array($item) && $item['title'] === '' && $item['subtitle'] === '')
                    ->values()
                    ->all(),
            ],
            ...$lists,
            'cta' => [
                'is_visible' => $flag($cta),
                'title' => $text($cta, 'title'),
                'description' => $text($cta, 'description'),
                'button_label' => $text($cta, 'button_label'),
                'button_url' => trim((string) ($cta['button_url'] ?? '')),
            ],
        ]);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $url = ['string', 'max:255', 'regex:'.UpdateNavigationSettingsRequest::URL_PATTERN];

        $lists = collect(Setting::HOME_LIST_SECTIONS)->flatMap(fn (string $name): array => [
            "{$name}.is_visible" => ['boolean'],
            "{$name}.tag" => ['nullable', 'string', 'max:40'],
            "{$name}.title" => ["required_if_accepted:{$name}.is_visible", 'nullable', 'string', 'max:80'],
            "{$name}.description" => ['nullable', 'string', 'max:200'],
            "{$name}.count" => ['required', 'integer', 'min:1', 'max:'.self::MAX_COUNTS[$name]],
        ])->all();

        return [
            'hero.badge' => ['nullable', 'string', 'max:60'],
            'hero.title' => ['required', 'string', 'max:90'],
            'hero.description' => ['nullable', 'string', 'max:300'],
            'hero.primary_label' => ['nullable', 'required_with:hero.primary_url', 'string', 'max:30'],
            'hero.primary_url' => ['nullable', 'required_with:hero.primary_label', ...$url],
            'hero.secondary_label' => ['nullable', 'required_with:hero.secondary_url', 'string', 'max:30'],
            'hero.secondary_url' => ['nullable', ...$url],
            'hero_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120', 'dimensions:min_width=1200,min_height=500'],
            'remove_hero_image' => ['boolean'],
            'search.is_visible' => ['boolean'],
            'highlights.is_visible' => ['boolean'],
            'highlights.items' => ['array', 'max:'.self::MAX_HIGHLIGHTS],
            'highlights.items.*' => ['array:icon,title,subtitle'],
            'highlights.items.*.icon' => ['required', Rule::in(self::ICONS)],
            'highlights.items.*.title' => ['required', 'string', 'max:30'],
            'highlights.items.*.subtitle' => ['nullable', 'string', 'max:30'],
            ...$lists,
            'cta.is_visible' => ['boolean'],
            'cta.title' => ['required_if_accepted:cta.is_visible', 'nullable', 'string', 'max:80'],
            'cta.description' => ['nullable', 'string', 'max:200'],
            'cta.button_label' => ['required_if_accepted:cta.is_visible', 'nullable', 'string', 'max:30'],
            'cta.button_url' => ['required_if_accepted:cta.is_visible', 'nullable', ...$url],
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
            'hero.title.required' => 'The banner needs a heading.',
            'hero.primary_label.required_with' => 'Give the button a label.',
            'hero.primary_url.required_with' => 'Enter where the button goes.',
            'hero.secondary_label.required_with' => 'Give the second button a label.',
            'hero_image.dimensions' => 'Use a wide photo, at least 1200 × 500 pixels.',
            'hero_image.max' => 'The photo must be smaller than 5 MB.',
            'highlights.items.max' => 'Use up to '.self::MAX_HIGHLIGHTS.' highlights.',
            'highlights.items.*.title.required' => 'Give this highlight a title.',
            '*.title.required_if_accepted' => 'Give this section a heading, or hide it.',
            '*.count.max' => 'That is more than this section can show.',
            'cta.button_label.required_if_accepted' => 'Give the button a label.',
            'cta.button_url.required_if_accepted' => 'Enter where the button goes.',
            '*.regex' => 'Use a page like /packages, an anchor like /#services, or a full https:// link.',
            'hero.*.regex' => 'Use a page like /packages, an anchor like /#services, or a full https:// link.',
        ];
    }

    /**
     * The content ready to save, without the banner photo (the controller stores it).
     *
     * @return array<string, mixed>
     */
    public function home(): array
    {
        $validated = $this->validated();

        return [
            'hero' => $validated['hero'],
            'search' => $validated['search'],
            'highlights' => [
                'is_visible' => $validated['highlights']['is_visible'],
                'items' => $validated['highlights']['items'] ?? [],
            ],
            ...collect(Setting::HOME_LIST_SECTIONS)->mapWithKeys(fn (string $name): array => [$name => $validated[$name]])->all(),
            'cta' => $validated['cta'],
        ];
    }
}
