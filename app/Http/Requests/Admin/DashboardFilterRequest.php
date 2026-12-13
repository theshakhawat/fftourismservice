<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DashboardFilterRequest extends FormRequest
{
    /**
     * Day ranges the activity chart can show.
     *
     * @var array<int, int>
     */
    public const array RANGES = [7, 14, 30];

    public const int DEFAULT_RANGE = 14;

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
            'range' => ['nullable', 'integer', Rule::in(self::RANGES)],
        ];
    }

    /**
     * Number of days the activity chart covers.
     */
    public function range(): int
    {
        return (int) ($this->validated('range') ?? self::DEFAULT_RANGE);
    }
}
