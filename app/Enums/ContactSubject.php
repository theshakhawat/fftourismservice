<?php

namespace App\Enums;

enum ContactSubject: string
{
    case General = 'general';
    case TourPackage = 'tour_package';
    case HotelBooking = 'hotel_booking';
    case VisaAssistance = 'visa_assistance';
    case CorporateTour = 'corporate_tour';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::General => 'General Inquiry',
            self::TourPackage => 'Tour Package',
            self::HotelBooking => 'Hotel Booking',
            self::VisaAssistance => 'Visa Assistance',
            self::CorporateTour => 'Corporate / Group Tour',
            self::Other => 'Something Else',
        };
    }

    /**
     * Options for select inputs on the frontend.
     *
     * @return array<int, array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $subject) => ['value' => $subject->value, 'label' => $subject->label()],
            self::cases(),
        );
    }
}
