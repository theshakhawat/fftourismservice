import {
    Bell,
    BookOpenText,
    CalendarCheck,
    Compass,
    CreditCard,
    FileCheck2,
    FolderOpen,
    House,
    Inbox,
    Info,
    KeyRound,
    LayoutDashboard,
    LifeBuoy,
    Mail,
    MapPinned,
    Menu,
    MessageSquareQuote,
    MessagesSquare,
    Newspaper,
    Package,
    PanelBottom,
    PhoneCall,
    Settings,
    Sparkles,
    Stamp,
    Tags,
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
            { label: 'My Bookings', href: '/dashboard/bookings', icon: CalendarCheck },
            { label: 'Visa Applications', href: '/dashboard/visa-applications', icon: FileCheck2 },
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
            { label: 'Tour Types', href: '/admin/tour-types', icon: Tags },
            { label: 'Destinations', href: '/admin/destinations', icon: MapPinned },
            { label: 'Services', href: '/admin/services', icon: Sparkles },
            { label: 'Visa Services', href: '/admin/visas', icon: Stamp },
        ],
    },
    {
        heading: 'Content',
        items: [
            { label: 'Blog Posts', href: '/admin/posts', icon: BookOpenText },
            { label: 'Blog Categories', href: '/admin/blog-categories', icon: FolderOpen },
            { label: 'Comments', href: '/admin/comments', icon: MessagesSquare },
            { label: 'Testimonials', href: '/admin/testimonials', icon: MessageSquareQuote },
        ],
    },
    {
        heading: 'Customers',
        items: [
            { label: 'Bookings', href: '/admin/bookings', icon: CalendarCheck, badge: 'pendingBookings' },
            { label: 'Visa Applications', href: '/admin/visa-applications', icon: FileCheck2, badge: 'pendingVisaApplications' },
            { label: 'Contacts', href: '/admin/contacts', icon: Inbox, badge: 'unreadContacts' },
            { label: 'Travelers', href: '/admin/travelers', icon: Users },
            { label: 'Subscribers', href: '/admin/subscribers', icon: Newspaper },
        ],
    },
    {
        heading: 'Website',
        items: [
            { label: 'Home Page', href: '/admin/settings/home', icon: House },
            { label: 'Navigation', href: '/admin/settings/navigation', icon: Menu },
            { label: 'Footer', href: '/admin/settings/footer', icon: PanelBottom },
            { label: 'About Page', href: '/admin/settings/about', icon: Info },
            { label: 'Contact Info', href: '/admin/settings/contact', icon: PhoneCall },
        ],
    },
    {
        heading: 'Settings',
        items: [
            { label: 'General', href: '/admin/settings/general', icon: Settings },
            { label: 'Mail Settings', href: '/admin/settings/mail', icon: Mail },
            { label: 'Payment Gateway', href: '/admin/settings/payment', icon: CreditCard },
        ],
    },
    {
        heading: 'Account',
        items: [
            { label: 'My Profile', href: '/admin/profile', icon: UserRound },
            { label: 'Change Password', href: '/admin/password', icon: KeyRound },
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
