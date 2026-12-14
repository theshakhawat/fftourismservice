import { useEffect, useRef, useState } from "react";
import { Head, router, useForm } from "@inertiajs/react";
import {
    ArrowDown,
    ArrowUp,
    Camera,
    Eye,
    EyeOff,
    MessageSquareQuote,
    Pencil,
    Plus,
    Save,
    Star,
    Trash2,
} from "lucide-react";
import FormField from "@/Components/Form/FormField";
import SubmitButton from "@/Components/Form/SubmitButton";
import TextArea from "@/Components/Form/TextArea";
import TextInput from "@/Components/Form/TextInput";
import ToggleSwitch from "@/Components/Form/ToggleSwitch";
import ConfirmModal from "@/Components/Panel/ConfirmModal";
import FormSection from "@/Components/Panel/FormSection";
import Modal from "@/Components/Panel/Modal";
import PageTitle from "@/Components/Panel/PageTitle";
import AdminLayout from "@/Layouts/AdminLayout";
import { cn } from "@/Utils/format";

const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const emptyTestimonial = {
    name: "",
    location: "",
    message: "",
    rating: 5,
    is_published: true,
    avatar: null,
    remove_avatar: false,
};

function initials(name) {
    return name
        .split(" ")
        .filter(Boolean)
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();
}

function Avatar({ src, name, className }) {
    return src ? (
        <img
            src={src}
            alt=""
            className={cn("shrink-0 rounded-full object-cover", className)}
        />
    ) : (
        <span
            className={cn(
                "grid shrink-0 place-items-center rounded-full bg-brand-100 font-bold text-brand-700",
                className,
            )}
        >
            {initials(name) || "?"}
        </span>
    );
}

function Stars({ rating, className = "size-3.5" }) {
    return (
        <span className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
            {Array.from({ length: 5 }, (_, i) => (
                <Star
                    key={i}
                    className={cn(
                        className,
                        i < rating
                            ? "fill-amber-400 text-amber-400"
                            : "fill-gray-200 text-gray-200",
                    )}
                />
            ))}
        </span>
    );
}

/** Heading of the home page section, and a switch to hide it. */
function SectionSettings({ section }) {
    const form = useForm({ ...section });
    const { data, setData, put, processing, errors, isDirty, clearErrors } =
        form;

    function change(field, value) {
        setData(field, value);
        clearErrors(field);
    }

    function submit(event) {
        event.preventDefault();
        put("/admin/testimonials/section", {
            preserveScroll: true,
            onSuccess: () => form.setDefaults(),
        });
    }

    return (
        <form onSubmit={submit} noValidate className="mb-6">
            <FormSection
                title="Home page section"
                description="The heading above the testimonials slider. Turn it off to hide the whole section."
                footer={
                    <SubmitButton
                        processing={processing}
                        processingLabel="Saving..."
                        icon={Save}
                        disabled={processing || !isDirty}
                        className="w-auto px-5 py-2.5"
                    >
                        Save section
                    </SubmitButton>
                }
            >
                <ToggleSwitch
                    checked={data.is_visible}
                    onChange={(value) => change("is_visible", value)}
                    label="Show the testimonials section on the home page"
                />
                <div className="grid gap-5 sm:grid-cols-2">
                    <FormField
                        label="Small label"
                        htmlFor="section-tag"
                        error={errors.tag}
                        hint="The green badge above the title."
                    >
                        <TextInput
                            id="section-tag"
                            value={data.tag}
                            onChange={(e) => change("tag", e.target.value)}
                            maxLength={40}
                            error={errors.tag}
                        />
                    </FormField>
                    <FormField
                        label="Title"
                        htmlFor="section-title"
                        required
                        error={errors.title}
                    >
                        <TextInput
                            id="section-title"
                            value={data.title}
                            onChange={(e) => change("title", e.target.value)}
                            maxLength={100}
                            error={errors.title}
                        />
                    </FormField>
                </div>
                <FormField
                    label="Description"
                    htmlFor="section-description"
                    error={errors.description}
                >
                    <TextInput
                        id="section-description"
                        value={data.description}
                        onChange={(e) => change("description", e.target.value)}
                        maxLength={200}
                        error={errors.description}
                    />
                </FormField>
            </FormSection>
        </form>
    );
}

/** Add / edit dialog with photo, name, place, message and star rating. */
function TestimonialFormModal({ open, testimonial, onClose }) {
    const editing = Boolean(testimonial);
    const form = useForm(emptyTestimonial);
    const { data, setData, processing, errors, reset, clearErrors } = form;
    const fileRef = useRef(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [photoError, setPhotoError] = useState(null);

    useEffect(() => {
        if (open) {
            clearErrors();
            setPhotoError(null);
            setData(
                testimonial
                    ? { ...emptyTestimonial, ...testimonial, avatar: null }
                    : emptyTestimonial,
            );
        }
        // Re-initialise only when the dialog opens for a (different) testimonial.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, testimonial?.id]);

    useEffect(() => {
        if (!data.avatar) {
            setPreviewUrl(null);
            return undefined;
        }

        const url = URL.createObjectURL(data.avatar);
        setPreviewUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [data.avatar]);

    function change(field, value) {
        setData(field, value);
        clearErrors(field);
    }

    function pickPhoto(file) {
        fileRef.current.value = "";
        setPhotoError(null);

        if (!file) {
            return;
        }

        if (!AVATAR_TYPES.includes(file.type)) {
            setPhotoError("Please choose a JPG, PNG or WebP image.");
            return;
        }

        if (file.size > MAX_AVATAR_BYTES) {
            setPhotoError("The photo must be 2 MB or smaller.");
            return;
        }

        setData((current) => ({
            ...current,
            avatar: file,
            remove_avatar: false,
        }));
        clearErrors("avatar");
    }

    function close() {
        if (!processing) {
            onClose();
        }
    }

    function submit(event) {
        event.preventDefault();

        form.transform(({ id, avatar, ...values }) => ({
            ...values,
            ...(avatar ? { avatar } : {}),
            ...(editing ? { _method: "put" } : {}),
        }));

        form.post(
            editing
                ? `/admin/testimonials/${testimonial.id}`
                : "/admin/testimonials",
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    reset();
                    onClose();
                },
            },
        );
    }

    const currentPhoto =
        previewUrl ?? (data.remove_avatar ? null : testimonial?.avatar);

    return (
        <Modal
            open={open}
            onClose={close}
            title={editing ? "Edit testimonial" : "Add testimonial"}
            description="Shown in the testimonials slider on the home page."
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
                        form="testimonial-form"
                        processing={processing}
                        processingLabel="Saving..."
                        icon={Save}
                        className="w-auto px-5 py-2.5"
                    >
                        {editing ? "Save changes" : "Add testimonial"}
                    </SubmitButton>
                </>
            }
        >
            <form
                id="testimonial-form"
                onSubmit={submit}
                className="space-y-5"
                noValidate
            >
                <div className="flex items-center gap-4">
                    <Avatar
                        src={currentPhoto}
                        name={data.name}
                        className="size-20 text-xl ring-4 ring-brand-50"
                    />
                    <div>
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => fileRef.current.click()}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-semibold text-ink hover:bg-gray-50"
                            >
                                <Camera className="size-4" />{" "}
                                {currentPhoto ? "Change photo" : "Add photo"}
                            </button>
                            {currentPhoto && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        setData((current) => ({
                                            ...current,
                                            avatar: null,
                                            remove_avatar: true,
                                        }))
                                    }
                                    className="rounded-lg px-3 py-1.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                        <p className="mt-1.5 text-xs text-gray-400">
                            Optional. A square photo, JPG, PNG or WebP, up to 2
                            MB.
                        </p>
                        {(photoError || errors.avatar) && (
                            <p className="mt-1 text-xs font-medium text-red-500">
                                {photoError || errors.avatar}
                            </p>
                        )}
                    </div>
                    <input
                        ref={fileRef}
                        type="file"
                        accept={AVATAR_TYPES.join(",")}
                        className="hidden"
                        onChange={(e) => pickPhoto(e.target.files[0])}
                    />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <FormField
                        label="Traveler's name"
                        htmlFor="testimonial-name"
                        required
                        error={errors.name}
                    >
                        <TextInput
                            id="testimonial-name"
                            value={data.name}
                            onChange={(e) => change("name", e.target.value)}
                            placeholder="e.g. Nusrat Jahan"
                            maxLength={80}
                            error={errors.name}
                        />
                    </FormField>
                    <FormField
                        label="Location"
                        htmlFor="testimonial-location"
                        error={errors.location}
                    >
                        <TextInput
                            id="testimonial-location"
                            value={data.location}
                            onChange={(e) => change("location", e.target.value)}
                            placeholder="e.g. Dhaka, Bangladesh"
                            maxLength={100}
                            error={errors.location}
                        />
                    </FormField>
                </div>

                <FormField
                    label="What they said"
                    htmlFor="testimonial-message"
                    required
                    error={errors.message}
                    hint={`${data.message.length}/600`}
                >
                    <TextArea
                        id="testimonial-message"
                        rows={4}
                        value={data.message}
                        onChange={(e) => change("message", e.target.value)}
                        placeholder="Their experience in their own words."
                        maxLength={600}
                        error={errors.message}
                    />
                </FormField>

                <fieldset>
                    <legend className="mb-1.5 text-sm font-semibold text-ink">
                        Rating<span className="ml-0.5 text-red-500">*</span>
                    </legend>
                    <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((value) => (
                            <button
                                key={value}
                                type="button"
                                onClick={() => change("rating", value)}
                                aria-pressed={data.rating === value}
                                aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                                className="rounded-md p-0.5 transition-transform hover:scale-110"
                            >
                                <Star
                                    className={cn(
                                        "size-7",
                                        value <= data.rating
                                            ? "fill-amber-400 text-amber-400"
                                            : "fill-gray-200 text-gray-200",
                                    )}
                                />
                            </button>
                        ))}
                        <span className="ml-2 text-sm text-gray-500">
                            {data.rating} / 5
                        </span>
                    </div>
                    {errors.rating && (
                        <p className="mt-1.5 text-xs font-medium text-red-500">
                            {errors.rating}
                        </p>
                    )}
                </fieldset>

                <ToggleSwitch
                    checked={data.is_published}
                    onChange={(value) => change("is_published", value)}
                    label="Show on the website"
                />
            </form>
        </Modal>
    );
}

export default function Testimonials({ testimonials, section }) {
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [deleteProcessing, setDeleteProcessing] = useState(false);

    function openAdd() {
        setEditing(null);
        setFormOpen(true);
    }

    function openEdit(testimonial) {
        setEditing(testimonial);
        setFormOpen(true);
    }

    function move(testimonial, direction) {
        router.patch(
            `/admin/testimonials/${testimonial.id}/move`,
            { direction },
            { preserveScroll: true },
        );
    }

    function toggleVisibility(testimonial) {
        router.patch(
            `/admin/testimonials/${testimonial.id}/visibility`,
            { is_published: !testimonial.is_published },
            { preserveScroll: true },
        );
    }

    function confirmDelete() {
        router.delete(`/admin/testimonials/${deleting.id}`, {
            preserveScroll: true,
            onStart: () => setDeleteProcessing(true),
            onFinish: () => {
                setDeleteProcessing(false);
                setDeleting(null);
            },
        });
    }

    const shownCount = testimonials.filter(
        (testimonial) => testimonial.is_published,
    ).length;
    const iconButton =
        "grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent";

    const addButton = (
        <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
            <Plus className="size-4" /> Add testimonial
        </button>
    );

    return (
        <>
            <Head title="Testimonials" />

            <PageTitle
                title="Testimonials"
                description={`What travelers say about you. ${shownCount} of ${testimonials.length} shown on the home page, in this order.`}
                actions={addButton}
            />

            <SectionSettings section={section} />

            {testimonials.length === 0 ? (
                <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                    <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                        <MessageSquareQuote className="size-7" />
                    </span>
                    <h3 className="mt-4 font-semibold text-ink">
                        No testimonials yet
                    </h3>
                    <p className="mt-1 mb-5 max-w-sm text-sm text-gray-500">
                        Add what your travelers said. The home page section
                        stays hidden until you do.
                    </p>
                    {addButton}
                </div>
            ) : (
                <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs">
                    {testimonials.map((testimonial, index) => (
                        <li
                            key={testimonial.id}
                            className={cn(
                                "flex gap-4 px-4 py-4 sm:px-5",
                                !testimonial.is_published && "bg-gray-50/80",
                            )}
                        >
                            <Avatar
                                src={testimonial.avatar}
                                name={testimonial.name}
                                className={cn(
                                    "size-12 text-sm",
                                    !testimonial.is_published && "opacity-60",
                                )}
                            />
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                    <p className="font-semibold text-ink">
                                        {testimonial.name}
                                    </p>
                                    <Stars rating={testimonial.rating} />
                                    {!testimonial.is_published && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-gray-200 px-2 py-0.5 text-[11px] font-semibold text-gray-600">
                                            <EyeOff className="size-3" /> Hidden
                                        </span>
                                    )}
                                </div>
                                {testimonial.location && (
                                    <p className="text-xs text-gray-500">
                                        {testimonial.location}
                                    </p>
                                )}
                                <p className="mt-1.5 line-clamp-2 text-sm text-gray-600">
                                    &ldquo;{testimonial.message}&rdquo;
                                </p>
                            </div>
                            <div className="flex shrink-0 flex-wrap items-start justify-end gap-1 sm:flex-nowrap">
                                <button
                                    type="button"
                                    onClick={() => move(testimonial, "up")}
                                    disabled={index === 0}
                                    className={iconButton}
                                    aria-label={`Move ${testimonial.name} up`}
                                    title="Move up"
                                >
                                    <ArrowUp className="size-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => move(testimonial, "down")}
                                    disabled={index === testimonials.length - 1}
                                    className={iconButton}
                                    aria-label={`Move ${testimonial.name} down`}
                                    title="Move down"
                                >
                                    <ArrowDown className="size-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        toggleVisibility(testimonial)
                                    }
                                    className={iconButton}
                                    aria-label={
                                        testimonial.is_published
                                            ? `Hide ${testimonial.name}'s testimonial`
                                            : `Show ${testimonial.name}'s testimonial`
                                    }
                                    title={
                                        testimonial.is_published
                                            ? "Hide from website"
                                            : "Show on website"
                                    }
                                >
                                    {testimonial.is_published ? (
                                        <EyeOff className="size-4" />
                                    ) : (
                                        <Eye className="size-4" />
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => openEdit(testimonial)}
                                    className={iconButton}
                                    aria-label={`Edit ${testimonial.name}'s testimonial`}
                                    title="Edit"
                                >
                                    <Pencil className="size-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDeleting(testimonial)}
                                    className="grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
                                    aria-label={`Delete ${testimonial.name}'s testimonial`}
                                    title="Delete"
                                >
                                    <Trash2 className="size-4" />
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <TestimonialFormModal
                open={formOpen}
                testimonial={editing}
                onClose={() => setFormOpen(false)}
            />

            <ConfirmModal
                open={Boolean(deleting)}
                onClose={() => setDeleting(null)}
                onConfirm={confirmDelete}
                processing={deleteProcessing}
                title="Delete testimonial?"
                confirmLabel="Delete testimonial"
            >
                {deleting && (
                    <p>
                        The testimonial from{" "}
                        <span className="font-semibold text-ink">
                            {deleting.name}
                        </span>{" "}
                        and its photo will be removed permanently. To keep it,
                        hide it instead.
                    </p>
                )}
            </ConfirmModal>
        </>
    );
}

Testimonials.layout = (page) => <AdminLayout>{page}</AdminLayout>;
