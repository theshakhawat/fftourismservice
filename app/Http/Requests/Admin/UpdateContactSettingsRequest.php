<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateContactSettingsRequest extends FormRequest
{
    /**
     * Icons an admin can pick for a social link; the website has a matching icon for each.
     *
     * @var array<int, string>
     */
    public const array SOCIAL_ICONS = ['facebook', 'instagram', 'youtube', 'linkedin', 'x', 'tiktok', 'whatsapp', 'telegram', 'pinterest', 'website'];

    /**
     * Most social links that can be added.
     */
    public const int MAX_SOCIALS = 10;

    /**
     * Google Maps embed links accepted for the map iframe.
     */
    public const string MAP_URL_PATTERN = '#^https://(www\.)?google\.com/maps/embed\?|^https://maps\.google\.com/maps\?.*output=embed#i';

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * Trim everything, drop empty address lines, and accept a pasted <iframe> for the map.
     */
    protected function prepareForValidation(): void
    {
        $map = self::mapUrlFrom($this->input('map_embed_url'));

        $this->merge([
            'phone' => trim((string) $this->input('phone')),
            'whatsapp' => trim((string) $this->input('whatsapp')) ?: null,
            'email' => strtolower(trim((string) $this->input('email'))),
            'address' => collect((array) $this->input('address'))
                ->map(fn ($line) => trim((string) $line))
                ->filter()
                ->values()
                ->all(),
            'office_hours' => collect((array) $this->input('office_hours'))
                ->map(fn ($slot) => [
                    'days' => trim((string) ($slot['days'] ?? '')),
                    'hours' => trim((string) ($slot['hours'] ?? '')),
                ])
                ->values()
                ->all(),
            'map_embed_url' => $map,
            'socials' => collect((array) $this->input('socials'))
                ->map(fn ($social) => is_array($social) ? [
                    'name' => trim((string) ($social['name'] ?? '')),
                    'icon' => (string) ($social['icon'] ?? ''),
                    'url' => trim((string) ($social['url'] ?? '')),
                    'is_active' => filter_var($social['is_active'] ?? false, FILTER_VALIDATE_BOOLEAN),
                ] : $social)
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
            'phone' => ['required', 'string', 'regex:/^[0-9+\-\s()]{6,20}$/'],
            'whatsapp' => ['nullable', 'string', 'regex:/^[0-9+\-\s()]{6,20}$/'],
            'email' => ['required', 'email', 'max:255'],
            'address' => ['required', 'array', 'min:1', 'max:3'],
            'address.*' => ['string', 'max:120'],
            'office_hours' => ['required', 'array', 'min:1', 'max:7'],
            'office_hours.*.days' => ['required', 'string', 'max:60'],
            'office_hours.*.hours' => ['required', 'string', 'max:60'],
            'map_embed_url' => ['nullable', 'url:https', 'max:2000', 'regex:'.self::MAP_URL_PATTERN],
            'socials' => ['array', 'max:'.self::MAX_SOCIALS],
            'socials.*' => ['array:name,icon,url,is_active'],
            'socials.*.name' => ['required', 'string', 'max:40'],
            'socials.*.icon' => ['required', Rule::in(self::SOCIAL_ICONS)],
            'socials.*.url' => ['required', 'url:https', 'max:255'],
            'socials.*.is_active' => ['required', 'boolean'],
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
            'phone.regex' => 'Please enter a valid phone number.',
            'whatsapp.regex' => 'Please enter a valid WhatsApp number.',
            'address.required' => 'Please enter the office address.',
            'office_hours.*.days.required' => 'Enter the days, e.g. "Saturday - Thursday".',
            'office_hours.*.hours.required' => 'Enter the hours, e.g. "9:00 AM - 8:00 PM" or "Closed".',
            'map_embed_url.regex' => 'Paste the link from Google Maps → Share → Embed a map.',
            'map_embed_url.url' => 'Paste the link from Google Maps → Share → Embed a map.',
            'socials.max' => 'You can add up to '.self::MAX_SOCIALS.' social links.',
            'socials.*.name.required' => 'Give this link a name, e.g. "Facebook".',
            'socials.*.icon.required' => 'Pick an icon.',
            'socials.*.icon.in' => 'Pick an icon from the list.',
            'socials.*.url.required' => 'Enter the link.',
            'socials.*.url.url' => 'Enter a full link starting with https://',
        ];
    }

    /**
     * The map link from either a pasted Google Maps <iframe> code or the link itself; null when empty.
     */
    public static function mapUrlFrom(mixed $value): ?string
    {
        $map = trim((string) $value);

        if (preg_match('/<iframe[^>]+src=["\']([^"\']+)["\']/i', $map, $matches)) {
            $map = html_entity_decode($matches[1]);
        }

        return $map === '' ? null : $map;
    }

    /**
     * The validated contact details, ready to store.
     *
     * @return array<string, mixed>
     */
    public function contactDetails(): array
    {
        return $this->safe()->only(['phone', 'whatsapp', 'email', 'address', 'office_hours', 'map_embed_url', 'socials']);
    }
}
