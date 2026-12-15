import { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import {
    ArrowLeft,
    CalendarCheck,
    CalendarDays,
    ChevronRight,
    CircleCheck,
    Mail,
    MessageSquare,
    Pencil,
    Phone,
    Trash2,
    Users,
    Wallet,
} from "lucide-react";
import BookingStatusBadge from "@/Components/Admin/BookingStatusBadge";
import TravelerFormModal from "@/Components/Admin/TravelerFormModal";
import Avatar from "@/Components/Panel/Avatar";
import ConfirmModal from "@/Components/Panel/ConfirmModal";
import AdminLayout from "@/Layouts/AdminLayout";
import { formatPrice } from "@/Utils/format";

function StatCard({ icon: Icon, label, value }) {
    return (
        <div className="rounded-2xl border border-gray-200/80 bg-white p-4 shadow-xs">
            <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="size-4.5" />
            </span>
            <p className="mt-3 text-xl font-bold text-ink">{value}</p>
            <p className="text-xs text-gray-500">{label}</p>
        </div>
    );
}

export default function TravelerDetails({ traveler, stats, bookings }) {
    const [editing, setEditing] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteProcessing, setDeleteProcessing] = useState(false);

    function confirmDelete() {
        router.delete(`/admin/travelers/${traveler.id}`, {
            onStart: () => setDeleteProcessing(true),
            onFinish: () => setDeleteProcessing(false),
        });
    }

    return (
        <>
            <Head title={traveler.name} />

            <Link
                href="/admin/travelers"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-ink"
            >
                <ArrowLeft className="size-4" /> All travelers
            </Link>

            <section className="mt-4 flex flex-col gap-5 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
                <Avatar
                    name={traveler.name}
                    src={traveler.avatar}
                    className="size-16 text-lg"
                />
                <div className="min-w-0 flex-1">
                    <h1 className="truncate text-xl font-bold text-ink">
                        {traveler.name}
                    </h1>
                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-gray-600">
                        <a
                            href={`mailto:${traveler.email}`}
                            className="inline-flex min-w-0 items-center gap-1.5 hover:text-brand-700"
                        >
                            <Mail className="size-4 shrink-0 text-gray-400" />
                            <span className="truncate">{traveler.email}</span>
                        </a>
                        {traveler.phone ? (
                            <a
                                href={`tel:${traveler.phone}`}
                                className="inline-flex items-center gap-1.5 hover:text-brand-700"
                            >
                                <Phone className="size-4 text-gray-400" />
                                {traveler.phone}
                            </a>
                        ) : (
                            <span className="inline-flex items-center gap-1.5 text-gray-400">
                                <Phone className="size-4" /> No phone
                            </span>
                        )}
                        <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="size-4 text-gray-400" />
                            Joined {traveler.joined}
                        </span>
                    </div>
                </div>
                <div className="flex shrink-0 gap-2">
                    <button
                        type="button"
                        onClick={() => setEditing(true)}
                        className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50"
                    >
                        <Pencil className="size-4" /> Edit
                    </button>
                    <button
                        type="button"
                        onClick={() => setDeleting(true)}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 shadow-xs transition-colors hover:bg-red-50"
                    >
                        <Trash2 className="size-4" /> Delete
                    </button>
                </div>
            </section>

            <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatCard
                    icon={CalendarCheck}
                    label="Bookings"
                    value={stats.bookings}
                />
                <StatCard
                    icon={CircleCheck}
                    label="Confirmed"
                    value={stats.confirmed}
                />
                <StatCard
                    icon={Wallet}
                    label="Confirmed value"
                    value={formatPrice(stats.spent)}
                />
                <StatCard
                    icon={MessageSquare}
                    label="Blog comments"
                    value={stats.comments}
                />
            </div>

            <section className="mt-5 rounded-2xl border border-gray-200/80 bg-white shadow-xs">
                <div className="border-b border-gray-100 px-5 py-4 sm:px-6">
                    <h2 className="text-[15px] font-semibold text-ink">
                        Bookings
                    </h2>
                    <p className="mt-0.5 text-sm text-gray-500">
                        Tours booked while signed in to this account
                        {stats.bookings > bookings.length &&
                            ` (latest ${bookings.length})`}
                        .
                    </p>
                </div>
                {bookings.length === 0 ? (
                    <p className="px-6 py-12 text-center text-sm text-gray-500">
                        No bookings yet.
                    </p>
                ) : (
                    <ul className="divide-y divide-gray-100">
                        {bookings.map((booking) => (
                            <li key={booking.id}>
                                <Link
                                    href={`/admin/bookings/${booking.id}`}
                                    className="group flex items-center gap-3 px-5 py-4 transition-colors hover:bg-gray-50 sm:px-6"
                                >
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-ink">
                                            {booking.package}
                                            <span className="ml-2 font-mono text-xs font-normal text-gray-400">
                                                {booking.reference}
                                            </span>
                                        </p>
                                        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-500">
                                            <BookingStatusBadge
                                                status={booking.status}
                                                label={booking.status_label}
                                            />
                                            <span className="inline-flex items-center gap-1">
                                                <CalendarDays className="size-3.5" />{" "}
                                                {booking.travel_date}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Users className="size-3.5" />{" "}
                                                {booking.travelers}
                                            </span>
                                            <span className="font-semibold text-ink">
                                                {formatPrice(
                                                    booking.estimated_total,
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                    <ChevronRight className="size-4 shrink-0 text-gray-300 group-hover:text-gray-500" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <TravelerFormModal
                open={editing}
                traveler={traveler}
                onClose={() => setEditing(false)}
            />

            <ConfirmModal
                open={deleting}
                onClose={() => setDeleting(false)}
                onConfirm={confirmDelete}
                processing={deleteProcessing}
                title="Delete traveler?"
                confirmLabel="Delete account"
            >
                <p>
                    <span className="font-semibold text-ink">
                        {traveler.name}
                    </span>{" "}
                    will no longer be able to sign in. Their{" "}
                    {stats.bookings > 0
                        ? `${stats.bookings} booking${stats.bookings === 1 ? "" : "s"} stay`
                        : "bookings would stay"}{" "}
                    in Bookings.
                </p>
            </ConfirmModal>
        </>
    );
}

TravelerDetails.layout = (page) => <AdminLayout>{page}</AdminLayout>;
