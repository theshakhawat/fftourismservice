<?php

namespace App\Http\Requests\Frontend;

use App\Models\BlogCategory;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BlogFilterRequest extends FormRequest
{
    /**
     * Send invalid filters back to the unfiltered blog instead of the previous URL.
     *
     * @var string
     */
    protected $redirectRoute = 'blog.index';

    /**
     * Anyone can read the blog.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'search' => trim((string) $this->query('search')) ?: null,
            'category' => $this->query('category') ?: null,
            'tag' => trim((string) $this->query('tag')) ?: null,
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
            'search' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', 'string', Rule::exists(BlogCategory::class, 'slug')],
            'tag' => ['nullable', 'string', 'max:40'],
        ];
    }

    /**
     * The filters in use, with empty values left out.
     *
     * @return array{search?: string, category?: string, tag?: string}
     */
    public function filters(): array
    {
        return array_filter($this->validated(), fn (mixed $value) => $value !== null);
    }
}
