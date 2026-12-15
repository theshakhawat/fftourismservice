<?php

namespace App\Http\Requests\Admin;

use App\Models\Setting;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Validation\Rule;

/**
 * The SSLCommerz store account the website takes online payments with.
 */
class UpdatePaymentSettingsRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * Trim the store ID; the password is kept exactly as typed.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'store_id' => trim((string) $this->input('store_id')),
            'store_password' => (string) $this->input('store_password') === '' ? null : (string) $this->input('store_password'),
        ]);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $hasSavedPassword = Setting::sslCommerzSettings()['has_password'] ?? false;

        return [
            'enabled' => ['boolean'],
            'mode' => ['required', Rule::in(array_keys(Setting::SSLCOMMERZ_HOSTS))],
            'store_id' => ['required', 'string', 'max:100', 'regex:/^[A-Za-z0-9_.-]+$/'],
            'store_password' => [$hasSavedPassword ? 'nullable' : 'required', 'string', 'max:255'],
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
            'store_id.required' => 'Enter the Store ID SSLCommerz gave you.',
            'store_id.regex' => 'The Store ID has only letters, numbers, dots, dashes or underscores (no spaces).',
            'store_password.required' => 'Enter the Store Password SSLCommerz gave you.',
        ];
    }

    /**
     * The settings ready to save. An empty password keeps the saved one; the password is stored encrypted.
     *
     * @return array{enabled: bool, mode: string, store_id: string, store_password: ?string}
     */
    public function paymentSettings(): array
    {
        $validated = $this->validated();

        return [
            'enabled' => $this->boolean('enabled'),
            'mode' => $validated['mode'],
            'store_id' => $validated['store_id'],
            'store_password' => $validated['store_password'] !== null
                ? Crypt::encryptString($validated['store_password'])
                : (Setting::get(Setting::SSLCOMMERZ)['store_password'] ?? null),
        ];
    }
}
