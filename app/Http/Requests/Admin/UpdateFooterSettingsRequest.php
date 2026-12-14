<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

/**
 * The website footer: about text, link columns, contact and newsletter blocks, and the copyright line.
 */
class UpdateFooterSettingsRequest extends FormRequest
{
    public const int MAX_COLUMNS = 3;

    public const int MAX_LINKS = 10;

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
        $flag = fn (array $values, string $key): bool => filter_var($values[$key] ?? false, FILTER_VALIDATE_BOOLEAN);
        $about = (array) $this->input('about');
        $contact = (array) $this->input('contact');
        $newsletter = (array) $this->input('newsletter');

        $this->merge([
            'about' => [
                'description' => trim((string) ($about['description'] ?? '')),
                'show_socials' => $flag($about, 'show_socials'),
            ],
            'columns' => collect((array) $this->input('columns'))
                ->map(fn (mixed $column): mixed => is_array($column) ? [
                    'title' => Str::squish((string) ($column['title'] ?? '')),
                    'is_visible' => $flag($column, 'is_visible'),
                    'links' => collect((array) ($column['links'] ?? []))
                        ->map(fn (mixed $link): mixed => is_array($link) ? [
                            'label' => Str::squish((string) ($link['label'] ?? '')),
                            'url' => trim((string) ($link['url'] ?? '')),
                            'new_tab' => $flag($link, 'new_tab'),
                            'is_visible' => $flag($link, 'is_visible'),
                        ] : $link)
                        ->values()
                        ->all(),
                ] : $column)
                ->values()
                ->all(),
            'contact' => [
                'is_visible' => $flag($contact, 'is_visible'),
                'title' => Str::squish((string) ($contact['title'] ?? '')),
                'show_phone' => $flag($contact, 'show_phone'),
                'show_email' => $flag($contact, 'show_email'),
                'show_address' => $flag($contact, 'show_address'),
            ],
            'newsletter' => [
                'is_visible' => $flag($newsletter, 'is_visible'),
                'title' => Str::squish((string) ($newsletter['title'] ?? '')),
                'text' => Str::squish((string) ($newsletter['text'] ?? '')),
            ],
            'copyright' => Str::squish((string) $this->input('copyright')),
        ]);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $url = ['required', 'string', 'max:255', 'regex:'.UpdateNavigationSettingsRequest::URL_PATTERN];

        return [
            'about.description' => ['nullable', 'string', 'max:300'],
            'about.show_socials' => ['boolean'],
            'columns' => ['present', 'array', 'max:'.self::MAX_COLUMNS],
            'columns.*' => ['array:title,is_visible,links'],
            'columns.*.title' => ['required', 'string', 'max:40'],
            'columns.*.is_visible' => ['boolean'],
            'columns.*.links' => ['array', 'max:'.self::MAX_LINKS],
            'columns.*.links.*' => ['array:label,url,new_tab,is_visible'],
            'columns.*.links.*.label' => ['required', 'string', 'max:40'],
            'columns.*.links.*.url' => $url,
            'columns.*.links.*.new_tab' => ['boolean'],
            'columns.*.links.*.is_visible' => ['boolean'],
            'contact.is_visible' => ['boolean'],
            'contact.title' => ['required_if_accepted:contact.is_visible', 'nullable', 'string', 'max:40'],
            'contact.show_phone' => ['boolean'],
            'contact.show_email' => ['boolean'],
            'contact.show_address' => ['boolean'],
            'newsletter.is_visible' => ['boolean'],
            'newsletter.title' => ['required_if_accepted:newsletter.is_visible', 'nullable', 'string', 'max:40'],
            'newsletter.text' => ['nullable', 'string', 'max:200'],
            'copyright' => ['required', 'string', 'max:150'],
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
            'columns.max' => 'The footer can have up to '.self::MAX_COLUMNS.' link columns.',
            'columns.*.title.required' => 'Give this column a heading.',
            'columns.*.links.max' => 'A column can have up to '.self::MAX_LINKS.' links.',
            'columns.*.links.*.label.required' => 'Give this link a name.',
            'columns.*.links.*.url.required' => 'Enter a link.',
            'columns.*.links.*.url.regex' => 'Use a page like /blog, an anchor like /#services, or a full https:// link.',
            'contact.title.required_if_accepted' => 'Enter a heading, or hide the contact block.',
            'newsletter.title.required_if_accepted' => 'Enter a heading, or hide the newsletter block.',
            'copyright.required' => 'Enter the copyright line.',
        ];
    }

    /**
     * The footer ready to save.
     *
     * @return array<string, mixed>
     */
    public function footer(): array
    {
        $validated = $this->validated();

        return [
            'about' => [
                'description' => (string) ($validated['about']['description'] ?? ''),
                'show_socials' => (bool) $validated['about']['show_socials'],
            ],
            'columns' => collect($validated['columns'])
                ->map(fn (array $column): array => [...$column, 'links' => array_values($column['links'] ?? [])])
                ->values()
                ->all(),
            'contact' => [
                ...$validated['contact'],
                'title' => (string) ($validated['contact']['title'] ?? ''),
            ],
            'newsletter' => [
                'is_visible' => (bool) $validated['newsletter']['is_visible'],
                'title' => (string) ($validated['newsletter']['title'] ?? ''),
                'text' => (string) ($validated['newsletter']['text'] ?? ''),
            ],
            'copyright' => $validated['copyright'],
        ];
    }
}
