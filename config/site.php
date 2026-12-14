<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Public Site Information
    |--------------------------------------------------------------------------
    |
    | Branding and contact details shown in the navbar and footer. These are
    | shared with every Inertia page through HandleInertiaRequests.
    |
    */

    'name' => env('SITE_NAME', 'FNF Tourism Service'),

    'tagline' => env('SITE_TAGLINE', 'Tour & Travel Agency'),

    'logo' => 'images/logo-mark.png',

    'description' => 'Your trusted travel partner for hassle-free and memorable journeys across Bangladesh and around the world.',

    'phone' => env('SITE_PHONE', '+880 1712-345679'),

    'email' => env('SITE_EMAIL', 'info@fnftourismservice.com'),

    'address' => [
        'House 12, Road 5, Dhanmondi',
        'Dhaka - 1205, Bangladesh',
    ],

    'whatsapp' => env('SITE_WHATSAPP', '+880 1712-345679'),

    'office_hours' => [
        ['days' => 'Saturday - Thursday', 'hours' => '9:00 AM - 8:00 PM'],
        ['days' => 'Friday', 'hours' => 'Closed'],
    ],

    // Any Google Maps "Embed a map" URL works here.
    'map_embed_url' => env(
        'SITE_MAP_EMBED_URL',
        'https://maps.google.com/maps?q=Road%205%2C%20Dhanmondi%2C%20Dhaka%201205&z=15&output=embed',
    ),

    /*
    | Default social links, used until an admin manages them under Contact Info.
    | Each: name, icon (a key from UpdateContactSettingsRequest::SOCIAL_ICONS), url, is_active.
    */
    'socials' => array_values(array_filter([
        ['name' => 'Facebook', 'icon' => 'facebook', 'url' => env('SITE_FACEBOOK_URL'), 'is_active' => true],
        ['name' => 'Instagram', 'icon' => 'instagram', 'url' => env('SITE_INSTAGRAM_URL'), 'is_active' => true],
        ['name' => 'YouTube', 'icon' => 'youtube', 'url' => env('SITE_YOUTUBE_URL'), 'is_active' => true],
        ['name' => 'LinkedIn', 'icon' => 'linkedin', 'url' => env('SITE_LINKEDIN_URL'), 'is_active' => true],
    ], fn (array $social): bool => filled($social['url']) && $social['url'] !== '#')),

];
