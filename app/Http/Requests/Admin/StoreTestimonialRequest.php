<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\File;

/**
 * Adding or changing a traveler's testimonial.
 */
class StoreTestimonialRequest extends FormRequest
{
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
        $this->merge([
            'name' => Str::squish((string) $this->input('name')),
            'location' => Str::squish((string) $this->input('location')) ?: null,
            'message' => trim((string) $this->input('message')),
            'is_published' => $this->boolean('is_published'),
            'remove_avatar' => $this->boolean('remove_avatar'),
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
            'name' => ['required', 'string', 'max:80'],
            'location' => ['nullable', 'string', 'max:100'],
            'message' => ['required', 'string', 'min:10', 'max:600'],
            'rating' => ['required', 'integer', 'between:1,5'],
            'is_published' => ['boolean'],
            'avatar' => ['nullable', File::image()->types(['jpg', 'jpeg', 'png', 'webp'])->max('2mb')],
            'remove_avatar' => ['boolean'],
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
            'avatar.max' => 'The photo must be 2 MB or smaller.',
            'rating.between' => 'Choose between 1 and 5 stars.',
        ];
    }

    /**
     * The testimonial's fields ready to save; the photo is handled separately.
     *
     * @return array{name: string, location: ?string, message: string, rating: int, is_published: bool}
     */
    public function testimonialDetails(): array
    {
        return [
            ...$this->safe()->only(['name', 'location', 'message', 'is_published']),
            'rating' => (int) $this->validated('rating'),
        ];
    }
}
