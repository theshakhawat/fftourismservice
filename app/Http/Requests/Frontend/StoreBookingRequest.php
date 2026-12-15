<?php

namespace App\Http\Requests\Frontend;

use App\Http\Requests\Concerns\IdentifiesTraveler;
use App\Models\TourPackage;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

/**
 * Booking a tour. Guests get a traveler account made from their details and are signed in.
 */
class StoreBookingRequest extends FormRequest
{
    use IdentifiesTraveler;

    /**
     * Anyone can book a tour; a guest gets an account.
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
        $this->rememberPageForLogin();

        $this->merge([
            'name' => trim((string) $this->input('name')),
            'email' => strtolower(trim((string) $this->input('email'))),
            'phone' => trim((string) $this->input('phone')),
            'note' => trim((string) $this->input('note')) ?: null,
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
            'travel_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today', 'before:+2 years'],
            'adults' => ['required', 'integer', 'min:1', 'max:30'],
            'children' => ['required', 'integer', 'min:0', 'max:'.$this->tourPackage()->max_children],
            'infants' => ['required', 'integer', 'min:0', 'max:'.$this->tourPackage()->max_infants],
            ...$this->travelerRules(),
            'note' => ['nullable', 'string', 'max:1000'],
            // Honeypot: real visitors never see or fill this field.
            'website' => ['prohibited'],
        ];
    }

    /**
     * The package being booked, from the route.
     */
    private function tourPackage(): TourPackage
    {
        return $this->route('tourPackage');
    }

    /**
     * "This tour takes up to 2 children per booking.", or the given message when none are allowed.
     */
    private function limitMessage(int $max, string $traveler, string $noneAllowed): string
    {
        if ($max === 0) {
            return $noneAllowed;
        }

        return sprintf('This tour takes up to %d %s per booking.', $max, Str::plural($traveler, $max));
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            ...$this->travelerMessages(),
            'travel_date.required' => 'Please choose your travel date.',
            'travel_date.after_or_equal' => 'Please choose today or a later date.',
            'travel_date.before' => 'Please choose a date within the next two years.',
            'adults.min' => 'At least one adult must travel.',
            'children.max' => $this->limitMessage($this->tourPackage()->max_children, 'child', 'This tour is for adults only.'),
            'infants.max' => $this->limitMessage($this->tourPackage()->max_infants, 'infant', 'Infants cannot join this tour.'),
            'phone.required' => 'We need a phone number to confirm your booking.',
        ];
    }
}
