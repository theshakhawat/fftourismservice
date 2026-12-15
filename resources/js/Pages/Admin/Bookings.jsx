import { useEffect, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { CalendarCheck, CalendarDays, ChevronRight, Search, Users, X } from 'lucide-react';
import BookingStatusBadge from '@/Components/Admin/BookingStatusBadge';
import PaymentBadge from '@/Components/Payment/PaymentBadge';
import Avatar from '@/Components/Panel/Avatar';
import FilterTabs from '@/Components/Panel/FilterTabs';
import PageTitle from '@/Components/Panel/PageTitle';
import Pagination from '@/Components/Panel/Pagination';
import AdminLayout from '@/Layouts/AdminLayout';
import { cn, formatPrice } from '@/Utils/format';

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
            router.get('/admin/bookings', query(filters, { search: value }), {
                only: ['bookings', 'filters'],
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
                placeholder="Search reference, name, phone, tour..."
                aria-label="Search bookings"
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

export default function Bookings({ bookings, filters, counts }) {
    const tabs = [
        { value: 'all', label: 'All', count: counts.all },
        { value: 'pending', label: 'Pending', count: counts.pending },
        { value: 'confirmed', label: 'Confirmed', count: counts.confirmed },
        { value: 'cancelled', label: 'Cancelled', count: counts.cancelled },
    ].map((tab) => ({ ...tab, href: `/admin/bookings?${new URLSearchParams(query(filters, { status: tab.value }))}` }));

    const filtered = filters.search || filters.status !== 'all';

    return (
        <>
            <Head title="Bookings" />

            <PageTitle
                title="Bookings"
                description="Booking requests from the tour package pages. Call or email the traveler, then confirm or cancel."
            />

            <section className="rounded-2xl border border-gray-200/80 bg-white shadow-xs">
                <div className="flex flex-col gap-3 border-b border-gray-100 px-5 pt-2 sm:px-6 md:flex-row md:items-end md:justify-between">
                    <FilterTabs tabs={tabs} active={filters.status} label="Filter bookings" />
                    <div className="pb-3 md:pb-2.5">
                        <SearchBox filters={filters} />
                    </div>
                </div>

                {bookings.data.length === 0 ? (
                    <div className="flex flex-col items-center px-6 py-16 text-center">
                        <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                            <CalendarCheck className="size-7" />
                        </span>
                        <h3 className="mt-4 font-semibold text-ink">{filtered ? 'No bookings match' : 'No bookings yet'}</h3>
                        <p className="mt-1 max-w-sm text-sm text-gray-500">
                            {filtered
                                ? 'Try another search or filter.'
                                : 'When a traveler books a tour from a package page, the request will appear here.'}
                        </p>
                    </div>
                ) : (
                    <ul className="divide-y divide-gray-100">
                        {bookings.data.map((booking) => (
                            <li key={booking.id}>
                                <Link
                                    href={`/admin/bookings/${booking.id}`}
                                    className={cn(
                                        'group flex items-start gap-3.5 px-5 py-4 transition-colors hover:bg-gray-50 sm:px-6',
                                        booking.status === 'pending' && 'bg-brand-50/40',
                                    )}
                                >
                                    <Avatar name={booking.name} className="size-10 text-[11px]" />
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                                            <p className="min-w-0 truncate text-sm font-semibold text-ink">
                                                {booking.name}
                                                <span className="ml-2 font-mono text-xs font-normal text-gray-400">
                                                    {booking.reference}
                                                </span>
                                            </p>
                                            <span className="shrink-0 text-xs text-gray-400" title={booking.received_at}>
                                                {booking.received}
                                            </span>
                                        </div>
                                        <p className="mt-0.5 truncate text-sm text-gray-600">{booking.package}</p>
                                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-500">
                                            <BookingStatusBadge status={booking.status} label={booking.status_label} />
                                            <PaymentBadge paid={booking.is_paid} />
                                            <span className="inline-flex items-center gap-1">
                                                <CalendarDays className="size-3.5" /> {booking.travel_date}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Users className="size-3.5" /> {booking.travelers}{' '}
                                                {booking.travelers === 1 ? 'traveler' : 'travelers'}
                                            </span>
                                            <span className="font-semibold text-ink">{formatPrice(booking.estimated_total)}</span>
                                        </div>
                                    </div>
                                    <ChevronRight className="mt-3 size-4 shrink-0 text-gray-300 transition-colors group-hover:text-gray-500" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}

                {bookings.total > 0 && (
                    <div className="border-t border-gray-100 px-5 py-4 sm:px-6">
                        <Pagination paginator={bookings} label="bookings" />
                    </div>
                )}
            </section>
        </>
    );
}

Bookings.layout = (page) => <AdminLayout>{page}</AdminLayout>;
