<?php

namespace App\Http\Requests\Admin;

use App\Models\Setting;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Validation\Rule;

/**
 * The SMTP server the website sends its emails through.
 */
class UpdateMailSettingsRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * Trim the text before validating; the password is kept exactly as typed.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'host' => strtolower(trim((string) $this->input('host'))),
            'username' => trim((string) $this->input('username')) ?: null,
            'from_address' => strtolower(trim((string) $this->input('from_address'))),
            'from_name' => trim((string) $this->input('from_name')),
            'password' => (string) $this->input('password') === '' ? null : (string) $this->input('password'),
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
            'host' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/'],
            'port' => ['required', 'integer', 'between:1,65535'],
            'encryption' => ['required', Rule::in(Setting::MAIL_ENCRYPTIONS)],
            'username' => ['nullable', 'string', 'max:255'],
            'password' => ['nullable', 'string', 'max:255'],
            'remove_password' => ['boolean'],
            'from_address' => ['required', 'email', 'max:255'],
            'from_name' => ['required', 'string', 'max:100'],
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
            'host.required' => 'Enter the mail server, e.g. smtp.gmail.com.',
            'host.regex' => 'Enter only the server name, e.g. smtp.gmail.com (no http:// or spaces).',
            'port.between' => 'The port is a number like 587 or 465.',
            'from_address.required' => 'Enter the address emails are sent from.',
            'from_name.required' => 'Enter the name emails are sent from.',
        ];
    }

    /**
     * The settings ready to save. An empty password keeps the saved one; the password is stored encrypted.
     *
     * @return array{host: string, port: int, encryption: string, username: ?string, password: ?string, from_address: string, from_name: string}
     */
    public function mailSettings(): array
    {
        $validated = $this->validated();
        $password = $validated['password'] !== null
            ? Crypt::encryptString($validated['password'])
            : (Setting::get(Setting::MAIL)['password'] ?? null);

        return [
            'host' => $validated['host'],
            'port' => (int) $validated['port'],
            'encryption' => $validated['encryption'],
            'username' => $validated['username'],
            'password' => $this->boolean('remove_password') ? null : $password,
            'from_address' => $validated['from_address'],
            'from_name' => $validated['from_name'],
        ];
    }
}
