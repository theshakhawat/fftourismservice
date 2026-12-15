<?php

namespace App\Http\Requests\Admin;

use App\Models\User;
use App\Rules\BangladeshiPhone;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

/**
 * A traveler account added or edited by an admin. The password is required for a new
 * account; when editing, leaving it empty keeps the current one.
 */
class StoreTravelerRequest extends FormRequest
{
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
            'name' => Str::squish((string) $this->input('name')),
            'email' => Str::lower(trim((string) $this->input('email'))),
            'phone' => trim((string) $this->input('phone')) ?: null,
            'password' => (string) $this->input('password') === '' ? null : $this->input('password'),
        ]);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $traveler = $this->route('traveler');

        return [
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique(User::class)->ignore($traveler)],
            'phone' => ['nullable', 'string', new BangladeshiPhone],
            'password' => [$traveler ? 'nullable' : 'required', 'string', Password::defaults()],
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
            'email.unique' => 'Another account already uses this email.',
            'password.required' => 'Set a password the traveler can sign in with.',
        ];
    }

    /**
     * The account details ready to save; the password only when one was typed.
     *
     * @return array{name: string, email: string, phone: ?string, password?: string}
     */
    public function account(): array
    {
        $validated = $this->validated();

        return array_filter([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'password' => $validated['password'] ?? null,
        ], fn (mixed $value, string $key): bool => $key !== 'password' || $value !== null, ARRAY_FILTER_USE_BOTH);
    }
}
