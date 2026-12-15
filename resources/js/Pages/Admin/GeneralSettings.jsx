import { useEffect, useRef, useState } from "react";
import { Head, useForm } from "@inertiajs/react";
import { ExternalLink, Globe, ImageUp, Save, Undo2 } from "lucide-react";
import FormField from "@/Components/Form/FormField";
import SubmitButton from "@/Components/Form/SubmitButton";
import TextArea from "@/Components/Form/TextArea";
import TextInput from "@/Components/Form/TextInput";
import FormSection from "@/Components/Panel/FormSection";
import PageTitle from "@/Components/Panel/PageTitle";
import AdminLayout from "@/Layouts/AdminLayout";
import { cn } from "@/Utils/format";

function formValues(settings) {
    return {
        name: settings.name,
        tagline: settings.tagline,
        meta_title: settings.meta_title,
        meta_description: settings.meta_description,
        meta_keywords: settings.meta_keywords,
        custom_css: settings.custom_css,
        custom_js: settings.custom_js,
        logo: null,
        remove_logo: false,
        favicon: null,
        remove_favicon: false,
    };
}

function CharacterCount({ value, max }) {
    return (
        <span
            className={cn(
                "text-xs",
                value.length > max ? "text-red-500" : "text-gray-400",
            )}
        >
            {value.length}/{max}
        </span>
    );
}

/** Small square image picker for the logo and browser icon, with a preview and a "use default" option. */
function BrandImagePicker({
    id,
    file,
    currentUrl,
    defaultUrl,
    removed,
    accept,
    help,
    onPick,
    onRemove,
    error,
}) {
    const inputRef = useRef(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    useEffect(() => {
        if (!file) {
            setPreviewUrl(null);
            return undefined;
        }

        const url = URL.createObjectURL(file);
        setPreviewUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [file]);

    const custom = previewUrl ?? (removed ? null : currentUrl);
    const shown = custom ?? defaultUrl;

    return (
        <div>
            <div className="flex items-center gap-4">
                <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl border border-gray-200 bg-[repeating-conic-gradient(#f3f4f6_0_25%,#fff_0_50%)] bg-[length:16px_16px] p-2">
                    <img
                        src={shown}
                        alt=""
                        className="max-h-full max-w-full object-contain"
                    />
                </div>
                <div className="min-w-0 space-y-2">
                    <p className="text-xs text-gray-500">
                        {custom ? "Your uploaded image" : "Default image"}
                        {file && " (not saved yet)"}
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => inputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-semibold text-ink shadow-xs hover:bg-gray-50"
                        >
                            <ImageUp className="size-4" />{" "}
                            {custom ? "Replace" : "Upload"}
                        </button>
                        {custom && (
                            <button
                                type="button"
                                onClick={onRemove}
                                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold text-gray-600 hover:bg-gray-100"
                            >
                                <Undo2 className="size-4" /> Use default
                            </button>
                        )}
                    </div>
                </div>
                <input
                    ref={inputRef}
                    id={id}
                    type="file"
                    accept={accept}
                    className="sr-only"
                    onChange={(e) => {
                        onPick(e.target.files?.[0] ?? null);
                        e.target.value = "";
                    }}
                />
            </div>
            {error ? (
                <p className="mt-1.5 text-xs font-medium text-red-500">
                    {error}
                </p>
            ) : (
                <p className="mt-1.5 text-xs text-gray-400">{help}</p>
            )}
        </div>
    );
}

/** How the home page could look in Google results. */
function SearchPreview({ name, title, description }) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white p-4">
            <p className="flex items-center gap-1.5 text-xs text-gray-500">
                <Globe className="size-3.5" />
                {window.location.host}
            </p>
            <p className="mt-1 truncate text-lg leading-snug text-[#1a0dab]">
                {title || name || "Website title"}
            </p>
            <p className="mt-0.5 line-clamp-2 text-sm text-gray-600">
                {description ||
                    "Add a description to tell people what the website offers."}
            </p>
        </div>
    );
}

export default function GeneralSettings({ settings, defaults, maxCss, maxJs }) {
    const {
        data,
        setData,
        post,
        processing,
        errors,
        isDirty,
        reset,
        clearErrors,
        setDefaults,
        transform,
    } = useForm(formValues(settings));

    transform((values) => ({ ...values, _method: "put" }));

    function submit(event) {
        event.preventDefault();
        post("/admin/settings/general", {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: (page) => {
                const saved = formValues(page.props.settings);
                setDefaults(saved);
                setData(saved);
            },
        });
    }

    const errorCount = Object.keys(errors).length;

    return (
        <>
            <Head title="General Settings" />

            <PageTitle
                title="General Settings"
                description="The website name, logo, browser icon, search engine (SEO) texts and custom CSS."
                actions={
                    <a
                        href="/"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50"
                    >
                        <ExternalLink className="size-4" /> View website
                    </a>
                }
            />

            <form onSubmit={submit} noValidate className="space-y-5 pb-24">
                <FormSection
                    title="Website identity"
                    description="Shown next to the logo, in the footer, in browser tabs and in emails."
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField
                            label="Website name"
                            htmlFor="name"
                            required
                            error={errors.name}
                        >
                            <TextInput
                                id="name"
                                value={data.name}
                                onChange={(e) => setData("name", e.target.value)}
                                placeholder="e.g. FNF Tourism"
                                maxLength={60}
                                error={errors.name}
                            />
                        </FormField>
                        <FormField
                            label="Tagline"
                            htmlFor="tagline"
                            error={errors.tagline}
                            hint="The small line under the name."
                        >
                            <TextInput
                                id="tagline"
                                value={data.tagline}
                                onChange={(e) =>
                                    setData("tagline", e.target.value)
                                }
                                placeholder="e.g. Tour & Travel Agency"
                                maxLength={60}
                                error={errors.tagline}
                            />
                        </FormField>
                    </div>
                </FormSection>

                <FormSection
                    title="Logo & browser icon"
                    description="The logo appears in the navbar, footer and panels. The icon (favicon) appears in browser tabs and bookmarks."
                >
                    <div className="grid gap-6 sm:grid-cols-2">
                        <FormField label="Logo" htmlFor="logo">
                            <BrandImagePicker
                                id="logo"
                                file={data.logo}
                                currentUrl={settings.logo}
                                defaultUrl={defaults.logo}
                                removed={data.remove_logo}
                                accept="image/png,image/jpeg,image/webp"
                                help="Square PNG with a transparent background works best. Up to 2 MB."
                                onPick={(file) =>
                                    setData({
                                        ...data,
                                        logo: file,
                                        remove_logo: false,
                                    })
                                }
                                onRemove={() =>
                                    setData({
                                        ...data,
                                        logo: null,
                                        remove_logo: true,
                                    })
                                }
                                error={errors.logo}
                            />
                        </FormField>
                        <FormField label="Browser icon (favicon)" htmlFor="favicon">
                            <BrandImagePicker
                                id="favicon"
                                file={data.favicon}
                                currentUrl={settings.favicon}
                                defaultUrl={defaults.favicon}
                                removed={data.remove_favicon}
                                accept="image/png,image/x-icon,image/vnd.microsoft.icon,.ico"
                                help="Square PNG (e.g. 512×512) or ICO file. Up to 1 MB."
                                onPick={(file) =>
                                    setData({
                                        ...data,
                                        favicon: file,
                                        remove_favicon: false,
                                    })
                                }
                                onRemove={() =>
                                    setData({
                                        ...data,
                                        favicon: null,
                                        remove_favicon: true,
                                    })
                                }
                                error={errors.favicon}
                            />
                        </FormField>
                    </div>
                </FormSection>

                <FormSection
                    title="Search engines (SEO)"
                    description="What Google and social media show for the website. Pages like blog posts keep their own descriptions."
                >
                    <FormField
                        label="Website title"
                        htmlFor="meta_title"
                        error={errors.meta_title}
                        hint="The home page title in browser tabs and search results. Leave empty to use the website name."
                    >
                        <TextInput
                            id="meta_title"
                            value={data.meta_title}
                            onChange={(e) =>
                                setData("meta_title", e.target.value)
                            }
                            placeholder="e.g. FNF Tourism | Tour & Travel Agency in Bangladesh"
                            maxLength={70}
                            error={errors.meta_title}
                        />
                    </FormField>
                    <div>
                        <FormField
                            label="Description"
                            htmlFor="meta_description"
                            error={errors.meta_description}
                        >
                            <TextArea
                                id="meta_description"
                                rows={3}
                                value={data.meta_description}
                                onChange={(e) =>
                                    setData("meta_description", e.target.value)
                                }
                                placeholder="One or two sentences about what the website offers."
                                maxLength={300}
                                error={errors.meta_description}
                            />
                        </FormField>
                        <div className="mt-1 flex justify-between text-xs text-gray-400">
                            <span>About 150–160 characters is ideal.</span>
                            <CharacterCount
                                value={data.meta_description}
                                max={300}
                            />
                        </div>
                    </div>
                    <FormField
                        label="Keywords"
                        htmlFor="meta_keywords"
                        error={errors.meta_keywords}
                        hint="Separate with commas, e.g. tour packages, Cox's Bazar tour, visa assistance."
                    >
                        <TextInput
                            id="meta_keywords"
                            value={data.meta_keywords}
                            onChange={(e) =>
                                setData("meta_keywords", e.target.value)
                            }
                            placeholder="tour packages, travel agency Bangladesh"
                            maxLength={500}
                            error={errors.meta_keywords}
                        />
                    </FormField>
                    <div>
                        <p className="mb-1.5 text-sm font-semibold text-ink">
                            Search result preview
                        </p>
                        <SearchPreview
                            name={data.name}
                            title={data.meta_title}
                            description={data.meta_description}
                        />
                    </div>
                </FormSection>

                <FormSection
                    title="Custom CSS"
                    description="Extra styles added to every public page (not the admin panel). For small design changes; a mistake here can break the layout."
                >
                    <div>
                        <FormField
                            label="CSS"
                            htmlFor="custom_css"
                            error={errors.custom_css}
                        >
                            <TextArea
                                id="custom_css"
                                rows={10}
                                spellCheck={false}
                                value={data.custom_css}
                                onChange={(e) =>
                                    setData("custom_css", e.target.value)
                                }
                                placeholder={
                                    "/* Example */\n.my-banner {\n    color: #16904a;\n}"
                                }
                                className="font-mono text-xs leading-relaxed"
                                error={errors.custom_css}
                            />
                        </FormField>
                        <div className="mt-1 flex justify-end">
                            <CharacterCount
                                value={data.custom_css}
                                max={maxCss}
                            />
                        </div>
                    </div>
                </FormSection>

                <FormSection
                    title="Custom JavaScript"
                    description="Code added to the end of every public page (not the admin panel), e.g. Google Analytics, Facebook Pixel or a live chat widget. Only paste code from a source you trust: it runs for every visitor."
                >
                    <div>
                        <FormField
                            label="JavaScript"
                            htmlFor="custom_js"
                            error={errors.custom_js}
                            hint="Paste plain JavaScript, or a whole snippet with its <script> tags as the provider gives it."
                        >
                            <TextArea
                                id="custom_js"
                                rows={10}
                                spellCheck={false}
                                value={data.custom_js}
                                onChange={(e) =>
                                    setData("custom_js", e.target.value)
                                }
                                placeholder={
                                    "// Example\ndocument.addEventListener('DOMContentLoaded', () => {\n    console.log('Hello from FNF Tourism');\n});"
                                }
                                className="font-mono text-xs leading-relaxed"
                                error={errors.custom_js}
                            />
                        </FormField>
                        <div className="mt-1 flex items-start justify-between gap-4 text-xs text-gray-400">
                            <span>
                                Changes show after a full page reload of the
                                website.
                            </span>
                            <CharacterCount
                                value={data.custom_js}
                                max={maxJs}
                            />
                        </div>
                    </div>
                </FormSection>

                <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200/80 bg-white/90 backdrop-blur-md lg:left-[264px]">
                    <div className="mx-auto flex max-w-[1440px] items-center justify-end gap-3 px-4 py-3 sm:px-6 lg:px-8">
                        <p className="mr-auto hidden text-sm text-gray-500 sm:block">
                            {errorCount > 0
                                ? "Please fix the highlighted fields."
                                : isDirty
                                  ? "You have unsaved changes."
                                  : "All changes saved."}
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
                            disabled={processing || !isDirty}
                            className="w-auto px-5 py-2.5"
                        >
                            Save settings
                        </SubmitButton>
                    </div>
                </div>
            </form>
        </>
    );
}

GeneralSettings.layout = (page) => <AdminLayout>{page}</AdminLayout>;
