import { Head, router } from '@inertiajs/react';
import { BellOff, CheckCheck } from 'lucide-react';
import FilterTabs from '@/Components/Panel/FilterTabs';
import NotificationItem from '@/Components/Panel/NotificationItem';
import PageTitle from '@/Components/Panel/PageTitle';
import Pagination from '@/Components/Panel/Pagination';
import AdminLayout from '@/Layouts/AdminLayout';

export default function Notifications({ items, filter, counts }) {
    const tabs = [
        { value: 'all', label: 'All', count: counts.all, href: '/admin/notifications' },
        { value: 'unread', label: 'Unread', count: counts.unread, href: '/admin/notifications?filter=unread' },
    ];

    function markAllAsRead() {
        router.post('/admin/notifications/read-all', {}, { preserveScroll: true });
    }

    return (
        <>
            <Head title="Notifications" />

            <PageTitle
                title="Notifications"
                description="Everything that has happened on the website that needs your attention."
                actions={
                    counts.unread > 0 && (
                        <button
                            type="button"
                            onClick={markAllAsRead}
                            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50"
                        >
                            <CheckCheck className="size-4 text-brand-600" /> Mark all as read
                        </button>
                    )
                }
            />

            <section className="rounded-2xl border border-gray-200/80 bg-white shadow-xs">
                <div className="border-b border-gray-100 px-5 pt-2 sm:px-6">
                    <FilterTabs tabs={tabs} active={filter} label="Filter notifications" />
                </div>

                {items.data.length === 0 ? (
                    <div className="flex flex-col items-center px-6 py-16 text-center">
                        <span className="grid size-14 place-items-center rounded-full bg-gray-100 text-gray-400">
                            <BellOff className="size-7" />
                        </span>
                        <h3 className="mt-4 font-semibold text-ink">
                            {filter === 'unread' ? "You're all caught up" : 'No notifications yet'}
                        </h3>
                        <p className="mt-1 max-w-sm text-sm text-gray-500">
                            {filter === 'unread'
                                ? 'There are no unread notifications.'
                                : "You'll be notified here when someone contacts you."}
                        </p>
                    </div>
                ) : (
                    <ul className="divide-y divide-gray-100">
                        {items.data.map((notification) => (
                            <li key={notification.id}>
                                <NotificationItem notification={notification} />
                            </li>
                        ))}
                    </ul>
                )}

                {items.total > 0 && (
                    <div className="border-t border-gray-100 px-5 py-4 sm:px-6">
                        <Pagination paginator={items} label="notifications" />
                    </div>
                )}
            </section>
        </>
    );
}

Notifications.layout = (page) => <AdminLayout>{page}</AdminLayout>;
