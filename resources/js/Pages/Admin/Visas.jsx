import { useEffect, useRef, useState } from "react";
import { Head, Link, router, useForm } from "@inertiajs/react";
import {
    ArrowDown,
    ArrowUp,
    ExternalLink,
    Eye,
    EyeOff,
    Globe2,
    Pencil,
    Phone,
    Plus,
    Save,
    Search,
    Trash2,
    UserRound,
    X,
} from "lucide-react";
import SubmitButton from "@/Components/Form/SubmitButton";
import TextInput from "@/Components/Form/TextInput";
import PhoneInput from "@/Components/Form/PhoneInput";
import ConfirmModal from "@/Components/Panel/ConfirmModal";
import FormSection from "@/Components/Panel/FormSection";
import PageTitle from "@/Components/Panel/PageTitle";
import AdminLayout from "@/Layouts/AdminLayout";
import { cn, formatPrice } from "@/Utils/format";

function SearchBox({ initial }) {
    const [value, setValue] = useState(initial);
    const firstRender = useRef(true);

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return undefined;
        }

        const timer = setTimeout(() => {
            router.get("/admin/visas", value ? { search: value } : {}, {
                only: ["visas", "filters"],
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 300);

        return () => clearTimeout(timer);
    }, [value]);

    return (
        <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gray-400" />
            <input
                type="search"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Search country or visa type..."
                aria-label="Search visas"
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

/** The "Call for visa information" list shown on every visa page. */
function ContactsEditor({ contacts, max }) {
    const { data, setData, put, processing, errors, isDirty, setDefaults } =
        useForm({ contacts });

    function change(index, field, value) {
        setData(
            "contacts",
            data.contacts.map((contact, i) =>
                i === index ? { ...contact, [field]: value } : contact,
            ),
        );
    }

    function submit(event) {
        event.preventDefault();
        put("/admin/visas/contacts", {
            preserveScroll: true,
            onSuccess: () => setDefaults(),
        });
    }

    return (
        <form onSubmit={submit} noValidate className="mt-8">
            <FormSection
                title="Call for visa information"
                description="People and phone numbers shown beside every visa. Travelers can tap a number to call."
                footer={
                    <SubmitButton
                        processing={processing}
                        processingLabel="Saving..."
                        icon={Save}
                        disabled={processing || !isDirty}
                        className="w-auto px-5 py-2.5"
                    >
                        Save numbers
                    </SubmitButton>
                }
            >
                {data.contacts.length === 0 && (
                    <p className="text-sm text-gray-500">
                        No numbers yet. The box is hidden on the website until
                        you add one.
                    </p>
                )}
                <ul className="space-y-3">
                    {data.contacts.map((contact, index) => (
                        <li key={index} className="flex items-start gap-2">
                            <div className="grid flex-1 gap-2 sm:grid-cols-2">
                                <div>
                                    <TextInput
                                        icon={UserRound}
                                        value={contact.name}
                                        onChange={(e) =>
                                            change(
                                                index,
                                                "name",
                                                e.target.value,
                                            )
                                        }
                                        placeholder="e.g. Mr Rahim"
                                        aria-label="Name"
                                        maxLength={60}
                                        className="py-2.5"
                                        error={errors[`contacts.${index}.name`]}
                                    />
                                    {errors[`contacts.${index}.name`] && (
                                        <p className="mt-1 text-xs font-medium text-red-500">
                                            {errors[`contacts.${index}.name`]}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <PhoneInput
                                        icon={Phone}
                                        value={contact.phone}
                                        onChange={(e) =>
                                            change(
                                                index,
                                                "phone",
                                                e.target.value,
                                            )
                                        }
                                        aria-label="Phone"
                                        className="py-2.5"
                                        error={
                                            errors[`contacts.${index}.phone`]
                                        }
                                    />
                                    {errors[`contacts.${index}.phone`] && (
                                        <p className="mt-1 text-xs font-medium text-red-500">
                                            {errors[`contacts.${index}.phone`]}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() =>
                                    setData(
                                        "contacts",
                                        data.contacts.filter(
                                            (_, i) => i !== index,
                                        ),
                                    )
                                }
                                className="mt-1.5 grid size-8 shrink-0 place-items-center rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600"
                                aria-label="Remove number"
                                title="Remove"
                            >
                                <Trash2 className="size-4" />
                            </button>
                        </li>
                    ))}
                </ul>
                {errors.contacts && (
                    <p className="text-xs font-medium text-red-500">
                        {errors.contacts}
                    </p>
                )}
                {data.contacts.length < max && (
                    <button
                        type="button"
                        onClick={() =>
                            setData("contacts", [
                                ...data.contacts,
                                { name: "", phone: "" },
                            ])
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                    >
                        <Plus className="size-4" /> Add number
                    </button>
                )}
            </FormSection>
        </form>
    );
}

export default function Visas({
    visas,
    filters,
    total,
    contacts,
    maxContacts,
}) {
    const [deleting, setDeleting] = useState(null);
    const [deleteProcessing, setDeleteProcessing] = useState(false);

    function confirmDelete() {
        router.delete(`/admin/visas/${deleting.id}`, {
            preserveScroll: true,
            onStart: () => setDeleteProcessing(true),
            onFinish: () => {
                setDeleteProcessing(false);
                setDeleting(null);
            },
        });
    }

    const iconButton =
        "grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent";
    const canMove = !filters.search;

    const addButton = (
        <Link
            href="/admin/visas/create"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
            <Plus className="size-4" /> Add visa
        </Link>
    );

    return (
        <>
            <Head title="Visa Services" />

            <PageTitle
                title="Visa Services"
                description={`${total} ${total === 1 ? "visa" : "visas"}. Shown at /visa in this order; use the arrows to change it.`}
                actions={addButton}
            />

            <div className="mb-5">
                <SearchBox initial={filters.search} />
            </div>

            {visas.length === 0 ? (
                <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                    <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                        <Globe2 className="size-7" />
                    </span>
                    <h3 className="mt-4 font-semibold text-ink">
                        {filters.search
                            ? "No visas match your search"
                            : "No visas yet"}
                    </h3>
                    <p className="mt-1 mb-5 max-w-sm text-sm text-gray-500">
                        {filters.search
                            ? "Try another country."
                            : "Add the first country you help travelers with."}
                    </p>
                    {!filters.search && addButton}
                </div>
            ) : (
                <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs">
                    {visas.map((visa, index) => (
                        <li
                            key={visa.id}
                            className={cn(
                                "flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:px-5",
                                !visa.is_published && "bg-gray-50/80",
                            )}
                        >
                            <Link
                                href={`/admin/visas/${visa.id}/edit`}
                                className="block aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-brand-600 to-brand-900 sm:w-32"
                                tabIndex={-1}
                                aria-hidden="true"
                            >
                                {visa.image ? (
                                    <img
                                        src={visa.image}
                                        alt=""
                                        loading="lazy"
                                        className={cn(
                                            "size-full object-cover",
                                            !visa.is_published && "opacity-60",
                                        )}
                                    />
                                ) : (
                                    <div className="grid size-full place-items-center text-white/80">
                                        <Globe2 className="size-7" />
                                    </div>
                                )}
                            </Link>
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="font-semibold text-ink">
                                        <Link
                                            href={`/admin/visas/${visa.id}/edit`}
                                            className="hover:text-brand-700"
                                        >
                                            {visa.country}
                                        </Link>
                                    </h3>
                                    <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-200">
                                        {visa.visa_type}
                                    </span>
                                    {!visa.is_published && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-gray-200 px-2 py-0.5 text-[11px] font-semibold text-gray-600">
                                            <EyeOff className="size-3" /> Hidden
                                        </span>
                                    )}
                                </div>
                                <p className="mt-1 text-sm text-gray-500">
                                    <span className="font-semibold text-ink">
                                        {formatPrice(visa.price)}
                                    </span>{" "}
                                    per person
                                    <span className="mx-1.5 text-gray-300">
                                        ·
                                    </span>
                                    {visa.documents_count} document{" "}
                                    {visa.documents_count === 1
                                        ? "group"
                                        : "groups"}
                                </p>
                            </div>
                            <div className="flex shrink-0 flex-wrap gap-1">
                                {canMove && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                router.patch(
                                                    `/admin/visas/${visa.id}/move`,
                                                    { direction: "up" },
                                                    { preserveScroll: true },
                                                )
                                            }
                                            disabled={index === 0}
                                            className={iconButton}
                                            aria-label={`Move ${visa.country} up`}
                                            title="Move up"
                                        >
                                            <ArrowUp className="size-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                router.patch(
                                                    `/admin/visas/${visa.id}/move`,
                                                    { direction: "down" },
                                                    { preserveScroll: true },
                                                )
                                            }
                                            disabled={
                                                index === visas.length - 1
                                            }
                                            className={iconButton}
                                            aria-label={`Move ${visa.country} down`}
                                            title="Move down"
                                        >
                                            <ArrowDown className="size-4" />
                                        </button>
                                    </>
                                )}
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.patch(
                                            `/admin/visas/${visa.id}/visibility`,
                                            {
                                                is_published:
                                                    !visa.is_published,
                                            },
                                            { preserveScroll: true },
                                        )
                                    }
                                    className={iconButton}
                                    aria-label={
                                        visa.is_published
                                            ? `Hide ${visa.country}`
                                            : `Show ${visa.country}`
                                    }
                                    title={
                                        visa.is_published
                                            ? "Hide from website"
                                            : "Show on website"
                                    }
                                >
                                    {visa.is_published ? (
                                        <EyeOff className="size-4" />
                                    ) : (
                                        <Eye className="size-4" />
                                    )}
                                </button>
                                <a
                                    href={`/visa/${visa.slug}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={iconButton}
                                    aria-label={`View ${visa.country} on the website`}
                                    title="View on website"
                                >
                                    <ExternalLink className="size-4" />
                                </a>
                                <Link
                                    href={`/admin/visas/${visa.id}/edit`}
                                    className={iconButton}
                                    aria-label={`Edit ${visa.country}`}
                                    title="Edit"
                                >
                                    <Pencil className="size-4" />
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => setDeleting(visa)}
                                    className="grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
                                    aria-label={`Delete ${visa.country}`}
                                    title="Delete"
                                >
                                    <Trash2 className="size-4" />
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <ContactsEditor contacts={contacts} max={maxContacts} />

            <ConfirmModal
                open={Boolean(deleting)}
                onClose={() => setDeleting(null)}
                onConfirm={confirmDelete}
                processing={deleteProcessing}
                title="Delete visa?"
                confirmLabel="Delete visa"
            >
                {deleting && (
                    <p>
                        <span className="font-semibold text-ink">
                            {deleting.country} {deleting.visa_type}
                        </span>{" "}
                        and its photo will be removed permanently. To keep it,
                        hide it instead.
                    </p>
                )}
            </ConfirmModal>
        </>
    );
}

Visas.layout = (page) => <AdminLayout>{page}</AdminLayout>;
