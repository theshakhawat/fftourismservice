<?php

namespace App\Http\Requests\Frontend;

use App\Models\TourType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SearchTourRequest extends FormRequest
{
    /**
     * Send invalid searches to a clean search page instead of the previous URL.
     *
     * @var string
     */
    protected $redirectRoute = 'search';

    /**
     * Trim the search text before validating.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'destination' => trim((string) $this->query('destination')) ?: null,
            'tour_type' => trim((string) $this->query('tour_type')) ?: null,
            'travel_date' => trim((string) $this->query('travel_date')) ?: null,
        ]);
    }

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
            'destination' => ['nullable', 'string', 'max:100'],
            'travel_date' => ['nullable', 'date', 'after_or_equal:today'],
            'travelers' => ['nullable', 'integer', 'min:1', 'max:50'],
            'tour_type' => ['nullable', 'string', Rule::exists(TourType::class, 'slug')],
        ];
    }

    /**
     * The search in use, with empty values left out.
     *
     * @return array{destination?: string, travel_date?: string, travelers?: int, tour_type?: string}
     */
    public function filters(): array
    {
        return array_filter($this->validated(), fn (mixed $value): bool => $value !== null && $value !== '');
    }
}
