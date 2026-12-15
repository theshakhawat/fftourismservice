import { useEffect, useRef, useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import {
    CalendarCheck,
    Mail,
    Pencil,
    Phone,
    Plus,
    Search,
    Trash2,
    UserPlus,
    Users,
    X,
} from "lucide-react";
import TravelerFormModal from "@/Components/Admin/TravelerFormModal";
import Avatar from "@/Components/Panel/Avatar";
import ConfirmModal from "@/Components/Panel/ConfirmModal";
import FilterTabs from "@/Components/Panel/FilterTabs";
import PageTitle from "@/Components/Panel/PageTitle";
import Pagination from "@/Components/Panel/Pagination";
import AdminLayout from "@/Layouts/AdminLayout";

function query(filters, changes) {
    const next = { ...filters, ...changes };

    return Object.fromEntries(
        Object.entries(next).filter(
            ([key, value]) => value && !(key === "filter" && value === "all"),
        ),
    );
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
            router.get("/admin/travelers", query(filters, { search: value }), {
                only: ["travelers", "filters"],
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
                placeholder="Name, email or phone"
                aria-label="Search travelers"
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pr-9 pl-10 text-sm text-ink shadow-xs placeholder:text-gray-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {value && (
                <button
                    type="button"
                    onClick={() => setValue("")}
                    className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-ink"
                    aria-label="Clear search"
                >
                    <X className="size-3.5" />
                </button>
            )}
        </div>
    );
}

const iconButton =
    "grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-ink";

export default function Travelers({ travelers, filters, counts }) {
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [deleteProcessing, setDeleteProcessing] = useState(false);

    const tabs = [
        { value: "all", label: "All", count: counts.all },
        { value: "booked", label: "Booked a tour", count: counts.booked },
        { value: "new", label: "Joined in 30 days", count: counts.new },
    ].map((tab) => ({
        ...tab,
        href: `/admin/travelers?${new URLSearchParams(query(filters, { filter: tab.value }))}`,
    }));

    const filtered = filters.search || filters.filter !== "all";

    function openAdd() {
        setEditing(null);
        setFormOpen(true);
    }

    function openEdit(traveler) {
        setEditing(traveler);
        setFormOpen(true);
    }

    function confirmDelete() {
        router.delete(`/admin/travelers/${deleting.id}`, {
            preserveScroll: true,
            onStart: () => setDeleteProcessing(true),
            onFinish: () => {
                setDeleteProcessing(false);
                setDeleting(null);
            },
        });
    }

    return (
        <>
            <Head title="Travelers" />

            <PageTitle
                title="Travelers"
                description="Everyone with a traveler account. Search, open a profile, or add, edit and delete accounts."
                actions={
                    <button
                        type="button"
                        onClick={openAdd}
                        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
                    >
                        <Plus className="size-4" /> Add traveler
                    </button>
                }
            />

            <section className="rounded-2xl border border-gray-200/80 bg-white shadow-xs">
                <div className="flex flex-col gap-3 border-b border-gray-100 px-5 pt-2 sm:px-6 md:flex-row md:items-end md:justify-between">
                    <FilterTabs
                        tabs={tabs}
                        active={filters.filter}
                        label="Filter travelers"
                    />
                    <div className="pb-3 md:pb-2.5">
                        <SearchBox filters={filters} />
                    </div>
                </div>

                {travelers.data.length === 0 ? (
                    <div className="flex flex-col items-center px-6 py-16 text-center">
                        <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                            {filtered ? (
                                <Users className="size-7" />
                            ) : (
                                <UserPlus className="size-7" />
                            )}
                        </span>
                        <h3 className="mt-4 font-semibold text-ink">
                            {filtered
                                ? "No travelers match"
                                : "No travelers yet"}
                        </h3>
                        <p className="mt-1 max-w-sm text-sm text-gray-500">
                            {filtered
                                ? "Try another search or tab."
                                : "Travelers appear here when they register on the website, or when you add them."}
                        </p>
                    </div>
                ) : (
                    <ul className="divide-y divide-gray-100">
                        {travelers.data.map((traveler) => (
                            <li
                                key={traveler.id}
                                className="flex items-center gap-3.5 px-5 py-4 transition-colors hover:bg-gray-50 sm:px-6"
                            >
                                <Link
                                    href={`/admin/travelers/${traveler.id}`}
                                    className="flex min-w-0 flex-1 items-center gap-3.5"
                                >
                                    <Avatar
                                        name={traveler.name}
                                        src={traveler.avatar}
                                        className="size-10 text-[11px]"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-ink">
                                            {traveler.name}
                                        </p>
                                        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                                            <span className="inline-flex min-w-0 items-center gap-1">
                                                <Mail className="size-3.5 shrink-0" />
                                                <span className="truncate">
                                                    {traveler.email}
                                                </span>
                                            </span>
                                            {traveler.phone && (
                                                <span className="inline-flex items-center gap-1">
                                                    <Phone className="size-3.5" />{" "}
                                                    {traveler.phone}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="hidden shrink-0 text-right text-xs sm:block">
                                        <p className="inline-flex items-center gap-1 font-semibold text-ink">
                                            <CalendarCheck className="size-3.5 text-brand-600" />
                                            {traveler.bookings_count}{" "}
                                            {traveler.bookings_count === 1
                                                ? "booking"
                                                : "bookings"}
                                        </p>
                                        <p
                                            className="mt-1 text-gray-400"
                                            title={traveler.joined}
                                        >
                                            Joined {traveler.joined_ago}
                                        </p>
                                    </div>
                                </Link>
                                <div className="flex shrink-0 items-center gap-1">
                                    <button
                                        type="button"
                                        onClick={() => openEdit(traveler)}
                                        className={iconButton}
                                        aria-label={`Edit ${traveler.name}`}
                                        title="Edit"
                                    >
                                        <Pencil className="size-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDeleting(traveler)}
                                        className="grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
                                        aria-label={`Delete ${traveler.name}`}
                                        title="Delete"
                                    >
                                        <Trash2 className="size-4" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}

                {travelers.total > 0 && (
                    <div className="border-t border-gray-100 px-5 py-4 sm:px-6">
                        <Pagination paginator={travelers} label="travelers" />
                    </div>
                )}
            </section>

            <TravelerFormModal
                open={formOpen}
                traveler={editing}
                onClose={() => setFormOpen(false)}
            />

            <ConfirmModal
                open={Boolean(deleting)}
                onClose={() => setDeleting(null)}
                onConfirm={confirmDelete}
                processing={deleteProcessing}
                title="Delete traveler?"
                confirmLabel="Delete account"
            >
                <p>
                    <span className="font-semibold text-ink">
                        {deleting?.name}
                    </span>{" "}
                    will no longer be able to sign in. Their bookings stay in
                    Bookings.
                </p>
            </ConfirmModal>
        </>
    );
}

Travelers.layout = (page) => <AdminLayout>{page}</AdminLayout>;
