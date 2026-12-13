export const mainNavigation = [
    { label: 'Home', href: '/' },
    { label: 'Packages', href: '/#packages' },
    { label: 'Destinations', href: '/#destinations' },
    {
        label: 'Services',
        href: '/#services',
        children: [
            { label: 'Tour Packages', href: '/#services' },
            { label: 'Hotel Booking', href: '/#services' },
            { label: 'Transport / Car Rental', href: '/#services' },
            { label: 'Visa Assistance', href: '/#services' },
            { label: 'Group Tour', href: '/#services' },
            { label: 'Corporate Tour', href: '/#services' },
        ],
    },
    { label: 'Blog', href: '/#blog' },
    { label: 'About', href: '/#about' },
    { label: 'Contact', href: '/contact' },
];

export const footerQuickLinks = [
    { label: 'Home', href: '/' },
    { label: 'Packages', href: '/#packages' },
    { label: 'Destinations', href: '/#destinations' },
    { label: 'About Us', href: '/#about' },
    { label: 'Contact', href: '/contact' },
];

export const footerServiceLinks = [
    { label: 'Tour Packages', href: '/#services' },
    { label: 'Hotel Booking', href: '/#services' },
    { label: 'Transport', href: '/#services' },
    { label: 'Visa Assistance', href: '/#services' },
    { label: 'Group Tour', href: '/#services' },
];
