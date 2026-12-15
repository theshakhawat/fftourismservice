<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Search and tab filter of the admin traveler list.
 */
class TravelerFilterRequest extends FormRequest
{
    /**
     * Tabs: everyone, travelers who booked at least once, and accounts made in the last 30 days.
     *
     * @var array<int, string>
     */
    public const array FILTERS = ['all', 'booked', 'new'];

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
            'filter' => ['nullable', Rule::in(self::FILTERS)],
            'search' => ['nullable', 'string', 'max:100'],
        ];
    }

    public function filter(): string
    {
        return $this->validated('filter') ?? 'all';
    }

    public function search(): string
    {
        return trim((string) $this->validated('search'));
    }
}
