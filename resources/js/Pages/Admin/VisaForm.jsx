import { Head, Link, useForm } from "@inertiajs/react";
import {
    ArrowDown,
    ArrowLeft,
    ArrowUp,
    CheckCircle2,
    ExternalLink,
    Link2,
    Plus,
    Save,
    Trash2,
} from "lucide-react";
import MarkdownEditor from "@/Components/Blog/MarkdownEditor";
import FormField from "@/Components/Form/FormField";
import ImageDropzone from "@/Components/Form/ImageDropzone";
import SubmitButton from "@/Components/Form/SubmitButton";
import TextArea from "@/Components/Form/TextArea";
import TextInput from "@/Components/Form/TextInput";
import ToggleSwitch from "@/Components/Form/ToggleSwitch";
import FormSection from "@/Components/Panel/FormSection";
import PageTitle from "@/Components/Panel/PageTitle";
import AdminLayout from "@/Layouts/AdminLayout";

const emptyVisa = {
    country: "",
    visa_type: "Tourist Visa",
    slug: "",
    title: "",
    price: "",
    price_note: "Visa Fee + Service Charge",
    processing_time: "",
    validity: "",
    entry_type: "",
    overview: "",
    requirements: [],
    notes: "",
    is_published: true,
    remove_image: false,
};

/** The form keeps each group's points as text, one point per line. */
function toFormGroups(requirements) {
    return requirements.map((group) => ({
        title: group.title,
        points: group.points.join("\n"),
    }));
}

function formState(visa) {
    return visa
        ? {
              ...emptyVisa,
              ...visa,
              requirements: toFormGroups(visa.requirements),
              image: null,
              remove_image: false,
          }
        : { ...emptyVisa, image: null };
}

export default function VisaForm({ visa, visaTypes, limits }) {
    const editing = Boolean(visa);
    const form = useForm(formState(visa));
    const { data, setData, processing, errors, isDirty, reset, clearErrors } =
        form;

    function change(field, value) {
        setData(field, value);
        clearErrors(field);
    }

    function changeGroup(index, patch) {
        setData(
            "requirements",
            data.requirements.map((group, i) =>
                i === index ? { ...group, ...patch } : group,
            ),
        );
    }

    function moveGroup(index, offset) {
        const next = [...data.requirements];
        [next[index], next[index + offset]] = [
            next[index + offset],
            next[index],
        ];
        setData("requirements", next);
    }

    function submit(event) {
        event.preventDefault();

        form.transform(({ id, image, ...values }) => ({
            ...values,
            requirements: values.requirements.map((group) => ({
                title: group.title,
                points: group.points
                    .split("\n")
                    .map((point) => point.trim())
                    .filter(Boolean),
            })),
            ...(image ? { image } : {}),
            ...(editing ? { _method: "put" } : {}),
        }));

        form.post(editing ? `/admin/visas/${visa.id}` : "/admin/visas", {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: (page) => {
                const saved = formState(page.props.visa);
                form.setDefaults(saved);
                setData(saved);
            },
        });
    }

    const groupError = (index) =>
        errors[`requirements.${index}.title`] ||
        errors[`requirements.${index}.points`] ||
        Object.entries(errors).find(([key]) =>
            key.startsWith(`requirements.${index}.points.`),
        )?.[1];

    const defaultTitle = `${data.country || "Country"} Visa Application & Requirements for Bangladeshi`;

    return (
        <>
            <Head title={editing ? `Edit ${visa.country} visa` : "Add visa"} />

            <datalist id="visa-types">
                {visaTypes.map((type) => (
                    <option key={type} value={type} />
                ))}
            </datalist>

            <Link
                href="/admin/visas"
                className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 transition-colors hover:text-ink"
            >
                <ArrowLeft className="size-4" /> Back to visa services
            </Link>

            <PageTitle
                title={
                    editing
                        ? `Edit ${visa.country} ${visa.visa_type}`
                        : "Add visa"
                }
                description={
                    editing
                        ? `/visa/${visa.slug}`
                        : "Everything here is shown on the visa page. Only the country, type and price are required."
                }
                actions={
                    editing && (
                        <a
                            href={`/visa/${visa.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50"
                        >
                            <ExternalLink className="size-4" /> View on website
                        </a>
                    )
                }
            />

            <form onSubmit={submit} noValidate className="space-y-5 pb-24">
                <FormSection
                    title="Basics"
                    description="Which country and kind of visa this is."
                >
                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField
                            label="Country"
                            htmlFor="country"
                            required
                            error={errors.country}
                        >
                            <TextInput
                                id="country"
                                value={data.country}
                                onChange={(e) =>
                                    change("country", e.target.value)
                                }
                                placeholder="e.g. Thailand"
                                maxLength={80}
                                error={errors.country}
                            />
                        </FormField>
                        <FormField
                            label="Visa type"
                            htmlFor="visa_type"
                            required
                            error={errors.visa_type}
                            hint="Pick one or type your own."
                        >
                            <TextInput
                                id="visa_type"
                                value={data.visa_type}
                                onChange={(e) =>
                                    change("visa_type", e.target.value)
                                }
                                list="visa-types"
                                placeholder="Tourist Visa"
                                maxLength={60}
                                error={errors.visa_type}
                            />
                        </FormField>
                    </div>
                    <FormField
                        label="Page title"
                        htmlFor="title"
                        error={errors.title}
                        hint="Leave empty to use the title shown as the placeholder."
                    >
                        <TextInput
                            id="title"
                            value={data.title}
                            onChange={(e) => change("title", e.target.value)}
                            placeholder={defaultTitle}
                            maxLength={180}
                            error={errors.title}
                        />
                    </FormField>
                    <FormField
                        label="Link"
                        htmlFor="slug"
                        error={errors.slug}
                        hint={
                            editing
                                ? "Changing the link breaks links that were already shared."
                                : "Leave empty to make it from the country and type."
                        }
                    >
                        <div className="flex items-stretch">
                            <span className="inline-flex items-center gap-1.5 rounded-l-xl border border-r-0 border-gray-200 bg-gray-100 px-3 text-sm text-gray-500">
                                <Link2 className="size-4" /> /visa/
                            </span>
                            <div className="min-w-0 flex-1">
                                <TextInput
                                    id="slug"
                                    value={data.slug}
                                    onChange={(e) =>
                                        change("slug", e.target.value)
                                    }
                                    placeholder="thailand-tourist-visa"
                                    maxLength={160}
                                    className="rounded-l-none font-mono text-xs"
                                    error={errors.slug}
                                />
                            </div>
                        </div>
                    </FormField>
                    <ToggleSwitch
                        checked={data.is_published}
                        onChange={(value) => change("is_published", value)}
                        label="Show on the website"
                    />
                </FormSection>

                <FormSection
                    title="Cover photo"
                    description="Shown on the visa card and at the top of the page. JPG, PNG or WebP, up to 4 MB. Without one, the card shows the country name."
                >
                    <ImageDropzone
                        id="image"
                        value={data.image}
                        currentUrl={data.remove_image ? null : visa?.image}
                        onChange={(file) => {
                            change("image", file);
                            setData("remove_image", false);
                        }}
                        onRemoveCurrent={() => setData("remove_image", true)}
                        error={errors.image}
                    />
                </FormSection>

                <FormSection
                    title="Price and details"
                    description="The cost summary and the quick facts on the visa page."
                >
                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField
                            label="Price per person (৳)"
                            htmlFor="price"
                            required
                            error={errors.price}
                        >
                            <TextInput
                                id="price"
                                type="number"
                                min={0}
                                value={data.price}
                                onChange={(e) =>
                                    change("price", e.target.value)
                                }
                                placeholder="e.g. 9500"
                                error={errors.price}
                            />
                        </FormField>
                        <FormField
                            label="Price note"
                            htmlFor="price_note"
                            error={errors.price_note}
                        >
                            <TextInput
                                id="price_note"
                                value={data.price_note}
                                onChange={(e) =>
                                    change("price_note", e.target.value)
                                }
                                placeholder="Visa Fee + Service Charge"
                                maxLength={100}
                                error={errors.price_note}
                            />
                        </FormField>
                        <FormField
                            label="Processing time"
                            htmlFor="processing_time"
                            error={errors.processing_time}
                        >
                            <TextInput
                                id="processing_time"
                                value={data.processing_time}
                                onChange={(e) =>
                                    change("processing_time", e.target.value)
                                }
                                placeholder="e.g. 7–10 working days"
                                maxLength={60}
                                error={errors.processing_time}
                            />
                        </FormField>
                        <FormField
                            label="Validity"
                            htmlFor="validity"
                            error={errors.validity}
                        >
                            <TextInput
                                id="validity"
                                value={data.validity}
                                onChange={(e) =>
                                    change("validity", e.target.value)
                                }
                                placeholder="e.g. 60 days"
                                maxLength={60}
                                error={errors.validity}
                            />
                        </FormField>
                        <FormField
                            label="Entry"
                            htmlFor="entry_type"
                            error={errors.entry_type}
                        >
                            <TextInput
                                id="entry_type"
                                value={data.entry_type}
                                onChange={(e) =>
                                    change("entry_type", e.target.value)
                                }
                                placeholder="e.g. Single entry"
                                maxLength={60}
                                error={errors.entry_type}
                            />
                        </FormField>
                    </div>
                    <FormField
                        label="Overview"
                        htmlFor="overview"
                        error={errors.overview}
                        hint="A short introduction under the title."
                    >
                        <TextArea
                            id="overview"
                            rows={3}
                            value={data.overview}
                            onChange={(e) => change("overview", e.target.value)}
                            maxLength={2000}
                            error={errors.overview}
                        />
                    </FormField>
                </FormSection>

                <FormSection
                    title="Required documents"
                    description={`Group the documents, e.g. "Passport" or "Bank documents", and write one point per line. Up to ${limits.groups} groups.`}
                >
                    {data.requirements.length === 0 && (
                        <p className="text-sm text-gray-500">
                            No documents yet. The section is hidden on the
                            website until you add a group.
                        </p>
                    )}
                    <ol className="space-y-4">
                        {data.requirements.map((group, index) => (
                            <li
                                key={index}
                                className="rounded-xl border border-gray-200 bg-gray-50/60 p-4"
                            >
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="size-5 shrink-0 text-brand-600" />
                                    <TextInput
                                        value={group.title}
                                        onChange={(e) =>
                                            changeGroup(index, {
                                                title: e.target.value,
                                            })
                                        }
                                        placeholder="Group name, e.g. Passport"
                                        aria-label="Document group name"
                                        maxLength={120}
                                        className="bg-white py-2.5 font-semibold"
                                        error={
                                            errors[
                                                `requirements.${index}.title`
                                            ]
                                        }
                                    />
                                    <button
                                        type="button"
                                        onClick={() => moveGroup(index, -1)}
                                        disabled={index === 0}
                                        className="grid size-8 shrink-0 place-items-center rounded-lg text-gray-500 hover:bg-white hover:text-ink disabled:opacity-30"
                                        aria-label="Move group up"
                                        title="Move up"
                                    >
                                        <ArrowUp className="size-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => moveGroup(index, 1)}
                                        disabled={
                                            index ===
                                            data.requirements.length - 1
                                        }
                                        className="grid size-8 shrink-0 place-items-center rounded-lg text-gray-500 hover:bg-white hover:text-ink disabled:opacity-30"
                                        aria-label="Move group down"
                                        title="Move down"
                                    >
                                        <ArrowDown className="size-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setData(
                                                "requirements",
                                                data.requirements.filter(
                                                    (_, i) => i !== index,
                                                ),
                                            )
                                        }
                                        className="grid size-8 shrink-0 place-items-center rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600"
                                        aria-label="Delete group"
                                        title="Delete group"
                                    >
                                        <Trash2 className="size-4" />
                                    </button>
                                </div>
                                <TextArea
                                    rows={4}
                                    value={group.points}
                                    onChange={(e) =>
                                        changeGroup(index, {
                                            points: e.target.value,
                                        })
                                    }
                                    placeholder={
                                        "One point per line, e.g.\nOriginal passport valid for at least 6 months\nTwo blank pages for the visa stamp"
                                    }
                                    aria-label="Points, one per line"
                                    className="mt-3 bg-white"
                                />
                                {groupError(index) && (
                                    <p className="mt-1.5 text-xs font-medium text-red-500">
                                        {groupError(index)}
                                    </p>
                                )}
                            </li>
                        ))}
                    </ol>
                    {errors.requirements && (
                        <p className="text-xs font-medium text-red-500">
                            {errors.requirements}
                        </p>
                    )}
                    {data.requirements.length < limits.groups && (
                        <button
                            type="button"
                            onClick={() =>
                                setData("requirements", [
                                    ...data.requirements,
                                    { title: "", points: "" },
                                ])
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                        >
                            <Plus className="size-4" /> Add document group
                        </button>
                    )}
                </FormSection>

                <FormSection
                    title="More information"
                    description="Optional. Notes, tips or embassy details shown below the documents. Use the toolbar for headings and lists."
                >
                    <MarkdownEditor
                        id="notes"
                        value={data.notes}
                        onChange={(value) => change("notes", value)}
                        error={errors.notes}
                    />
                    {errors.notes && (
                        <p className="text-xs font-medium text-red-500">
                            {errors.notes}
                        </p>
                    )}
                </FormSection>

                <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200/80 bg-white/90 backdrop-blur-md lg:left-[264px]">
                    <div className="mx-auto flex max-w-[1440px] items-center justify-end gap-3 px-4 py-3 sm:px-6 lg:px-8">
                        <p className="mr-auto hidden text-sm text-gray-500 sm:block">
                            {Object.keys(errors).length > 0
                                ? "Please fix the highlighted fields."
                                : isDirty
                                  ? "You have unsaved changes."
                                  : editing
                                    ? "All changes saved."
                                    : "Fill in the details and save."}
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                reset();
                                clearErrors();
                            }}
                            disabled={!isDirty || processing}
                            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent"
                        >
                            Discard
                        </button>
                        <SubmitButton
                            processing={processing}
                            processingLabel="Saving..."
                            icon={Save}
                            disabled={processing || (editing && !isDirty)}
                            className="w-auto px-5 py-2.5"
                        >
                            {editing ? "Save changes" : "Add visa"}
                        </SubmitButton>
                    </div>
                </div>
            </form>
        </>
    );
}

VisaForm.layout = (page) => <AdminLayout>{page}</AdminLayout>;
