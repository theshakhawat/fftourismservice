<?php

namespace App\Http\Requests\Admin;

use App\Models\Service;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * Adding or changing a service card: an icon, a title, a short description and an optional link.
 */
class StoreServiceRequest extends FormRequest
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
            'title' => Str::squish((string) $this->input('title')),
            'description' => Str::squish((string) $this->input('description')) ?: null,
            'link' => trim((string) $this->input('link')) ?: null,
            'is_published' => $this->boolean('is_published'),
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
            'title' => ['required', 'string', 'max:60'],
            'icon' => ['required', Rule::in(Service::ICONS)],
            'description' => ['nullable', 'string', 'max:200'],
            'link' => ['nullable', 'string', 'max:255', 'regex:'.UpdateNavigationSettingsRequest::URL_PATTERN],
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
            'icon.in' => 'Pick an icon from the list.',
            'link.regex' => 'Use a page like /visa, a section like /#services, or a full https:// link.',
        ];
    }
}
