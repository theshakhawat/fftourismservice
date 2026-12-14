<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Website Footer
    |--------------------------------------------------------------------------
    |
    | Default content of the public footer. Admins can change all of it from
    | Admin → Website → Footer; the saved footer is stored in the settings
    | table and replaces these defaults. The phone, email, address and
    | social links themselves come from Admin → Website → Contact.
    |
    */

    'about' => [
        'description' => 'Your trusted travel partner for hassle-free and memorable journeys across Bangladesh and around the world.',
        'show_socials' => true,
    ],

    /*
    | Link columns. Each link: label, url (a site path like "/blog", an
    | anchor like "/#services" or a full https link), new_tab, is_visible.
    */

    'columns' => [
        [
            'title' => 'Quick Links',
            'is_visible' => true,
            'links' => [
                ['label' => 'Home', 'url' => '/', 'new_tab' => false, 'is_visible' => true],
                ['label' => 'Packages', 'url' => '/packages', 'new_tab' => false, 'is_visible' => true],
                ['label' => 'Destinations', 'url' => '/destinations', 'new_tab' => false, 'is_visible' => true],
                ['label' => 'Blog', 'url' => '/blog', 'new_tab' => false, 'is_visible' => true],
                ['label' => 'About Us', 'url' => '/about', 'new_tab' => false, 'is_visible' => true],
                ['label' => 'Contact', 'url' => '/contact', 'new_tab' => false, 'is_visible' => true],
            ],
        ],
        [
            'title' => 'Our Services',
            'is_visible' => true,
            'links' => [
                ['label' => 'Tour Packages', 'url' => '/#services', 'new_tab' => false, 'is_visible' => true],
                ['label' => 'Hotel Booking', 'url' => '/#services', 'new_tab' => false, 'is_visible' => true],
                ['label' => 'Transport', 'url' => '/#services', 'new_tab' => false, 'is_visible' => true],
                ['label' => 'Visa Assistance', 'url' => '/visa', 'new_tab' => false, 'is_visible' => true],
                ['label' => 'Group Tour', 'url' => '/#services', 'new_tab' => false, 'is_visible' => true],
            ],
        ],
    ],

    'contact' => [
        'is_visible' => true,
        'title' => 'Contact Us',
        'show_phone' => true,
        'show_email' => true,
        'show_address' => true,
    ],

    'newsletter' => [
        'is_visible' => true,
        'title' => 'Newsletter',
        'text' => 'Subscribe for the latest travel deals and updates.',
    ],

    /*
    | Bottom line. {year} becomes the current year and {site} the site name.
    */

    'copyright' => '© {year} {site}. All rights reserved.',

];
