import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CalendarDays, ExternalLink } from 'lucide-react';
import BookingStatusBadge from '@/Components/Admin/BookingStatusBadge';
import PaymentBadge from '@/Components/Payment/PaymentBadge';
import PaymentHistory from '@/Components/Payment/PaymentHistory';
import PaymentResultBanner from '@/Components/Payment/PaymentResultBanner';
import PayNowButton from '@/Components/Payment/PayNowButton';
import PanelCard from '@/Components/Panel/PanelCard';
import UserLayout from '@/Layouts/UserLayout';
import { formatPrice } from '@/Utils/format';

function plural(count, one, many) {
    return `${count} ${count === 1 ? one : many}`;
}

export default function BookingDetails({ booking, payments, paymentResult }) {
    const paid = booking.paid_at !== null;

    return (
        <>
            <Head title={`Booking ${booking.reference}`} />

            <Link
                href="/dashboard/bookings"
                className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 transition-colors hover:text-ink"
            >
                <ArrowLeft className="size-4" /> My bookings
            </Link>

            <div className="space-y-5">
                <PaymentResultBanner result={paymentResult} paid={paid} />

                <div className="grid gap-5 xl:grid-cols-3">
                    <PanelCard className="xl:col-span-2">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className="font-mono text-xs text-gray-400">{booking.reference}</p>
                                <h1 className="mt-1 font-display text-xl font-bold text-ink">{booking.package}</h1>
                                <p className="mt-1 text-sm text-gray-500">Booked {booking.booked_at}</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <BookingStatusBadge status={booking.status} label={booking.status_label} />
                                <PaymentBadge paid={paid} />
                            </div>
                        </div>

                        <div className="mt-5 flex items-center gap-3 rounded-xl border border-gray-200 p-4">
                            <CalendarDays className="size-5 shrink-0 text-brand-600" />
                            <div>
                                <p className="text-xs text-gray-500">Travel date</p>
                                <p className="font-semibold text-ink">{booking.travel_date}</p>
                            </div>
                        </div>

                        <div className="mt-5 rounded-xl bg-gray-50 p-4 text-sm">
                            <div className="space-y-1 text-gray-600">
                                <p className="flex justify-between gap-3">
                                    <span>
                                        {plural(booking.adults, 'adult', 'adults')} × {formatPrice(booking.unit_price)}
                                    </span>
                                    <span>{formatPrice(booking.unit_price * booking.adults)}</span>
                                </p>
                                {booking.children > 0 && (
                                    <p className="flex justify-between gap-3">
                                        <span>
                                            {plural(booking.children, 'child', 'children')} × {formatPrice(booking.child_unit_price)}
                                        </span>
                                        <span>{formatPrice(booking.child_unit_price * booking.children)}</span>
                                    </p>
                                )}
                                {booking.infants > 0 && (
                                    <p className="flex justify-between gap-3">
                                        <span>{plural(booking.infants, 'infant', 'infants')}</span>
                                        <span>Free</span>
                                    </p>
                                )}
                            </div>
                            <p className="mt-2 flex items-baseline justify-between gap-3 border-t border-gray-200 pt-2">
                                <span className="font-semibold text-ink">Total</span>
                                <span className="font-display text-xl font-bold text-ink">{formatPrice(booking.total)}</span>
                            </p>
                        </div>

                        {booking.note && (
                            <p className="mt-5 rounded-xl border border-gray-200 p-4 text-sm whitespace-pre-line text-gray-600">{booking.note}</p>
                        )}

                        {booking.package_url && (
                            <a
                                href={booking.package_url}
                                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
                            >
                                <ExternalLink className="size-4" /> View the tour package
                            </a>
                        )}
                    </PanelCard>

                    <PanelCard title="Payment">
                        {paid ? (
                            <p className="text-sm text-gray-600">
                                <span className="font-semibold text-brand-700">{formatPrice(booking.total)} paid</span> on {booking.paid_at}.
                            </p>
                        ) : booking.can_pay ? (
                            <div className="space-y-3">
                                <p className="text-sm text-gray-600">
                                    Pay securely with SSLCommerz: cards, bKash, Nagad, Rocket or internet banking.
                                </p>
                                <PayNowButton url={booking.pay_url} amount={booking.total} className="w-full" />
                            </div>
                        ) : (
                            <p className="text-sm text-gray-600">Our team will contact you about payment.</p>
                        )}
                        <div className="mt-5 border-t border-gray-100 pt-4">
                            <p className="mb-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">Payment history</p>
                            <PaymentHistory payments={payments} />
                        </div>
                    </PanelCard>
                </div>
            </div>
        </>
    );
}

BookingDetails.layout = (page) => <UserLayout>{page}</UserLayout>;
