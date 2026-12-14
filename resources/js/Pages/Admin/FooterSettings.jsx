import { useState } from "react";
import { Head, Link, router, useForm } from "@inertiajs/react";
import {
    ArrowDown,
    ArrowUp,
    ExternalLink,
    Eye,
    EyeOff,
    Link2,
    Mail,
    MapPin,
    Phone,
    Plus,
    RotateCcw,
    Save,
    Trash2,
} from "lucide-react";
import FormField from "@/Components/Form/FormField";
import SubmitButton from "@/Components/Form/SubmitButton";
import TextArea from "@/Components/Form/TextArea";
import TextInput from "@/Components/Form/TextInput";
import ToggleSwitch from "@/Components/Form/ToggleSwitch";
import ConfirmModal from "@/Components/Panel/ConfirmModal";
import FormSection from "@/Components/Panel/FormSection";
import PageTitle from "@/Components/Panel/PageTitle";
import AdminLayout from "@/Layouts/AdminLayout";
import { cn } from "@/Utils/format";

const emptyLink = { label: "", url: "", new_tab: false, is_visible: true };
const emptyColumn = { title: "", is_visible: true, links: [] };

function move(list, index, offset) {
    const next = [...list];
    const target = index + offset;

    if (target < 0 || target >= next.length) {
        return list;
    }

    [next[index], next[target]] = [next[target], next[index]];

    return next;
}

function FieldError({ message }) {
    return message ? (
        <p className="mt-1 text-xs font-medium text-red-500">{message}</p>
    ) : null;
}

function IconButton({ label, className, children, ...props }) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            className={cn(
                "grid size-8 shrink-0 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent",
                className,
            )}
            {...props}
        >
            {children}
        </button>
    );
}

function VisibilityButton({ visible, onToggle }) {
    return (
        <IconButton
            label={
                visible
                    ? "Shown on the website – click to hide"
                    : "Hidden – click to show"
            }
            onClick={onToggle}
            aria-pressed={!visible}
            className={!visible ? "bg-gray-100 text-gray-700" : ""}
        >
            {visible ? (
                <Eye className="size-4" />
            ) : (
                <EyeOff className="size-4" />
            )}
        </IconButton>
    );
}

function MoveButtons({ index, count, onMove }) {
    return (
        <>
            <IconButton
                label="Move up"
                onClick={() => onMove(-1)}
                disabled={index === 0}
            >
                <ArrowUp className="size-4" />
            </IconButton>
            <IconButton
                label="Move down"
                onClick={() => onMove(1)}
                disabled={index === count - 1}
            >
                <ArrowDown className="size-4" />
            </IconButton>
        </>
    );
}

function LinkRow({ link, index, count, path, errors, onChange, onMove, onRemove }) {
    return (
        <li
            className={cn(
                "flex flex-col gap-3 lg:flex-row lg:items-start",
                !link.is_visible && "opacity-70",
            )}
        >
            <div className="grid flex-1 gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                <div>
                    <TextInput
                        value={link.label}
                        onChange={(e) => onChange({ label: e.target.value })}
                        placeholder="e.g. Packages"
                        aria-label="Link name"
                        maxLength={40}
                        className="py-2.5"
                        error={errors[`${path}.label`]}
                    />
                    <FieldError message={errors[`${path}.label`]} />
                </div>
                <div>
                    <TextInput
                        icon={Link2}
                        value={link.url}
                        onChange={(e) => onChange({ url: e.target.value })}
                        placeholder="/packages"
                        aria-label="Link"
                        list="footer-pages"
                        maxLength={255}
                        className="py-2.5 font-mono text-xs"
                        error={errors[`${path}.url`]}
                    />
                    <FieldError message={errors[`${path}.url`]} />
                </div>
            </div>
            <div className="flex items-center gap-1 lg:pt-1">
                <IconButton
                    label={
                        link.new_tab
                            ? "Opens in a new tab"
                            : "Opens in the same tab"
                    }
                    onClick={() => onChange({ new_tab: !link.new_tab })}
                    aria-pressed={link.new_tab}
                    className={
                        link.new_tab
                            ? "bg-brand-50 text-brand-700 hover:bg-brand-100 hover:text-brand-800"
                            : ""
                    }
                >
                    <ExternalLink className="size-4" />
                </IconButton>
                <VisibilityButton
                    visible={link.is_visible}
                    onToggle={() => onChange({ is_visible: !link.is_visible })}
                />
                <MoveButtons index={index} count={count} onMove={onMove} />
                <IconButton
                    label="Delete link"
                    onClick={onRemove}
                    className="hover:bg-red-50 hover:text-red-600"
                >
                    <Trash2 className="size-4" />
                </IconButton>
            </div>
        </li>
    );
}

function ColumnCard({ column, index, count, errors, limits, onChange, onMove, onRemove }) {
    const path = `columns.${index}`;

    function changeLink(linkIndex, patch) {
        onChange({
            links: column.links.map((link, i) =>
                i === linkIndex ? { ...link, ...patch } : link,
            ),
        });
    }

    return (
        <li
            className={cn(
                "rounded-2xl border bg-white p-4 shadow-xs sm:p-5",
                column.is_visible
                    ? "border-gray-200/80"
                    : "border-dashed border-gray-300 bg-gray-50/70",
            )}
        >
            <div className="flex items-start gap-3">
                <span className="mt-1.5 grid size-7 shrink-0 place-items-center rounded-lg bg-brand-50 text-xs font-bold text-brand-700">
                    {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                    <TextInput
                        value={column.title}
                        onChange={(e) => onChange({ title: e.target.value })}
                        placeholder="Column heading, e.g. Quick Links"
                        aria-label="Column heading"
                        maxLength={40}
                        className="py-2.5 font-semibold"
                        error={errors[`${path}.title`]}
                    />
                    <FieldError message={errors[`${path}.title`]} />
                </div>
                <div className="flex items-center gap-1 pt-1">
                    <VisibilityButton
                        visible={column.is_visible}
                        onToggle={() =>
                            onChange({ is_visible: !column.is_visible })
                        }
                    />
                    <MoveButtons index={index} count={count} onMove={onMove} />
                    <IconButton
                        label="Delete column"
                        onClick={onRemove}
                        className="hover:bg-red-50 hover:text-red-600"
                    >
                        <Trash2 className="size-4" />
                    </IconButton>
                </div>
            </div>

            <div className="mt-4 border-l-2 border-brand-100 pl-3 sm:ml-10 sm:pl-5">
                {column.links.length === 0 ? (
                    <p className="py-2 text-sm text-gray-500">
                        No links yet.
                    </p>
                ) : (
                    <ul className="space-y-3">
                        {column.links.map((link, linkIndex) => (
                            <LinkRow
                                key={linkIndex}
                                link={link}
                                index={linkIndex}
                                count={column.links.length}
                                path={`${path}.links.${linkIndex}`}
                                errors={errors}
                                onChange={(patch) => changeLink(linkIndex, patch)}
                                onMove={(offset) =>
                                    onChange({
                                        links: move(column.links, linkIndex, offset),
                                    })
                                }
                                onRemove={() =>
                                    onChange({
                                        links: column.links.filter(
                                            (_, i) => i !== linkIndex,
                                        ),
                                    })
                                }
                            />
                        ))}
                    </ul>
                )}
                <FieldError message={errors[`${path}.links`]} />
                {column.links.length < limits.links && (
                    <button
                        type="button"
                        onClick={() =>
                            onChange({ links: [...column.links, { ...emptyLink }] })
                        }
                        className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
                    >
                        <Plus className="size-3.5" /> Add link
                    </button>
                )}
            </div>
        </li>
    );
}

/** A small copy of the footer, so the admin sees the result while editing. */
function FooterPreview({ data, contact, siteName }) {
    const columns = data.columns.filter((column) => column.is_visible);
    const copyright = data.copyright
        .replaceAll("{year}", String(new Date().getFullYear()))
        .replaceAll("{site}", siteName);
    const contactLines = data.contact.is_visible
        ? [
              data.contact.show_phone && { icon: Phone, text: contact.phone },
              data.contact.show_email && { icon: Mail, text: contact.email },
              data.contact.show_address &&
                  contact.address.length > 0 && {
                      icon: MapPin,
                      text: contact.address.join(", "),
                  },
          ].filter(Boolean)
        : [];

    return (
        <div className="overflow-x-auto rounded-xl bg-footer text-gray-300">
            <div className="flex min-w-max gap-8 p-5 text-xs">
                <div className="w-44">
                    <p className="text-sm font-bold text-white">{siteName}</p>
                    {data.about.description && (
                        <p className="mt-2 line-clamp-3 leading-relaxed">
                            {data.about.description}
                        </p>
                    )}
                    {data.about.show_socials && contact.socials > 0 && (
                        <div className="mt-2 flex gap-1">
                            {Array.from({ length: contact.socials }).map(
                                (_, i) => (
                                    <span
                                        key={i}
                                        className="size-4 rounded bg-white/15"
                                    />
                                ),
                            )}
                        </div>
                    )}
                </div>
                {columns.map((column, index) => (
                    <div key={index} className="w-28">
                        <p className="mb-2 font-semibold text-white">
                            {column.title || "Untitled"}
                        </p>
                        <ul className="space-y-1">
                            {column.links
                                .filter((link) => link.is_visible)
                                .map((link, i) => (
                                    <li key={i} className="truncate">
                                        {link.label || "—"}
                                    </li>
                                ))}
                        </ul>
                    </div>
                ))}
                {contactLines.length > 0 && (
                    <div className="w-44">
                        <p className="mb-2 font-semibold text-white">
                            {data.contact.title}
                        </p>
                        <ul className="space-y-1">
                            {contactLines.map(({ icon: Icon, text }, i) => (
                                <li key={i} className="flex gap-1.5">
                                    <Icon className="mt-0.5 size-3 shrink-0" />
                                    <span className="line-clamp-2">{text}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                {data.newsletter.is_visible && (
                    <div className="w-40">
                        <p className="mb-2 font-semibold text-white">
                            {data.newsletter.title}
                        </p>
                        <p className="line-clamp-2">{data.newsletter.text}</p>
                        <div className="mt-2 h-6 rounded bg-white" />
                    </div>
                )}
            </div>
            <p className="border-t border-white/10 px-5 py-2.5 text-center text-[11px] text-gray-400">
                {copyright}
            </p>
        </div>
    );
}

export default function FooterSettings({ settings, contact, limits, pages, site }) {
    const {
        data,
        setData,
        put,
        processing,
        errors,
        isDirty,
        reset,
        clearErrors,
        setDefaults,
    } = useForm(settings);
    const [confirmingReset, setConfirmingReset] = useState(false);
    const [resetting, setResetting] = useState(false);

    function changeColumn(index, patch) {
        setData(
            "columns",
            data.columns.map((column, i) =>
                i === index ? { ...column, ...patch } : column,
            ),
        );
    }

    function changeSection(section, patch) {
        setData(section, { ...data[section], ...patch });
    }

    function submit(event) {
        event.preventDefault();
        put("/admin/settings/footer", {
            preserveScroll: true,
            onSuccess: () => setDefaults(),
        });
    }

    function resetToOriginal() {
        router.delete("/admin/settings/footer", {
            preserveScroll: true,
            onStart: () => setResetting(true),
            onSuccess: (page) => {
                setDefaults(page.props.settings);
                setData(page.props.settings);
                clearErrors();
            },
            onFinish: () => {
                setResetting(false);
                setConfirmingReset(false);
            },
        });
    }

    const errorCount = Object.keys(errors).length;

    return (
        <>
            <Head title="Footer" />

            <PageTitle
                title="Footer"
                description="Choose what the bottom of every website page shows: text, link columns, contact details, newsletter and copyright."
                actions={
                    <button
                        type="button"
                        onClick={() => setConfirmingReset(true)}
                        className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50"
                    >
                        <RotateCcw className="size-4" /> Reset to original
                    </button>
                }
            />

            <datalist id="footer-pages">
                {pages.map((page) => (
                    <option key={page.url} value={page.url}>
                        {page.label}
                    </option>
                ))}
            </datalist>

            <form onSubmit={submit} noValidate className="space-y-5 pb-24">
                <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs sm:p-6">
                    <h2 className="text-[15px] font-semibold text-ink">
                        Preview
                    </h2>
                    <p className="mt-1 mb-4 text-sm text-gray-500">
                        A small copy of the footer. Hidden parts are left out.
                    </p>
                    <FooterPreview
                        data={data}
                        contact={contact}
                        siteName={site.name}
                    />
                </section>

                <FormSection
                    title="Brand block"
                    description="The logo column on the left: a short line about the agency and the social icons."
                >
                    <FormField
                        label="Short description"
                        htmlFor="about-description"
                        error={errors["about.description"]}
                        hint="Optional. Up to 300 characters."
                    >
                        <TextArea
                            id="about-description"
                            rows={3}
                            maxLength={300}
                            value={data.about.description}
                            onChange={(e) =>
                                changeSection("about", {
                                    description: e.target.value,
                                })
                            }
                            placeholder="What the agency offers, in one or two sentences."
                            error={errors["about.description"]}
                        />
                    </FormField>
                    <div>
                        <ToggleSwitch
                            checked={data.about.show_socials}
                            onChange={(value) =>
                                changeSection("about", { show_socials: value })
                            }
                            label="Show social media icons"
                        />
                        <p className="mt-1.5 text-xs text-gray-400">
                            The icons and their links are managed in{" "}
                            <Link
                                href="/admin/settings/contact"
                                className="font-medium text-brand-700 hover:underline"
                            >
                                Contact Info
                            </Link>
                            .
                        </p>
                    </div>
                </FormSection>

                <section>
                    <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h2 className="text-[15px] font-semibold text-ink">
                                Link columns
                            </h2>
                            <p className="mt-0.5 text-sm text-gray-500">
                                Each column has a heading and a list of links.
                                Up to {limits.columns} columns with{" "}
                                {limits.links} links each.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() =>
                                setData("columns", [
                                    ...data.columns,
                                    { ...emptyColumn, links: [{ ...emptyLink }] },
                                ])
                            }
                            disabled={data.columns.length >= limits.columns}
                            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 disabled:opacity-50"
                        >
                            <Plus className="size-4" /> Add column
                        </button>
                    </div>
                    <FieldError message={errors.columns} />

                    {data.columns.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center text-sm text-gray-500">
                            No link columns. Add one, or leave the footer
                            without links.
                        </div>
                    ) : (
                        <ul className="space-y-3">
                            {data.columns.map((column, index) => (
                                <ColumnCard
                                    key={index}
                                    column={column}
                                    index={index}
                                    count={data.columns.length}
                                    errors={errors}
                                    limits={limits}
                                    onChange={(patch) =>
                                        changeColumn(index, patch)
                                    }
                                    onMove={(offset) =>
                                        setData(
                                            "columns",
                                            move(data.columns, index, offset),
                                        )
                                    }
                                    onRemove={() =>
                                        setData(
                                            "columns",
                                            data.columns.filter(
                                                (_, i) => i !== index,
                                            ),
                                        )
                                    }
                                />
                            ))}
                        </ul>
                    )}
                </section>

                <FormSection
                    title="Contact block"
                    description="Phone, email and address. Their values come from Contact Info."
                >
                    <ToggleSwitch
                        checked={data.contact.is_visible}
                        onChange={(value) =>
                            changeSection("contact", { is_visible: value })
                        }
                        label="Show the contact block"
                    />
                    {data.contact.is_visible && (
                        <>
                            <FormField
                                label="Heading"
                                htmlFor="contact-title"
                                required
                                error={errors["contact.title"]}
                            >
                                <TextInput
                                    id="contact-title"
                                    value={data.contact.title}
                                    onChange={(e) =>
                                        changeSection("contact", {
                                            title: e.target.value,
                                        })
                                    }
                                    placeholder="Contact Us"
                                    maxLength={40}
                                    error={errors["contact.title"]}
                                />
                            </FormField>
                            <div className="flex flex-col items-start gap-3 rounded-xl bg-gray-50 p-4">
                                <ToggleSwitch
                                    checked={data.contact.show_phone}
                                    onChange={(value) =>
                                        changeSection("contact", {
                                            show_phone: value,
                                        })
                                    }
                                    label={`Phone (${contact.phone})`}
                                />
                                <ToggleSwitch
                                    checked={data.contact.show_email}
                                    onChange={(value) =>
                                        changeSection("contact", {
                                            show_email: value,
                                        })
                                    }
                                    label={`Email (${contact.email})`}
                                />
                                <ToggleSwitch
                                    checked={data.contact.show_address}
                                    onChange={(value) =>
                                        changeSection("contact", {
                                            show_address: value,
                                        })
                                    }
                                    label="Office address"
                                />
                                <p className="text-xs text-gray-400">
                                    To change the number, email or address, go
                                    to{" "}
                                    <Link
                                        href="/admin/settings/contact"
                                        className="font-medium text-brand-700 hover:underline"
                                    >
                                        Contact Info
                                    </Link>
                                    .
                                </p>
                            </div>
                        </>
                    )}
                </FormSection>

                <FormSection
                    title="Newsletter"
                    description="The email sign-up box on the right."
                >
                    <ToggleSwitch
                        checked={data.newsletter.is_visible}
                        onChange={(value) =>
                            changeSection("newsletter", { is_visible: value })
                        }
                        label="Show the newsletter sign-up"
                    />
                    {data.newsletter.is_visible && (
                        <>
                            <FormField
                                label="Heading"
                                htmlFor="newsletter-title"
                                required
                                error={errors["newsletter.title"]}
                            >
                                <TextInput
                                    id="newsletter-title"
                                    value={data.newsletter.title}
                                    onChange={(e) =>
                                        changeSection("newsletter", {
                                            title: e.target.value,
                                        })
                                    }
                                    placeholder="Newsletter"
                                    maxLength={40}
                                    error={errors["newsletter.title"]}
                                />
                            </FormField>
                            <FormField
                                label="Text above the box"
                                htmlFor="newsletter-text"
                                error={errors["newsletter.text"]}
                                hint="Optional."
                            >
                                <TextInput
                                    id="newsletter-text"
                                    value={data.newsletter.text}
                                    onChange={(e) =>
                                        changeSection("newsletter", {
                                            text: e.target.value,
                                        })
                                    }
                                    placeholder="Subscribe for the latest travel deals and updates."
                                    maxLength={200}
                                    error={errors["newsletter.text"]}
                                />
                            </FormField>
                        </>
                    )}
                </FormSection>

                <FormSection
                    title="Copyright line"
                    description="The small line at the very bottom of the page."
                >
                    <FormField
                        label="Text"
                        htmlFor="copyright"
                        required
                        error={errors.copyright}
                        hint="{year} becomes the current year and {site} the website name."
                    >
                        <TextInput
                            id="copyright"
                            value={data.copyright}
                            onChange={(e) =>
                                setData("copyright", e.target.value)
                            }
                            placeholder="© {year} {site}. All rights reserved."
                            maxLength={150}
                            error={errors.copyright}
                        />
                    </FormField>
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
                            Save footer
                        </SubmitButton>
                    </div>
                </div>
            </form>

            <ConfirmModal
                open={confirmingReset}
                onClose={() => setConfirmingReset(false)}
                onConfirm={resetToOriginal}
                processing={resetting}
                title="Reset the footer?"
                confirmLabel="Reset footer"
            >
                <p>
                    Your changes to the footer will be replaced by the original
                    content. Contact details are not affected.
                </p>
            </ConfirmModal>
        </>
    );
}

FooterSettings.layout = (page) => <AdminLayout>{page}</AdminLayout>;
