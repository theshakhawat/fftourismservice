import { Head, Link } from '@inertiajs/react';
import { CalendarCheck, CalendarDays, ChevronRight, Compass, Users } from 'lucide-react';
import BookingStatusBadge from '@/Components/Admin/BookingStatusBadge';
import PaymentBadge from '@/Components/Payment/PaymentBadge';
import PageTitle from '@/Components/Panel/PageTitle';
import Pagination from '@/Components/Panel/Pagination';
import UserLayout from '@/Layouts/UserLayout';
import { formatPrice } from '@/Utils/format';

export default function Bookings({ bookings }) {
    return (
        <>
            <Head title="My Bookings" />

            <PageTitle title="My Bookings" description="Your tour bookings and their payments." />

            <section className="rounded-2xl border border-gray-200/80 bg-white shadow-xs">
                {bookings.data.length === 0 ? (
                    <div className="flex flex-col items-center px-6 py-16 text-center">
                        <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                            <CalendarCheck className="size-7" />
                        </span>
                        <h3 className="mt-4 font-semibold text-ink">No bookings yet</h3>
                        <p className="mt-1 max-w-sm text-sm text-gray-500">When you book a tour package, it will appear here.</p>
                        <Link
                            href="/packages"
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                        >
                            <Compass className="size-4" /> Explore packages
                        </Link>
                    </div>
                ) : (
                    <ul className="divide-y divide-gray-100">
                        {bookings.data.map((booking) => (
                            <li key={booking.reference}>
                                <Link
                                    href={`/dashboard/bookings/${booking.reference}`}
                                    className="group flex items-start gap-3.5 px-5 py-4 transition-colors hover:bg-gray-50 sm:px-6"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                                            <p className="min-w-0 truncate text-sm font-semibold text-ink">{booking.package}</p>
                                            <span className="font-semibold text-ink">{formatPrice(booking.total)}</span>
                                        </div>
                                        <p className="mt-0.5 font-mono text-xs text-gray-400">{booking.reference}</p>
                                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-500">
                                            <BookingStatusBadge status={booking.status} label={booking.status_label} />
                                            <PaymentBadge paid={booking.is_paid} />
                                            <span className="inline-flex items-center gap-1">
                                                <CalendarDays className="size-3.5" /> {booking.travel_date}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Users className="size-3.5" /> {booking.travelers}
                                            </span>
                                            {booking.can_pay && <span className="font-semibold text-brand-700">Payment due</span>}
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

Bookings.layout = (page) => <UserLayout>{page}</UserLayout>;
