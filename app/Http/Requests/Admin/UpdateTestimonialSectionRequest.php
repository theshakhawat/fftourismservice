<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

/**
 * The heading of the home page testimonials section, and whether it is shown.
 */
class UpdateTestimonialSectionRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * Tidy the text and read the switch before validating.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'is_visible' => $this->boolean('is_visible'),
            'tag' => Str::squish((string) $this->input('tag')),
            'title' => Str::squish((string) $this->input('title')),
            'description' => Str::squish((string) $this->input('description')),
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
            'is_visible' => ['boolean'],
            'tag' => ['nullable', 'string', 'max:40'],
            'title' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:200'],
        ];
    }

    /**
     * The section settings ready to save.
     *
     * @return array{is_visible: bool, tag: string, title: string, description: string}
     */
    public function section(): array
    {
        return [
            'is_visible' => (bool) $this->validated('is_visible'),
            'tag' => (string) $this->validated('tag'),
            'title' => (string) $this->validated('title'),
            'description' => (string) $this->validated('description'),
        ];
    }
}
