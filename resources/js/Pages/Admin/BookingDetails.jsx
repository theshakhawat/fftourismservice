import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    Clock,
    ExternalLink,
    Globe,
    Mail,
    Package,
    Pencil,
    Phone,
    RotateCcw,
    Trash2,
    Users,
    XCircle,
} from 'lucide-react';
import BookingStatusBadge from '@/Components/Admin/BookingStatusBadge';
import PaymentBadge from '@/Components/Payment/PaymentBadge';
import PaymentHistory from '@/Components/Payment/PaymentHistory';
import Avatar from '@/Components/Panel/Avatar';
import ConfirmModal from '@/Components/Panel/ConfirmModal';
import PanelCard from '@/Components/Panel/PanelCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { formatPrice } from '@/Utils/format';

function Detail({ icon: Icon, label, children }) {
    return (
        <div className="flex gap-3 py-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-gray-50 text-gray-500 ring-1 ring-gray-200/70">
                <Icon className="size-4" />
            </span>
            <div className="min-w-0">
                <dt className="text-xs text-gray-500">{label}</dt>
                <dd className="mt-0.5 text-sm font-medium break-words text-ink">{children}</dd>
            </div>
        </div>
    );
}

function Figure({ label, value }) {
    return (
        <div className="rounded-xl bg-gray-50 px-4 py-3">
            <p className="text-xs text-gray-500">{label}</p>
            <p className="mt-0.5 font-display text-lg font-bold text-ink">{value}</p>
        </div>
    );
}

export default function BookingDetails({ booking, payments }) {
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [updating, setUpdating] = useState(null);

    const travelers = booking.adults + booking.children + booking.infants;
    const mailHref = `mailto:${booking.email}?subject=${encodeURIComponent(`Your booking ${booking.reference}: ${booking.package}`)}`;

    function setStatus(status) {
        router.patch(
            `/admin/bookings/${booking.id}`,
            { status },
            {
                preserveScroll: true,
                onStart: () => setUpdating(status),
                onFinish: () => setUpdating(null),
            },
        );
    }

    function destroy() {
        router.delete(`/admin/bookings/${booking.id}`, {
            onStart: () => setDeleting(true),
            onFinish: () => setDeleting(false),
        });
    }

    const secondaryButton =
        'inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50 disabled:opacity-60';

    return (
        <>
            <Head title={`Booking ${booking.reference}`} />

            <Link
                href="/admin/bookings"
                className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 transition-colors hover:text-ink"
            >
                <ArrowLeft className="size-4" /> Back to bookings
            </Link>

            <div className="grid gap-5 xl:grid-cols-3">
                <PanelCard className="xl:col-span-2" bodyClassName="p-0 sm:p-0">
                    <div className="flex flex-wrap items-start gap-4 border-b border-gray-100 p-5 sm:p-6">
                        <div className="min-w-0 flex-1">
                            <p className="font-mono text-xs text-gray-400">{booking.reference}</p>
                            <h1 className="mt-1 font-display text-xl font-bold text-ink">{booking.package}</h1>
                            <p className="mt-1 text-sm text-gray-500">Requested {booking.received_at}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <BookingStatusBadge status={booking.status} label={booking.status_label} className="text-sm" />
                            <PaymentBadge paid={booking.paid_at !== null} className="text-sm" />
                        </div>
                    </div>

                    <div className="space-y-5 p-5 sm:p-6">
                        <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-4">
                            <CalendarDays className="size-5 shrink-0 text-brand-600" />
                            <div>
                                <p className="text-xs text-gray-500">Travel date</p>
                                <p className="font-semibold text-ink">{booking.travel_date}</p>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <Figure label="Adults" value={booking.adults} />
                            <Figure label="Children (2-11)" value={booking.children} />
                            <Figure label="Infants (under 2)" value={booking.infants} />
                        </div>

                        <div className="rounded-xl border border-gray-200 p-4 text-sm">
                            <div className="space-y-1 text-gray-600">
                                <p className="flex justify-between gap-3">
                                    <span>
                                        {booking.adults} {booking.adults === 1 ? 'adult' : 'adults'} × {formatPrice(booking.unit_price)}
                                    </span>
                                    <span>{formatPrice(booking.unit_price * booking.adults)}</span>
                                </p>
                                {booking.children > 0 && (
                                    <p className="flex justify-between gap-3">
                                        <span>
                                            {booking.children} {booking.children === 1 ? 'child' : 'children'} × {formatPrice(booking.child_unit_price)}
                                        </span>
                                        <span>{formatPrice(booking.child_unit_price * booking.children)}</span>
                                    </p>
                                )}
                                {booking.infants > 0 && (
                                    <p className="flex justify-between gap-3">
                                        <span>
                                            {booking.infants} {booking.infants === 1 ? 'infant' : 'infants'}
                                        </span>
                                        <span>Free</span>
                                    </p>
                                )}
                            </div>
                            <div className="mt-2 flex items-baseline justify-between gap-3 border-t border-gray-100 pt-2">
                                <span className="font-semibold text-ink">Estimated total</span>
                                <span className="font-display text-xl font-bold text-ink">{formatPrice(booking.estimated_total)}</span>
                            </div>
                            <p className="mt-2 text-xs text-gray-400">Price at the time of booking. Infants travel free.</p>
                        </div>

                        {booking.note && (
                            <div>
                                <p className="mb-1.5 text-xs font-semibold tracking-wide text-gray-500 uppercase">Note from the traveler</p>
                                <p className="rounded-xl bg-gray-50 p-4 text-[15px] leading-relaxed whitespace-pre-line text-gray-700">
                                    {booking.note}
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-2.5 rounded-b-2xl border-t border-gray-100 bg-gray-50/60 p-4 sm:px-6">
                        {booking.status !== 'confirmed' && (
                            <button
                                type="button"
                                onClick={() => setStatus('confirmed')}
                                disabled={updating !== null}
                                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 disabled:opacity-60"
                            >
                                <CheckCircle2 className="size-4" /> {updating === 'confirmed' ? 'Confirming...' : 'Confirm booking'}
                            </button>
                        )}
                        {booking.status !== 'cancelled' && (
                            <button
                                type="button"
                                onClick={() => setStatus('cancelled')}
                                disabled={updating !== null}
                                className={secondaryButton}
                            >
                                <XCircle className="size-4" /> {updating === 'cancelled' ? 'Cancelling...' : 'Cancel booking'}
                            </button>
                        )}
                        {booking.status !== 'pending' && (
                            <button
                                type="button"
                                onClick={() => setStatus('pending')}
                                disabled={updating !== null}
                                className={secondaryButton}
                            >
                                <RotateCcw className="size-4" /> Back to pending
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => setConfirmDelete(true)}
                            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 sm:ml-auto"
                        >
                            <Trash2 className="size-4" /> Delete
                        </button>
                    </div>
                </PanelCard>

                <div className="space-y-5">
                    <PanelCard title="Traveler">
                        <div className="mb-3 flex items-center gap-3">
                            <Avatar name={booking.name} className="size-11 text-xs" />
                            <div className="min-w-0">
                                <p className="truncate font-semibold text-ink">{booking.name}</p>
                                <p className="text-xs text-gray-500">
                                    {booking.has_account ? 'Has an account on the website' : 'Booked as a guest'}
                                </p>
                            </div>
                        </div>
                        <dl className="divide-y divide-gray-100">
                            <Detail icon={Phone} label="Phone">
                                <a href={`tel:${booking.phone.replace(/[^\d+]/g, '')}`} className="text-brand-700 hover:underline">
                                    {booking.phone}
                                </a>
                            </Detail>
                            <Detail icon={Mail} label="Email">
                                <a href={mailHref} className="text-brand-700 hover:underline">
                                    {booking.email}
                                </a>
                            </Detail>
                            <Detail icon={Users} label="Travelers">
                                {travelers} in total
                            </Detail>
                            <Detail icon={Clock} label="Received">
                                {booking.received}
                            </Detail>
                            {booking.ip_address && (
                                <Detail icon={Globe} label="Sent from IP">
                                    <span className="font-mono text-xs">{booking.ip_address}</span>
                                </Detail>
                            )}
                        </dl>
                        <div className="mt-4 grid grid-cols-2 gap-2.5">
                            <a href={`tel:${booking.phone.replace(/[^\d+]/g, '')}`} className={`${secondaryButton} justify-center`}>
                                <Phone className="size-4" /> Call
                            </a>
                            <a href={mailHref} className={`${secondaryButton} justify-center`}>
                                <Mail className="size-4" /> Email
                            </a>
                        </div>
                    </PanelCard>

                    <PanelCard title="Online payment">
                        {booking.paid_at && (
                            <p className="mb-4 text-sm text-gray-600">
                                <span className="font-semibold text-brand-700">{formatPrice(booking.estimated_total)} paid</span> on{' '}
                                {booking.paid_at}.
                            </p>
                        )}
                        <PaymentHistory payments={payments} showDetails />
                    </PanelCard>

                    <PanelCard title="Tour package">
                        <p className="flex items-start gap-2 font-semibold text-ink">
                            <Package className="mt-0.5 size-4 shrink-0 text-gray-400" /> {booking.package}
                        </p>
                        {booking.package_url ? (
                            <div className="mt-4 flex flex-wrap gap-2.5">
                                <a href={booking.package_url} target="_blank" rel="noreferrer" className={secondaryButton}>
                                    <ExternalLink className="size-4" /> View page
                                </a>
                                <Link href={booking.package_edit_url} className={secondaryButton}>
                                    <Pencil className="size-4" /> Edit package
                                </Link>
                            </div>
                        ) : (
                            <p className="mt-2 text-sm text-gray-500">This package has since been deleted.</p>
                        )}
                    </PanelCard>
                </div>
            </div>

            <ConfirmModal
                open={confirmDelete}
                onClose={() => setConfirmDelete(false)}
                onConfirm={destroy}
                processing={deleting}
                title="Delete booking?"
                confirmLabel="Delete booking"
            >
                <p>
                    Booking <span className="font-mono font-semibold text-ink">{booking.reference}</span> from{' '}
                    <span className="font-semibold text-ink">{booking.name}</span> will be removed permanently.
                </p>
            </ConfirmModal>
        </>
    );
}

BookingDetails.layout = (page) => <AdminLayout>{page}</AdminLayout>;
