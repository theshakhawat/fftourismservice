<?php

namespace App\Http\Requests\Admin;

use App\Enums\VisaApplicationStatus;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class VisaApplicationFilterRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'status' => ['nullable', Rule::in(['all', ...array_column(VisaApplicationStatus::cases(), 'value')])],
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
