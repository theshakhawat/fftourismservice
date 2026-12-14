<?php

namespace App\Http\Requests\Admin;

use App\Rules\BangladeshiPhone;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

/**
 * The "Call for visa information" phone list shown on every visa page.
 */
class UpdateVisaContactsRequest extends FormRequest
{
    public const int MAX_CONTACTS = 10;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * Tidy the text before validating.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'contacts' => collect((array) $this->input('contacts'))
                ->map(fn (mixed $contact): mixed => is_array($contact) ? [
                    'name' => Str::squish((string) ($contact['name'] ?? '')),
                    'phone' => Str::squish((string) ($contact['phone'] ?? '')),
                ] : $contact)
                ->values()
                ->all(),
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
            'contacts' => ['present', 'array', 'max:'.self::MAX_CONTACTS],
            'contacts.*' => ['array:name,phone'],
            'contacts.*.name' => ['required', 'string', 'max:60'],
            'contacts.*.phone' => ['required', 'string', new BangladeshiPhone],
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
            'contacts.max' => 'You can add up to '.self::MAX_CONTACTS.' people.',
            'contacts.*.name.required' => 'Enter a name.',
            'contacts.*.phone.required' => 'Enter a phone number.',
        ];
    }
}
