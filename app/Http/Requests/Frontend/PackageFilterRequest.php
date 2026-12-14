<?php

namespace App\Http\Requests\Frontend;

use App\Models\TourType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PackageFilterRequest extends FormRequest
{
    /**
     * Send invalid filters back to the unfiltered list instead of the previous URL.
     *
     * @var string
     */
    protected $redirectRoute = 'packages.index';

    /**
     * Anyone can browse the packages.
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
            'destination' => trim((string) $this->query('destination')) ?: null,
            'tour_type' => $this->query('tour_type') ?: null,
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
            'destination' => ['nullable', 'string', 'max:100'],
            'tour_type' => ['nullable', 'string', Rule::exists(TourType::class, 'slug')],
        ];
    }

    /**
     * The search filters, with empty values left out.
     *
     * @return array{destination?: string, tour_type?: string}
     */
    public function filters(): array
    {
        return array_filter($this->validated(), fn (mixed $value) => $value !== null);
    }
}
