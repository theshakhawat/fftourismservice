<?php

namespace App\Http\Requests\Frontend;

use App\Models\TourType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SearchTourRequest extends FormRequest
{
    /**
     * Send invalid searches back to a clean home page instead of the previous URL.
     *
     * @var string
     */
    protected $redirectRoute = 'home';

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
     * Whether the visitor submitted at least one package filter.
     */
    public function hasFilters(): bool
    {
        return $this->filled('destination') || $this->filled('tour_type');
    }
}
