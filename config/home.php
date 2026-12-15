<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Home Page
    |--------------------------------------------------------------------------
    |
    | Default content of the home page. Admins can change all of it from
    | Admin → Website → Home Page; the saved content is stored in the settings
    | table and replaces these defaults. Links are a site path like "/packages",
    | an anchor like "/#services" or a full https:// link.
    |
    */

    'hero' => [
        'badge' => 'Explore the World with Us',
        'title' => 'Discover Amazing Destinations',
        'description' => 'Plan your next adventure with our best tour packages, expert guidance and hassle-free travel support.',
        // Uploaded banner photo on the public disk; null shows the default photo below.
        'image' => null,
        'primary_label' => 'Explore Packages',
        'primary_url' => '/packages',
        // The second button is hidden while its link is empty.
        'secondary_label' => 'Watch Video',
        'secondary_url' => '',
    ],

    'default_hero_image' => '/images/hero.jpg',

    'search' => [
        'is_visible' => true,
    ],

    /*
    | The strip of short selling points under the search bar. Icons are keys of
    | UpdateHomeSettingsRequest::ICONS.
    */

    'highlights' => [
        'is_visible' => true,
        'items' => [
            ['icon' => 'plane', 'title' => 'Best Price', 'subtitle' => 'Guaranteed'],
            ['icon' => 'shield', 'title' => 'Safe & Secure', 'subtitle' => 'Booking'],
            ['icon' => 'headset', 'title' => '24/7', 'subtitle' => 'Customer Support'],
            ['icon' => 'award', 'title' => 'Trusted', 'subtitle' => 'Travel Agency'],
        ],
    ],

    /*
    | Sections filled from the catalogue. `count` is how many items they show.
    */

    'destinations' => [
        'is_visible' => true,
        'tag' => 'Top Destinations',
        'title' => 'Popular Destinations',
        'description' => 'Explore our most loved travel spots in Bangladesh and around the world.',
        'count' => 5,
    ],

    'packages' => [
        'is_visible' => true,
        'tag' => 'Featured Packages',
        'title' => 'Our Tour Packages',
        'description' => 'Handpicked tours for every kind of traveler.',
        'count' => 4,
    ],

    'services' => [
        'is_visible' => true,
        'tag' => 'Our Services',
        'title' => 'Complete Travel Solutions',
        'description' => 'Everything you need for a smooth and memorable journey.',
        'count' => 12,
    ],

    'blog' => [
        'is_visible' => true,
        'tag' => 'Travel Blog',
        'title' => 'Travel Tips & Stories',
        'description' => 'Guides, ideas and inspiration for your next journey.',
        'count' => 3,
    ],

    'cta' => [
        'is_visible' => true,
        'title' => 'Ready for Your Next Adventure?',
        'description' => 'Book your dream trip today and create unforgettable memories.',
        'button_label' => 'Book a Tour Now',
        'button_url' => '/packages',
    ],

];
