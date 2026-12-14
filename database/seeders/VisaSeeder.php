<?php

namespace Database\Seeders;

use App\Models\Visa;
use Database\Seeders\Concerns\StoresSeedImages;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class VisaSeeder extends Seeder
{
    use StoresSeedImages;

    /**
     * Documents most tourist visas ask Bangladeshi travelers for.
     *
     * @var array<int, array{title: string, points: array<int, string>}>
     */
    private const array COMMON_REQUIREMENTS = [
        [
            'title' => 'Passport',
            'points' => [
                'Original passport valid for at least 6 months after the travel date.',
                'At least two blank pages for the visa stamp.',
                'Copies of all previous passports and visas, if any.',
            ],
        ],
        [
            'title' => 'Photographs',
            'points' => ['Two recent colour photos (35 × 45 mm) with a white background.'],
        ],
        [
            'title' => 'Financial documents',
            'points' => [
                'Bank statement of the last 6 months with a bank solvency certificate.',
                'Latest income tax certificate (TIN), if available.',
            ],
        ],
        [
            'title' => 'Professional documents',
            'points' => [
                'Job holders: NOC and leave letter from the employer, with the last 3 months\' pay slips.',
                'Business owners: trade licence copy (English translation) and company bank statement.',
                'Students: student ID and a letter from the institution.',
            ],
        ],
        [
            'title' => 'Travel documents',
            'points' => ['Air ticket booking and hotel reservation.', 'Travel itinerary for the whole stay.'],
        ],
    ];

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $visas = [
            ['country' => 'Nepal', 'price' => 3500, 'processing_time' => 'On arrival / 3 working days', 'validity' => '15–90 days', 'image' => 'destinations/nepal.jpg'],
            ['country' => 'Sri Lanka', 'price' => 4500, 'processing_time' => '3–5 working days', 'validity' => '30 days'],
            ['country' => 'Indonesia', 'price' => 13000, 'processing_time' => '5–7 working days', 'validity' => '30 days'],
            ['country' => 'Thailand', 'price' => 9500, 'processing_time' => '7–10 working days', 'validity' => '60 days'],
            ['country' => 'Malaysia', 'price' => 8000, 'processing_time' => '5–7 working days', 'validity' => '30 days'],
            ['country' => 'Canada', 'price' => 35000, 'processing_time' => '30–60 working days', 'validity' => 'Up to 10 years', 'entry_type' => 'Multiple entry'],
        ];

        foreach ($visas as $order => $visa) {
            Visa::query()->updateOrCreate(
                ['country' => $visa['country'], 'visa_type' => 'Tourist Visa'],
                [
                    'slug' => Str::slug("{$visa['country']} tourist visa"),
                    'price' => $visa['price'],
                    'price_note' => 'Visa Fee + Service Charge',
                    'processing_time' => $visa['processing_time'],
                    'validity' => $visa['validity'],
                    'entry_type' => $visa['entry_type'] ?? 'Single entry',
                    'image' => isset($visa['image']) ? $this->storeSeedImage($visa['image']) : null,
                    'overview' => "Planning a holiday in {$visa['country']}? Our visa team checks your papers, fills in the application and keeps you updated until your passport is back with the visa.",
                    'requirements' => self::COMMON_REQUIREMENTS,
                    'notes' => "## Good to know\n\n- Processing times are set by the embassy and can be longer in busy seasons.\n- The visa fee is not refundable if the application is refused.\n- Bring the original documents when you visit our office.",
                    'is_published' => true,
                    'sort_order' => $order + 1,
                ],
            );
        }
    }
}
