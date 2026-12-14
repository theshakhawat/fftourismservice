import { useEffect, useState } from "react";
import { Head, router, useForm } from "@inertiajs/react";
import {
    ArrowDown,
    ArrowUp,
    Eye,
    EyeOff,
    Link2,
    Pencil,
    Plus,
    Save,
    Sparkles,
    Trash2,
} from "lucide-react";
import FormField from "@/Components/Form/FormField";
import SubmitButton from "@/Components/Form/SubmitButton";
import TextArea from "@/Components/Form/TextArea";
import TextInput from "@/Components/Form/TextInput";
import ToggleSwitch from "@/Components/Form/ToggleSwitch";
import ConfirmModal from "@/Components/Panel/ConfirmModal";
import Modal from "@/Components/Panel/Modal";
import PageTitle from "@/Components/Panel/PageTitle";
import { serviceIcon, serviceIcons } from "@/Data/serviceIcons";
import AdminLayout from "@/Layouts/AdminLayout";
import { cn } from "@/Utils/format";

const emptyService = {
    title: "",
    icon: "plane",
    description: "",
    link: "",
    is_published: true,
};

/** Add / edit dialog: an icon from a grid, a title, a short description and an optional link. */
function ServiceFormModal({ open, service, icons, onClose }) {
    const editing = Boolean(service);
    const form = useForm(emptyService);
    const { data, setData, processing, errors, reset, clearErrors } = form;

    useEffect(() => {
        if (open) {
            clearErrors();
            setData(service ? { ...emptyService, ...service } : emptyService);
        }
        // Re-initialise only when the dialog opens for a (different) service.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, service?.id]);

    function change(field, value) {
        setData(field, value);
        clearErrors(field);
    }

    function close() {
        if (!processing) {
            onClose();
        }
    }

    function submit(event) {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        };

        if (editing) {
            form.put(`/admin/services/${service.id}`, options);
        } else {
            form.post("/admin/services", options);
        }
    }

    return (
        <Modal
            open={open}
            onClose={close}
            title={editing ? "Edit service" : "Add service"}
            description="Shown as a card in the Our Services section of the home page."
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
                        form="service-form"
                        processing={processing}
                        processingLabel="Saving..."
                        icon={Save}
                        className="w-auto px-5 py-2.5"
                    >
                        {editing ? "Save changes" : "Add service"}
                    </SubmitButton>
                </>
            }
        >
            <form
                id="service-form"
                onSubmit={submit}
                className="space-y-5"
                noValidate
            >
                <fieldset>
                    <legend className="mb-1.5 text-sm font-semibold text-ink">
                        Icon<span className="ml-0.5 text-red-500">*</span>
                    </legend>
                    <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
                        {icons
                            .filter((key) => serviceIcons[key])
                            .map((key) => {
                                const { icon: Icon, label } = serviceIcons[key];
                                const selected = data.icon === key;

                                return (
                                    <button
                                        key={key}
                                        type="button"
                                        onClick={() => change("icon", key)}
                                        aria-pressed={selected}
                                        aria-label={label}
                                        title={label}
                                        className={cn(
                                            "grid aspect-square place-items-center rounded-xl border transition-colors",
                                            selected
                                                ? "border-brand-600 bg-brand-600 text-white shadow-sm"
                                                : "border-gray-200 text-gray-600 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700",
                                        )}
                                    >
                                        <Icon className="size-5" />
                                    </button>
                                );
                            })}
                    </div>
                    {errors.icon && (
                        <p className="mt-1.5 text-xs font-medium text-red-500">
                            {errors.icon}
                        </p>
                    )}
                </fieldset>

                <FormField
                    label="Title"
                    htmlFor="service-title"
                    required
                    error={errors.title}
                >
                    <TextInput
                        id="service-title"
                        icon={serviceIcon(data.icon)}
                        value={data.title}
                        onChange={(e) => change("title", e.target.value)}
                        placeholder="e.g. Air Ticketing"
                        maxLength={60}
                        error={errors.title}
                    />
                </FormField>

                <FormField
                    label="Short description"
                    htmlFor="service-description"
                    error={errors.description}
                    hint={`${data.description.length}/200`}
                >
                    <TextArea
                        id="service-description"
                        rows={3}
                        value={data.description}
                        onChange={(e) => change("description", e.target.value)}
                        placeholder="One or two sentences about the service."
                        maxLength={200}
                        error={errors.description}
                    />
                </FormField>

                <FormField
                    label="Link"
                    htmlFor="service-link"
                    error={errors.link}
                    hint="Where the card goes, e.g. /visa or /packages. Empty opens the contact page."
                >
                    <TextInput
                        id="service-link"
                        icon={Link2}
                        value={data.link}
                        onChange={(e) => change("link", e.target.value)}
                        placeholder="/contact"
                        maxLength={255}
                        className="font-mono text-xs"
                        error={errors.link}
                    />
                </FormField>

                <ToggleSwitch
                    checked={data.is_published}
                    onChange={(value) => change("is_published", value)}
                    label="Show on the home page"
                />
            </form>
        </Modal>
    );
}

export default function Services({ services, icons }) {
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [deleteProcessing, setDeleteProcessing] = useState(false);

    function openAdd() {
        setEditing(null);
        setFormOpen(true);
    }

    function openEdit(service) {
        setEditing(service);
        setFormOpen(true);
    }

    function confirmDelete() {
        router.delete(`/admin/services/${deleting.id}`, {
            preserveScroll: true,
            onStart: () => setDeleteProcessing(true),
            onFinish: () => {
                setDeleteProcessing(false);
                setDeleting(null);
            },
        });
    }

    const shown = services.filter((service) => service.is_published).length;
    const iconButton =
        "grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent";

    const addButton = (
        <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
            <Plus className="size-4" /> Add service
        </button>
    );

    return (
        <>
            <Head title="Services" />

            <PageTitle
                title="Services"
                description={`The cards in the Our Services section of the home page. ${shown} of ${services.length} shown, in this order.`}
                actions={addButton}
            />

            {services.length === 0 ? (
                <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                    <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                        <Sparkles className="size-7" />
                    </span>
                    <h3 className="mt-4 font-semibold text-ink">
                        No services yet
                    </h3>
                    <p className="mt-1 mb-5 max-w-sm text-sm text-gray-500">
                        Add what you offer, like hotel booking or visa help. The
                        section stays hidden until you do.
                    </p>
                    {addButton}
                </div>
            ) : (
                <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs">
                    {services.map((service, index) => {
                        const Icon = serviceIcon(service.icon);

                        return (
                            <li
                                key={service.id}
                                className={cn(
                                    "flex items-center gap-4 px-4 py-3.5 sm:px-5",
                                    !service.is_published && "bg-gray-50/80",
                                )}
                            >
                                <span
                                    className={cn(
                                        "grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600",
                                        !service.is_published && "opacity-60",
                                    )}
                                >
                                    <Icon className="size-5" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="font-semibold text-ink">
                                            {service.title}
                                        </p>
                                        {!service.is_published && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-gray-200 px-2 py-0.5 text-[11px] font-semibold text-gray-600">
                                                <EyeOff className="size-3" />{" "}
                                                Hidden
                                            </span>
                                        )}
                                    </div>
                                    {service.description && (
                                        <p className="mt-0.5 line-clamp-1 text-sm text-gray-500">
                                            {service.description}
                                        </p>
                                    )}
                                    <p className="mt-0.5 font-mono text-[11px] text-gray-400">
                                        {service.link || "/contact"}
                                    </p>
                                </div>
                                <div className="flex shrink-0 flex-wrap justify-end gap-1">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.patch(
                                                `/admin/services/${service.id}/move`,
                                                { direction: "up" },
                                                { preserveScroll: true },
                                            )
                                        }
                                        disabled={index === 0}
                                        className={iconButton}
                                        aria-label={`Move ${service.title} up`}
                                        title="Move up"
                                    >
                                        <ArrowUp className="size-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.patch(
                                                `/admin/services/${service.id}/move`,
                                                { direction: "down" },
                                                { preserveScroll: true },
                                            )
                                        }
                                        disabled={index === services.length - 1}
                                        className={iconButton}
                                        aria-label={`Move ${service.title} down`}
                                        title="Move down"
                                    >
                                        <ArrowDown className="size-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.patch(
                                                `/admin/services/${service.id}/visibility`,
                                                {
                                                    is_published:
                                                        !service.is_published,
                                                },
                                                { preserveScroll: true },
                                            )
                                        }
                                        className={iconButton}
                                        aria-label={
                                            service.is_published
                                                ? `Hide ${service.title}`
                                                : `Show ${service.title}`
                                        }
                                        title={
                                            service.is_published
                                                ? "Hide from home page"
                                                : "Show on home page"
                                        }
                                    >
                                        {service.is_published ? (
                                            <EyeOff className="size-4" />
                                        ) : (
                                            <Eye className="size-4" />
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => openEdit(service)}
                                        className={iconButton}
                                        aria-label={`Edit ${service.title}`}
                                        title="Edit"
                                    >
                                        <Pencil className="size-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDeleting(service)}
                                        className="grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
                                        aria-label={`Delete ${service.title}`}
                                        title="Delete"
                                    >
                                        <Trash2 className="size-4" />
                                    </button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}

            <ServiceFormModal
                open={formOpen}
                service={editing}
                icons={icons}
                onClose={() => setFormOpen(false)}
            />

            <ConfirmModal
                open={Boolean(deleting)}
                onClose={() => setDeleting(null)}
                onConfirm={confirmDelete}
                processing={deleteProcessing}
                title="Delete service?"
                confirmLabel="Delete service"
            >
                {deleting && (
                    <p>
                        <span className="font-semibold text-ink">
                            {deleting.title}
                        </span>{" "}
                        will be removed from the home page permanently. To keep
                        it, hide it instead.
                    </p>
                )}
            </ConfirmModal>
        </>
    );
}

Services.layout = (page) => <AdminLayout>{page}</AdminLayout>;
