import { useEffect, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ChevronRight, Inbox, Search, X } from 'lucide-react';
import Avatar from '@/Components/Panel/Avatar';
import FilterTabs from '@/Components/Panel/FilterTabs';
import PageTitle from '@/Components/Panel/PageTitle';
import Pagination from '@/Components/Panel/Pagination';
import AdminLayout from '@/Layouts/AdminLayout';
import { cn } from '@/Utils/format';

function query(filters, changes) {
    const next = { ...filters, ...changes };

    return Object.fromEntries(Object.entries(next).filter(([key, value]) => value && !(key === 'status' && value === 'all')));
}

function SearchBox({ filters }) {
    const [value, setValue] = useState(filters.search);
    const firstRender = useRef(true);

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return undefined;
        }

        const timer = setTimeout(() => {
            router.get('/admin/contacts', query(filters, { search: value }), {
                only: ['messages', 'filters'],
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 300);

        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value]);

    return (
        <div className="relative w-full md:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gray-400" />
            <input
                type="search"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Search name, email, phone or text..."
                aria-label="Search contacts"
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pr-9 pl-10 text-sm text-ink shadow-xs placeholder:text-gray-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {value && (
                <button
                    type="button"
                    onClick={() => setValue('')}
                    className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-ink"
                    aria-label="Clear search"
                >
                    <X className="size-3.5" />
                </button>
            )}
        </div>
    );
}

export default function Contacts({ messages, filters, counts }) {
    const tabs = [
        { value: 'all', label: 'All', count: counts.all },
        { value: 'unread', label: 'Unread', count: counts.unread },
        { value: 'read', label: 'Read', count: counts.read },
    ].map((tab) => ({ ...tab, href: `/admin/contacts?${new URLSearchParams(query(filters, { status: tab.value }))}` }));

    return (
        <>
            <Head title="Contacts" />

            <PageTitle title="Contacts" description="Everyone who has written to you from the website's contact page." />

            <section className="rounded-2xl border border-gray-200/80 bg-white shadow-xs">
                <div className="flex flex-col gap-3 border-b border-gray-100 px-5 pt-2 sm:px-6 md:flex-row md:items-end md:justify-between">
                    <FilterTabs tabs={tabs} active={filters.status} label="Filter contacts" />
                    <div className="pb-3 md:pb-2.5">
                        <SearchBox filters={filters} />
                    </div>
                </div>

                {messages.data.length === 0 ? (
                    <div className="flex flex-col items-center px-6 py-16 text-center">
                        <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                            <Inbox className="size-7" />
                        </span>
                        <h3 className="mt-4 font-semibold text-ink">
                            {filters.search || filters.status !== 'all' ? 'No messages match' : 'No messages yet'}
                        </h3>
                        <p className="mt-1 max-w-sm text-sm text-gray-500">
                            {filters.search || filters.status !== 'all'
                                ? 'Try another search or filter.'
                                : 'When someone sends the contact form, their message will appear here.'}
                        </p>
                    </div>
                ) : (
                    <ul className="divide-y divide-gray-100">
                        {messages.data.map((message) => (
                            <li key={message.id}>
                                <Link
                                    href={`/admin/contacts/${message.id}`}
                                    className={cn(
                                        'group flex items-start gap-3.5 px-5 py-4 transition-colors hover:bg-gray-50 sm:px-6',
                                        message.is_unread && 'bg-brand-50/30',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'mt-3.5 size-2 shrink-0 rounded-full',
                                            message.is_unread ? 'bg-brand-500' : 'bg-transparent',
                                        )}
                                        aria-label={message.is_unread ? 'Unread' : undefined}
                                    />
                                    <Avatar name={message.name} className="size-10 text-[11px]" />
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                                            <p className={cn('truncate text-sm text-ink', message.is_unread ? 'font-bold' : 'font-medium')}>
                                                {message.name}
                                                <span className="ml-2 font-normal text-gray-400">{message.email}</span>
                                            </p>
                                            <span className="shrink-0 text-xs text-gray-400" title={message.received_at}>
                                                {message.received}
                                            </span>
                                        </div>
                                        <p className="mt-1 flex min-w-0 items-center gap-2 text-sm">
                                            <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">
                                                {message.subject}
                                            </span>
                                            <span className={cn('truncate', message.is_unread ? 'text-gray-700' : 'text-gray-500')}>
                                                {message.excerpt}
                                            </span>
                                        </p>
                                    </div>
                                    <ChevronRight className="mt-3 size-4 shrink-0 text-gray-300 transition-colors group-hover:text-gray-500" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}

                {messages.total > 0 && (
                    <div className="border-t border-gray-100 px-5 py-4 sm:px-6">
                        <Pagination paginator={messages} label="messages" />
                    </div>
                )}
            </section>
        </>
    );
}

Contacts.layout = (page) => <AdminLayout>{page}</AdminLayout>;
