<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\File;

/**
 * Website name, logo, browser icon, SEO texts and custom CSS.
 */
class UpdateGeneralSettingsRequest extends FormRequest
{
    public const int MAX_CSS = 20000;

    public const int MAX_JS = 20000;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * Tidy the text before validating.
     */
    protected function prepareForValidation(): void
    {
        $keywords = collect(explode(',', (string) $this->input('meta_keywords')))
            ->map(fn (string $keyword): string => Str::squish($keyword))
            ->filter()
            ->unique(fn (string $keyword): string => Str::lower($keyword))
            ->implode(', ');

        $this->merge([
            'name' => Str::squish((string) $this->input('name')),
            'tagline' => Str::squish((string) $this->input('tagline')),
            'meta_title' => Str::squish((string) $this->input('meta_title')),
            'meta_description' => Str::squish((string) $this->input('meta_description')),
            'meta_keywords' => $keywords,
            'custom_css' => trim(str_replace("\r\n", "\n", (string) $this->input('custom_css'))),
            'custom_js' => trim(str_replace("\r\n", "\n", (string) $this->input('custom_js'))),
            'remove_logo' => $this->boolean('remove_logo'),
            'remove_favicon' => $this->boolean('remove_favicon'),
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
            'name' => ['required', 'string', 'max:60'],
            'tagline' => ['nullable', 'string', 'max:60'],
            'logo' => ['nullable', File::image()->types(['png', 'jpg', 'jpeg', 'webp'])->max('2mb')],
            'remove_logo' => ['boolean'],
            'favicon' => ['nullable', File::types(['png', 'ico'])->max('1mb')],
            'remove_favicon' => ['boolean'],
            'meta_title' => ['nullable', 'string', 'max:70'],
            'meta_description' => ['nullable', 'string', 'max:300'],
            'meta_keywords' => ['nullable', 'string', 'max:500'],
            'custom_css' => ['nullable', 'string', 'max:'.self::MAX_CSS],
            'custom_js' => ['nullable', 'string', 'max:'.self::MAX_JS],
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
            'name.required' => 'Enter the website name.',
            'logo.max' => 'The logo must be 2 MB or smaller.',
            'favicon.mimes' => 'The icon must be a PNG or ICO file.',
            'favicon.max' => 'The icon must be 1 MB or smaller.',
            'meta_title.max' => 'Keep the title under 70 characters so search engines show all of it.',
            'custom_css.max' => 'Custom CSS can be up to '.number_format(self::MAX_CSS).' characters.',
            'custom_js.max' => 'Custom JavaScript can be up to '.number_format(self::MAX_JS).' characters.',
        ];
    }

    /**
     * The text settings ready to save. "</" is escaped so the CSS can never close its <style> tag.
     *
     * @return array{name: string, tagline: string, meta_title: string, meta_description: string, meta_keywords: string, custom_css: string, custom_js: string}
     */
    public function texts(): array
    {
        $validated = $this->validated();

        return [
            'name' => $validated['name'],
            'tagline' => (string) ($validated['tagline'] ?? ''),
            'meta_title' => (string) ($validated['meta_title'] ?? ''),
            'meta_description' => (string) ($validated['meta_description'] ?? ''),
            'meta_keywords' => (string) ($validated['meta_keywords'] ?? ''),
            'custom_css' => str_replace('</', '<\/', (string) ($validated['custom_css'] ?? '')),
            'custom_js' => (string) ($validated['custom_js'] ?? ''),
        ];
    }
}
