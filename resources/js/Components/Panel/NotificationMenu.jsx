import { Link, router, usePage } from '@inertiajs/react';
import { CloseButton, Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import { Bell, BellOff, CheckCheck } from 'lucide-react';
import NotificationItem from '@/Components/Panel/NotificationItem';

/** Bell in the admin top bar: newest notifications, "mark all as read" and a link to all of them. */
export default function NotificationMenu() {
    const { notifications } = usePage().props;

    if (!notifications) {
        return null;
    }

    const { unread = 0, latest = [] } = notifications;

    function markAllAsRead() {
        router.post('/admin/notifications/read-all', {}, { preserveScroll: true, preserveState: true });
    }

    return (
        <Popover className="relative">
            <PopoverButton
                className="relative grid size-9 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 data-open:bg-gray-100 data-open:text-ink"
                aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
            >
                <Bell className="size-[18px]" />
                {unread > 0 && (
                    <span className="absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[9px] leading-4 font-bold text-white ring-2 ring-white">
                        {unread > 9 ? '9+' : unread}
                    </span>
                )}
            </PopoverButton>

            <PopoverPanel
                anchor="bottom end"
                transition
                className="z-50 w-[22rem] max-w-[calc(100vw-1.5rem)] rounded-xl bg-white shadow-float ring-1 ring-black/5 [--anchor-gap:10px] transition duration-150 ease-out focus:outline-none data-closed:scale-95 data-closed:opacity-0"
            >
                <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
                    <p className="text-sm font-semibold text-ink">
                        Notifications
                        {unread > 0 && (
                            <span className="ml-2 rounded-full bg-red-50 px-1.5 py-0.5 text-[11px] font-semibold text-red-600">
                                {unread} new
                            </span>
                        )}
                    </p>
                    {unread > 0 && (
                        <button
                            type="button"
                            onClick={markAllAsRead}
                            className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-50"
                        >
                            <CheckCheck className="size-3.5" /> Mark all as read
                        </button>
                    )}
                </div>

                {latest.length === 0 ? (
                    <div className="flex flex-col items-center px-4 py-10 text-center">
                        <BellOff className="size-7 text-gray-300" />
                        <p className="mt-2 text-sm font-medium text-ink">No notifications yet</p>
                        <p className="text-xs text-gray-500">You'll be notified when someone contacts you.</p>
                    </div>
                ) : (
                    <ul className="max-h-[22rem] divide-y divide-gray-100 overflow-y-auto">
                        {latest.map((notification) => (
                            <li key={notification.id}>
                                <CloseButton as={NotificationItem} notification={notification} compact />
                            </li>
                        ))}
                    </ul>
                )}

                <div className="border-t border-gray-100 p-1.5">
                    <CloseButton
                        as={Link}
                        href="/admin/notifications"
                        className="block rounded-lg px-3 py-2 text-center text-sm font-semibold text-brand-700 hover:bg-brand-50"
                    >
                        See all notifications
                    </CloseButton>
                </div>
            </PopoverPanel>
        </Popover>
    );
}
