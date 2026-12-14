<?php

namespace App\Http\Requests\Frontend;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class VisaFilterRequest extends FormRequest
{
    /**
     * Send invalid filters back to the unfiltered list instead of the previous URL.
     *
     * @var string
     */
    protected $redirectRoute = 'visas.index';

    /**
     * Anyone can browse the visas.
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
            'type' => trim((string) $this->query('type')) ?: null,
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
            'type' => ['nullable', 'string', 'max:60'],
        ];
    }

    /**
     * The filters in use, with empty values left out.
     *
     * @return array{search?: string, type?: string}
     */
    public function filters(): array
    {
        return array_filter($this->validated(), fn (mixed $value) => $value !== null);
    }
}
