<?php

namespace App\Http\Requests\Frontend;

use App\Models\BlogComment;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * A visitor's comment on a blog post, or a reply to another comment.
 */
class StoreBlogCommentRequest extends FormRequest
{
    /**
     * Anyone can comment on a post that allows comments.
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
            'name' => trim((string) $this->input('name')),
            'email' => strtolower(trim((string) $this->input('email'))) ?: null,
            'body' => trim((string) $this->input('body')),
            'parent_id' => $this->input('parent_id') ?: null,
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
            'name' => ['required', 'string', 'max:100'],
            'email' => ['nullable', 'email', 'max:255'],
            'body' => ['required', 'string', 'min:2', 'max:2000'],
            'parent_id' => [
                'nullable', 'integer',
                Rule::exists(BlogComment::class, 'id')
                    ->where('blog_post_id', $this->route('post')?->id)
                    ->where('is_visible', true),
            ],
            // Honeypot: real visitors never see or fill this field.
            'website' => ['prohibited'],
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
            'name.required' => 'Please tell us your name.',
            'body.required' => 'Write your comment first.',
            'parent_id.exists' => 'That comment is no longer available.',
        ];
    }
}
