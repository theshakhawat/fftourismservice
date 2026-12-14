<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Validator;

/**
 * The navbar menu (with one level of sub-menus) and its button.
 */
class UpdateNavigationSettingsRequest extends FormRequest
{
    public const int MAX_ITEMS = 10;

    public const int MAX_CHILDREN = 12;

    /**
     * A site path ("/blog"), an anchor ("#top", "/#services"), a web link, an email or a phone link.
     */
    public const string URL_PATTERN = '/^(\/[^\s]*|#[^\s]*|https?:\/\/[^\s]+|mailto:[^\s]+|tel:[0-9+\-()]+)$/i';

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
        $link = fn (mixed $item): mixed => is_array($item) ? [
            ...$item,
            'label' => Str::squish((string) ($item['label'] ?? '')),
            'url' => trim((string) ($item['url'] ?? '')),
            'new_tab' => filter_var($item['new_tab'] ?? false, FILTER_VALIDATE_BOOLEAN),
            'is_visible' => filter_var($item['is_visible'] ?? false, FILTER_VALIDATE_BOOLEAN),
        ] : $item;

        $button = (array) $this->input('button');

        $this->merge([
            'menu' => collect((array) $this->input('menu'))
                ->map(fn (mixed $item): mixed => is_array($item) ? [
                    ...$link($item),
                    'children' => collect((array) ($item['children'] ?? []))->map($link)->values()->all(),
                ] : $item)
                ->values()
                ->all(),
            'button' => [
                'label' => Str::squish((string) ($button['label'] ?? '')),
                'url' => trim((string) ($button['url'] ?? '')),
                'is_visible' => filter_var($button['is_visible'] ?? false, FILTER_VALIDATE_BOOLEAN),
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
        return [
            'menu' => ['present', 'array', 'max:'.self::MAX_ITEMS],
            'menu.*' => ['array:label,url,new_tab,is_visible,children'],
            'menu.*.label' => ['required', 'string', 'max:30'],
            'menu.*.url' => ['nullable', 'string', 'max:255', 'regex:'.self::URL_PATTERN],
            'menu.*.new_tab' => ['boolean'],
            'menu.*.is_visible' => ['boolean'],
            'menu.*.children' => ['array', 'max:'.self::MAX_CHILDREN],
            'menu.*.children.*' => ['array:label,url,new_tab,is_visible'],
            'menu.*.children.*.label' => ['required', 'string', 'max:40'],
            'menu.*.children.*.url' => ['required', 'string', 'max:255', 'regex:'.self::URL_PATTERN],
            'menu.*.children.*.new_tab' => ['boolean'],
            'menu.*.children.*.is_visible' => ['boolean'],
            'button.label' => ['required_if_accepted:button.is_visible', 'nullable', 'string', 'max:20'],
            'button.url' => ['required_if_accepted:button.is_visible', 'nullable', 'string', 'max:255', 'regex:'.self::URL_PATTERN],
            'button.is_visible' => ['boolean'],
        ];
    }

    /**
     * A menu item needs a link unless it only opens a sub-menu.
     *
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                foreach ((array) $this->input('menu') as $index => $item) {
                    if (is_array($item) && ($item['url'] ?? '') === '' && empty($item['children'])) {
                        $validator->errors()->add("menu.{$index}.url", 'Enter a link, or add sub-menu items.');
                    }
                }
            },
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        $linkHelp = 'Use a page like /blog, an anchor like /#services, or a full https:// link.';

        return [
            'menu.max' => 'The menu can have up to '.self::MAX_ITEMS.' items.',
            'menu.*.children.max' => 'A sub-menu can have up to '.self::MAX_CHILDREN.' items.',
            'menu.*.children.*.label.required' => 'Give this sub-menu item a name.',
            'menu.*.children.*.url.required' => 'Enter a link.',
            'menu.*.children.*.url.regex' => $linkHelp,
            'menu.*.label.required' => 'Give this menu item a name.',
            'menu.*.url.regex' => $linkHelp,
            'button.label.required_if_accepted' => 'Enter the button text, or hide the button.',
            'button.url.required_if_accepted' => 'Enter the button link, or hide the button.',
            'button.url.regex' => $linkHelp,
        ];
    }

    /**
     * The navigation ready to save.
     *
     * @return array{menu: array<int, array<string, mixed>>, button: array{label: string, url: string, is_visible: bool}}
     */
    public function navigation(): array
    {
        $validated = $this->validated();

        return [
            'menu' => array_values($validated['menu']),
            'button' => [
                'label' => (string) ($validated['button']['label'] ?? ''),
                'url' => (string) ($validated['button']['url'] ?? ''),
                'is_visible' => (bool) $validated['button']['is_visible'],
            ],
        ];
    }
}
