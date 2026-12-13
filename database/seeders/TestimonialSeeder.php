<?php

namespace Database\Seeders;

use App\Models\Testimonial;
use Illuminate\Database\Seeder;

class TestimonialSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $testimonials = [
            [
                'name' => 'Nusrat Jahan',
                'location' => 'Dhaka, Bangladesh',
                'avatar' => 'images/testimonials/nusrat-jahan.jpg',
                'message' => 'An amazing experience! The whole trip was well-organized, safe and very enjoyable. Highly recommend FNF Tourism Service!',
            ],
            [
                'name' => 'Tanvir Ahmed',
                'location' => 'Chattogram, Bangladesh',
                'avatar' => 'images/testimonials/tanvir-ahmed.jpg',
                'message' => 'Sajek Valley tour was beyond expectations. Great hotel, friendly guide and everything was on time. Will travel again!',
            ],
            [
                'name' => 'Farhana Rahman',
                'location' => 'Sylhet, Bangladesh',
                'avatar' => 'images/testimonials/farhana-rahman.jpg',
                'message' => 'Our family trip to Nepal was smooth from visa to return flight. The team took care of every little detail.',
            ],
        ];

        foreach ($testimonials as $order => $testimonial) {
            Testimonial::updateOrCreate(
                ['name' => $testimonial['name']],
                [...$testimonial, 'rating' => 5, 'is_published' => true, 'sort_order' => $order + 1],
            );
        }
    }
}
