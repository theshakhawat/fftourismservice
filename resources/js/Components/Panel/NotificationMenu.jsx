import { usePage } from '@inertiajs/react';
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import { Bell, Inbox } from 'lucide-react';
import Avatar from '@/Components/Panel/Avatar';

/** Bell in the admin top bar listing the newest unread contact messages. */
export default function NotificationMenu() {
    const { notifications } = usePage().props;

    if (!notifications) {
        return null;
    }

    const { unread, latest } = notifications;

    return (
        <Popover className="relative">
            <PopoverButton
                className="relative grid size-9 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 data-open:bg-gray-100 data-open:text-ink"
                aria-label={unread > 0 ? `${unread} unread messages` : 'No unread messages'}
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
                className="z-50 w-80 rounded-xl bg-white shadow-float ring-1 ring-black/5 [--anchor-gap:10px] transition duration-150 ease-out focus:outline-none data-closed:scale-95 data-closed:opacity-0"
            >
                <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                    <p className="text-sm font-semibold text-ink">Notifications</p>
                    {unread > 0 && (
                        <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                            {unread} unread
                        </span>
                    )}
                </div>

                {latest.length === 0 ? (
                    <div className="flex flex-col items-center px-4 py-8 text-center">
                        <Inbox className="size-7 text-gray-300" />
                        <p className="mt-2 text-sm font-medium text-ink">You're all caught up</p>
                        <p className="text-xs text-gray-500">New contact messages will appear here.</p>
                    </div>
                ) : (
                    <ul className="max-h-80 divide-y divide-gray-100 overflow-y-auto">
                        {latest.map((message) => (
                            <li key={message.id} className="flex gap-3 px-4 py-3">
                                <Avatar name={message.name} className="size-8 text-[10px]" />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm text-ink">
                                        <span className="font-semibold">{message.name}</span> sent a message
                                    </p>
                                    <p className="truncate text-xs text-gray-500">
                                        {message.subject} · {message.received}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </PopoverPanel>
        </Popover>
    );
}
