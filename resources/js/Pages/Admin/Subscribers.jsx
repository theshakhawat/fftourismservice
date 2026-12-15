import { useEffect, useRef, useState } from "react";
import { Head, router, useForm } from "@inertiajs/react";
import {
    Download,
    Mail,
    MailCheck,
    MailX,
    Newspaper,
    Plus,
    Save,
    Search,
    Trash2,
    X,
} from "lucide-react";
import FormField from "@/Components/Form/FormField";
import SubmitButton from "@/Components/Form/SubmitButton";
import TextInput from "@/Components/Form/TextInput";
import ConfirmModal from "@/Components/Panel/ConfirmModal";
import FilterTabs from "@/Components/Panel/FilterTabs";
import Modal from "@/Components/Panel/Modal";
import PageTitle from "@/Components/Panel/PageTitle";
import Pagination from "@/Components/Panel/Pagination";
import AdminLayout from "@/Layouts/AdminLayout";
import { cn } from "@/Utils/format";

function query(filters, changes = {}) {
    const next = { ...filters, ...changes };

    return Object.fromEntries(
        Object.entries(next).filter(
            ([key, value]) => value && !(key === "status" && value === "all"),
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
            router.get(
                "/admin/subscribers",
                query(filters, { search: value }),
                {
                    only: ["subscribers", "filters"],
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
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
                placeholder="Search email"
                aria-label="Search subscribers"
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

function AddSubscriberModal({ open, onClose }) {
    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({ email: "" });

    useEffect(() => {
        if (open) {
            reset();
            clearErrors();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    function close() {
        if (!processing) {
            onClose();
        }
    }

    function submit(event) {
        event.preventDefault();
        post("/admin/subscribers", {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    }

    return (
        <Modal
            open={open}
            onClose={close}
            size="sm"
            title="Add subscriber"
            description="Only add people who agreed to receive the newsletter."
            footer={
                <>
                    <button
                        type="button"
                        onClick={close}
                        className="rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-100"
                    >
                        Cancel
                    </button>
                    <SubmitButton
                        form="subscriber-form"
                        processing={processing}
                        processingLabel="Adding..."
                        icon={Save}
                        className="w-auto px-5 py-2.5"
                    >
                        Add subscriber
                    </SubmitButton>
                </>
            }
        >
            <form id="subscriber-form" onSubmit={submit} noValidate>
                <FormField
                    label="Email"
                    htmlFor="subscriber-email"
                    required
                    error={errors.email}
                >
                    <TextInput
                        id="subscriber-email"
                        type="email"
                        icon={Mail}
                        value={data.email}
                        onChange={(e) => {
                            setData("email", e.target.value);
                            clearErrors("email");
                        }}
                        placeholder="name@example.com"
                        maxLength={255}
                        error={errors.email}
                    />
                </FormField>
            </form>
        </Modal>
    );
}

function StatusBadge({ status, label }) {
    return (
        <span
            className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
                status === "subscribed"
                    ? "bg-brand-50 text-brand-700 ring-brand-200"
                    : "bg-gray-100 text-gray-500 ring-gray-200",
            )}
        >
            <span
                className="size-1.5 rounded-full bg-current"
                aria-hidden="true"
            />
            {label}
        </span>
    );
}

const iconButton =
    "grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-ink";

export default function Subscribers({ subscribers, filters, counts }) {
    const [adding, setAdding] = useState(false);
    const [deleting, setDeleting] = useState(null);
    const [deleteProcessing, setDeleteProcessing] = useState(false);

    const tabs = [
        { value: "all", label: "All", count: counts.all },
        { value: "subscribed", label: "Subscribed", count: counts.subscribed },
        {
            value: "unsubscribed",
            label: "Unsubscribed",
            count: counts.unsubscribed,
        },
    ].map((tab) => ({
        ...tab,
        href: `/admin/subscribers?${new URLSearchParams(query(filters, { status: tab.value }))}`,
    }));

    const filtered = filters.search || filters.status !== "all";
    const exportUrl = `/admin/subscribers/export?${new URLSearchParams(query(filters))}`;

    function toggleStatus(subscriber) {
        router.patch(
            `/admin/subscribers/${subscriber.uuid}/status`,
            {},
            { preserveScroll: true },
        );
    }

    function confirmDelete() {
        router.delete(`/admin/subscribers/${deleting.uuid}`, {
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
            <Head title="Subscribers" />

            <PageTitle
                title="Newsletter Subscribers"
                description="People who joined the newsletter from the footer or while registering."
                actions={
                    <>
                        <a
                            href={exportUrl}
                            className={cn(
                                "inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50",
                                subscribers.total === 0 &&
                                    "pointer-events-none opacity-50",
                            )}
                            aria-disabled={subscribers.total === 0}
                            title="Downloads the list shown below (current tab and search)"
                        >
                            <Download className="size-4" /> Export to Excel
                        </a>
                        <button
                            type="button"
                            onClick={() => setAdding(true)}
                            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
                        >
                            <Plus className="size-4" /> Add subscriber
                        </button>
                    </>
                }
            />

            <section className="rounded-2xl border border-gray-200/80 bg-white shadow-xs">
                <div className="flex flex-col gap-3 border-b border-gray-100 px-5 pt-2 sm:px-6 md:flex-row md:items-end md:justify-between">
                    <FilterTabs
                        tabs={tabs}
                        active={filters.status}
                        label="Filter subscribers"
                    />
                    <div className="pb-3 md:pb-2.5">
                        <SearchBox filters={filters} />
                    </div>
                </div>

                {subscribers.data.length === 0 ? (
                    <div className="flex flex-col items-center px-6 py-16 text-center">
                        <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                            <Newspaper className="size-7" />
                        </span>
                        <h3 className="mt-4 font-semibold text-ink">
                            {filtered
                                ? "No subscribers match"
                                : "No subscribers yet"}
                        </h3>
                        <p className="mt-1 max-w-sm text-sm text-gray-500">
                            {filtered
                                ? "Try another search or tab."
                                : "Emails appear here when visitors subscribe in the footer or tick the newsletter box while registering."}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-gray-100 bg-gray-50/60 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                                <tr>
                                    <th className="px-5 py-3 sm:px-6">Email</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="hidden px-4 py-3 md:table-cell">
                                        Subscribed
                                    </th>
                                    <th className="hidden px-4 py-3 lg:table-cell">
                                        UUID
                                    </th>
                                    <th className="px-5 py-3 text-right sm:px-6">
                                        <span className="sr-only">Actions</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {subscribers.data.map((subscriber) => (
                                    <tr
                                        key={subscriber.uuid}
                                        className="transition-colors hover:bg-gray-50"
                                    >
                                        <td className="w-full max-w-0 min-w-48 px-5 py-3.5 sm:px-6">
                                            <a
                                                href={`mailto:${subscriber.email}`}
                                                className="block truncate font-medium text-ink hover:text-brand-700"
                                            >
                                                {subscriber.email}
                                            </a>
                                        </td>
                                        <td className="px-4 py-3.5 whitespace-nowrap">
                                            <StatusBadge
                                                status={subscriber.status}
                                                label={subscriber.status_label}
                                            />
                                        </td>
                                        <td
                                            className="hidden px-4 py-3.5 whitespace-nowrap text-gray-500 md:table-cell"
                                            title={subscriber.subscribed_ago}
                                        >
                                            {subscriber.subscribed}
                                        </td>
                                        <td className="hidden px-4 py-3.5 font-mono text-xs whitespace-nowrap text-gray-400 lg:table-cell">
                                            {subscriber.uuid}
                                        </td>
                                        <td className="px-5 py-3.5 sm:px-6">
                                            <div className="flex justify-end gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        toggleStatus(subscriber)
                                                    }
                                                    className={iconButton}
                                                    aria-label={
                                                        subscriber.status ===
                                                        "subscribed"
                                                            ? `Unsubscribe ${subscriber.email}`
                                                            : `Subscribe ${subscriber.email} again`
                                                    }
                                                    title={
                                                        subscriber.status ===
                                                        "subscribed"
                                                            ? "Unsubscribe"
                                                            : "Subscribe again"
                                                    }
                                                >
                                                    {subscriber.status ===
                                                    "subscribed" ? (
                                                        <MailX className="size-4" />
                                                    ) : (
                                                        <MailCheck className="size-4" />
                                                    )}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setDeleting(subscriber)
                                                    }
                                                    className="grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
                                                    aria-label={`Delete ${subscriber.email}`}
                                                    title="Delete"
                                                >
                                                    <Trash2 className="size-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {subscribers.total > 0 && (
                    <div className="border-t border-gray-100 px-5 py-4 sm:px-6">
                        <Pagination
                            paginator={subscribers}
                            label="subscribers"
                        />
                    </div>
                )}
            </section>

            <AddSubscriberModal open={adding} onClose={() => setAdding(false)} />

            <ConfirmModal
                open={Boolean(deleting)}
                onClose={() => setDeleting(null)}
                onConfirm={confirmDelete}
                processing={deleteProcessing}
                title="Delete subscriber?"
                confirmLabel="Delete"
            >
                <p>
                    <span className="font-semibold text-ink">
                        {deleting?.email}
                    </span>{" "}
                    will be removed from the list. To keep a record that they
                    left, unsubscribe them instead.
                </p>
            </ConfirmModal>
        </>
    );
}

Subscribers.layout = (page) => <AdminLayout>{page}</AdminLayout>;
