import {
    BookOpenText,
    Compass,
    Inbox,
    KeyRound,
    LayoutDashboard,
    LifeBuoy,
    MapPinned,
    MessageSquareQuote,
    Newspaper,
    Package,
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
            { label: 'Explore Packages', href: '/#packages', icon: Compass },
            { label: 'Help & Support', href: '/contact', icon: LifeBuoy },
        ],
    },
];

/** Admin panel. */
export const adminNavigation = [
    {
        heading: 'Overview',
        items: [{ label: 'Dashboard', href: '/admin', icon: LayoutDashboard }],
    },
    {
        heading: 'Catalogue',
        items: [
            { label: 'Tour Packages', href: '/admin/packages', icon: Package, soon: true },
            { label: 'Destinations', href: '/admin/destinations', icon: MapPinned, soon: true },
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
            { label: 'Messages', href: '/admin/messages', icon: Inbox, soon: true, badge: 'unread' },
            { label: 'Travelers', href: '/admin/users', icon: Users, soon: true },
            { label: 'Subscribers', href: '/admin/subscribers', icon: Newspaper, soon: true },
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

/** Finds the navigation item for the current path (used for breadcrumbs). */
export function findNavigationItem(groups, path) {
    for (const group of groups) {
        const item = group.items.find((entry) => entry.href === path);

        if (item) {
            return { group, item };
        }
    }

    return null;
}
