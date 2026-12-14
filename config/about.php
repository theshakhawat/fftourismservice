<?php

return [

    /*
    |--------------------------------------------------------------------------
    | About Page
    |--------------------------------------------------------------------------
    |
    | Default content of the public /about page. Admins can change every part
    | of it from Admin → Website → About Page; saved values are stored in the
    | settings table and replace these defaults section by section.
    |
    | Images are paths on the "public" disk, or null for the built-in look.
    |
    */

    'hero' => [
        'title' => 'About Us',
        'subtitle' => 'We plan tours, hotels, transport and visas so you can simply enjoy the journey.',
        'image' => null,
    ],

    'story' => [
        'enabled' => true,
        'tag' => 'Who We Are',
        'heading' => 'Your trusted travel partner in Bangladesh',
        'body' => "FNF Tourism Service is a tour and travel agency based in Dhaka. We help families, friends, couples and companies travel across Bangladesh and abroad without the hassle of planning every detail themselves.\n\nFrom the beaches of Cox's Bazar and the hills of Sajek to Nepal and beyond, we put together complete trips: transport, hotels, meals, local guides and the paperwork in between. You choose where you want to go, and we take care of the rest.",
        'image' => null,
    ],

    'stats' => [
        'enabled' => true,
        'items' => [
            ['value' => '10+', 'label' => 'Years of experience'],
            ['value' => '5,000+', 'label' => 'Happy travelers'],
            ['value' => '50+', 'label' => 'Destinations'],
            ['value' => '24/7', 'label' => 'Travel support'],
        ],
    ],

    'services' => [
        'enabled' => true,
        'heading' => 'What we do',
        'intro' => 'Everything you need for a trip, arranged by one team.',
        'items' => [
            ['icon' => 'map', 'title' => 'Tour packages', 'description' => 'Ready-made trips with transport, hotels and meals, for every budget.'],
            ['icon' => 'hotel', 'title' => 'Hotel booking', 'description' => 'Hand-picked hotels and resorts at the best available prices.'],
            ['icon' => 'bus', 'title' => 'Transport & car rental', 'description' => 'AC buses, cars and micro-buses with experienced drivers.'],
            ['icon' => 'passport', 'title' => 'Visa assistance', 'description' => 'Help with documents and applications for popular countries.'],
            ['icon' => 'users', 'title' => 'Group tours', 'description' => 'Trips for families, friends, schools and clubs of any size.'],
            ['icon' => 'briefcase', 'title' => 'Corporate tours', 'description' => 'Team outings, retreats and events planned end to end.'],
        ],
    ],

    'steps' => [
        'enabled' => true,
        'heading' => 'How it works',
        'intro' => 'Booking a trip with us takes only a few minutes.',
        'items' => [
            ['title' => 'Choose a package', 'description' => 'Browse our tours and pick the destination and dates that suit you.'],
            ['title' => 'Send a request', 'description' => 'Tell us how many people are travelling. No payment is needed yet.'],
            ['title' => 'We confirm', 'description' => 'Our team calls you to confirm availability, price and the plan.'],
            ['title' => 'Enjoy your trip', 'description' => 'Travel with peace of mind. We are a phone call away the whole time.'],
        ],
    ],

    'mission' => [
        'enabled' => true,
        'mission' => 'To make travel simple, safe and affordable for everyone, with honest prices and caring service from the first call to the trip home.',
        'vision' => 'To be the most trusted travel agency in Bangladesh, known for memorable journeys and travelers who come back again and again.',
    ],

    'why' => [
        'enabled' => true,
        'heading' => 'Why travel with us',
        'items' => [
            'Clear prices with no hidden charges',
            'Experienced local guides',
            'Comfortable hotels and transport',
            'Flexible plans for families and groups',
            'Support before, during and after your trip',
            'Thousands of happy travelers',
        ],
    ],

    'cta' => [
        'enabled' => true,
        'heading' => 'Ready for your next adventure?',
        'text' => 'Tell us where you want to go and we will plan the rest.',
        'button_label' => 'Contact Us',
        'button_url' => '/contact',
    ],

];
