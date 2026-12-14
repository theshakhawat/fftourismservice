<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ContactMessageFilterRequest extends FormRequest
{
    /**
     * Status tabs on the contacts page.
     *
     * @var array<int, string>
     */
    public const array STATUSES = ['all', 'unread', 'read'];

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'status' => ['nullable', Rule::in(self::STATUSES)],
            'search' => ['nullable', 'string', 'max:100'],
        ];
    }

    public function status(): string
    {
        return $this->validated('status') ?? 'all';
    }

    public function search(): string
    {
        return trim((string) $this->validated('search'));
    }
}
