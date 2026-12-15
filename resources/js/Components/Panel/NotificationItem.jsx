import { forwardRef } from 'react';
import { Link } from '@inertiajs/react';
import { Bell, CalendarCheck, FileCheck2, Mail, MessageCircle } from 'lucide-react';
import { cn } from '@/Utils/format';

const kindIcons = {
    contact_message: Mail,
    booking: CalendarCheck,
    comment: MessageCircle,
    visa_application: FileCheck2,
};

/**
 * One notification row. Clicking opens it: the server marks it as read and redirects to what it is about.
 */
const NotificationItem = forwardRef(function NotificationItem({ notification, compact = false, className, ...props }, ref) {
    const Icon = kindIcons[notification.kind] ?? Bell;

    return (
        <Link
            ref={ref}
            href={`/admin/notifications/${notification.id}`}
            className={cn(
                'flex gap-3 transition-colors hover:bg-gray-50',
                compact ? 'px-4 py-3' : 'px-5 py-4 sm:px-6',
                notification.is_unread && 'bg-brand-50/40',
                className,
            )}
            {...props}
        >
            <span
                className={cn(
                    'grid shrink-0 place-items-center rounded-full',
                    compact ? 'size-8' : 'size-10',
                    notification.is_unread ? 'bg-brand-100 text-brand-700' : 'bg-gray-100 text-gray-500',
                )}
            >
                <Icon className={compact ? 'size-4' : 'size-[18px]'} />
            </span>
            <span className="min-w-0 flex-1">
                <span className={cn('block text-sm text-ink', notification.is_unread ? 'font-semibold' : 'font-medium')}>
                    {notification.title}
                </span>
                {notification.body && (
                    <span className={cn('mt-0.5 block text-xs text-gray-500', compact ? 'line-clamp-1' : 'line-clamp-2')}>
                        {notification.body}
                    </span>
                )}
                <span className="mt-1 block text-[11px] text-gray-400" title={notification.time_full}>
                    {notification.time}
                </span>
            </span>
            {notification.is_unread && (
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-500" aria-label="Unread" />
            )}
        </Link>
    );
});

export default NotificationItem;
