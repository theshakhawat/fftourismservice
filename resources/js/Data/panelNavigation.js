import {
    Bell,
    BookOpenText,
    CalendarCheck,
    Compass,
    Inbox,
    Info,
    KeyRound,
    LayoutDashboard,
    LifeBuoy,
    MapPinned,
    MessageSquareQuote,
    Newspaper,
    Package,
    PhoneCall,
    Settings,
    Sparkles,
    UserRound,
    Users,
} from 'lucide-react';

/**
 * Sidebar links, grouped into sections.
 * `soon: true` marks sections that are planned but not built yet.
 * `badge` names a key in the shared `notifications` prop whose count is shown.
 */

/** Traveler (user) panel. */
export const userNavigation = [
    {
        heading: 'My Account',
        items: [
            { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
            { label: 'Explore Packages', href: '/packages', icon: Compass },
            { label: 'Help & Support', href: '/contact', icon: LifeBuoy },
        ],
    },
];

/** Admin panel. */
export const adminNavigation = [
    {
        heading: 'Overview',
        items: [
            { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
            { label: 'Notifications', href: '/admin/notifications', icon: Bell, badge: 'unread' },
        ],
    },
    {
        heading: 'Catalogue',
        items: [
            { label: 'Tour Packages', href: '/admin/packages', icon: Package },
            { label: 'Destinations', href: '/admin/destinations', icon: MapPinned },
            { label: 'Services', href: '/admin/services', icon: Sparkles, soon: true },
        ],
    },
    {
        heading: 'Content',
        items: [
            { label: 'Blog Posts', href: '/admin/posts', icon: BookOpenText, soon: true },
            { label: 'Testimonials', href: '/admin/testimonials', icon: MessageSquareQuote, soon: true },
        ],
    },
    {
        heading: 'Customers',
        items: [
            { label: 'Bookings', href: '/admin/bookings', icon: CalendarCheck, badge: 'pendingBookings' },
            { label: 'Contacts', href: '/admin/contacts', icon: Inbox, badge: 'unreadContacts' },
            { label: 'Travelers', href: '/admin/users', icon: Users, soon: true },
            { label: 'Subscribers', href: '/admin/subscribers', icon: Newspaper, soon: true },
        ],
    },
    {
        heading: 'Website',
        items: [
            { label: 'About Page', href: '/admin/settings/about', icon: Info },
            { label: 'Contact Info', href: '/admin/settings/contact', icon: PhoneCall },
        ],
    },
    {
        heading: 'Account',
        items: [
            { label: 'My Profile', href: '/admin/profile', icon: UserRound },
            { label: 'Change Password', href: '/admin/password', icon: KeyRound },
            { label: 'Settings', href: '/admin/settings', icon: Settings, soon: true },
        ],
    },
];

/** Links in the admin top-bar account dropdown (log out is always added last). */
export const adminAccountLinks = [
    { label: 'My Profile', href: '/admin/profile', icon: UserRound },
    { label: 'Change Password', href: '/admin/password', icon: KeyRound },
];

/** Panel home pages are only active on exactly their own URL. */
const ROOT_PATHS = ['/admin', '/dashboard'];

/** Whether a sidebar link should be highlighted for the current path (e.g. /admin/contacts/5 → Contacts). */
export function isNavigationItemActive(path, href) {
    return path === href || (!ROOT_PATHS.includes(href) && path.startsWith(`${href}/`));
}

/** Finds the navigation item for the current path (used for breadcrumbs). */
export function findNavigationItem(groups, path) {
    for (const group of groups) {
        const item = group.items.find((entry) => isNavigationItemActive(path, entry.href));

        if (item) {
            return { group, item };
        }
    }

    return null;
}
