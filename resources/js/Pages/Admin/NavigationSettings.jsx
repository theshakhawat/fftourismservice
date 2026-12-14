import { useState } from "react";
import { Head, router, useForm } from "@inertiajs/react";
import {
    ArrowDown,
    ArrowUp,
    ChevronDown,
    CornerDownRight,
    ExternalLink,
    Eye,
    EyeOff,
    Link2,
    ListPlus,
    Plus,
    RotateCcw,
    Save,
    Trash2,
} from "lucide-react";
import ToggleSwitch from "@/Components/Form/ToggleSwitch";
import SubmitButton from "@/Components/Form/SubmitButton";
import TextInput from "@/Components/Form/TextInput";
import ConfirmModal from "@/Components/Panel/ConfirmModal";
import FormSection from "@/Components/Panel/FormSection";
import PageTitle from "@/Components/Panel/PageTitle";
import AdminLayout from "@/Layouts/AdminLayout";
import { cn } from "@/Utils/format";

const emptyLink = { label: "", url: "", new_tab: false, is_visible: true };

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

/** Name + link inputs and the row of controls, shared by menu items and sub-menu items. */
function LinkFields({
    link,
    path,
    errors,
    onChange,
    labelPlaceholder,
    urlPlaceholder,
    urlOptional,
    controls,
}) {
    return (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
            <div className="grid flex-1 gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                <div>
                    <TextInput
                        value={link.label}
                        onChange={(e) => onChange({ label: e.target.value })}
                        placeholder={labelPlaceholder}
                        aria-label="Menu name"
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
                        placeholder={urlPlaceholder}
                        aria-label={urlOptional ? "Link (optional)" : "Link"}
                        list="navigation-pages"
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
                <IconButton
                    label={
                        link.is_visible
                            ? "Shown on the website – click to hide"
                            : "Hidden – click to show"
                    }
                    onClick={() => onChange({ is_visible: !link.is_visible })}
                    aria-pressed={!link.is_visible}
                    className={
                        !link.is_visible ? "bg-gray-100 text-gray-700" : ""
                    }
                >
                    {link.is_visible ? (
                        <Eye className="size-4" />
                    ) : (
                        <EyeOff className="size-4" />
                    )}
                </IconButton>
                {controls}
            </div>
        </div>
    );
}

function MenuItemCard({
    item,
    index,
    count,
    errors,
    limits,
    onChange,
    onMove,
    onRemove,
}) {
    const [open, setOpen] = useState(item.children.length > 0);
    const path = `menu.${index}`;
    const childErrors = Object.keys(errors).some((key) =>
        key.startsWith(`${path}.children`),
    );

    function changeChild(childIndex, patch) {
        onChange({
            children: item.children.map((child, i) =>
                i === childIndex ? { ...child, ...patch } : child,
            ),
        });
    }

    function addChild() {
        onChange({ children: [...item.children, { ...emptyLink }] });
        setOpen(true);
    }

    return (
        <li
            className={cn(
                "rounded-2xl border bg-white shadow-xs",
                item.is_visible
                    ? "border-gray-200/80"
                    : "border-dashed border-gray-300 bg-gray-50/70",
            )}
        >
            <div className="flex gap-3 p-4">
                <span className="mt-1.5 grid size-7 shrink-0 place-items-center rounded-lg bg-brand-50 text-xs font-bold text-brand-700">
                    {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                    <LinkFields
                        link={item}
                        path={path}
                        errors={errors}
                        onChange={onChange}
                        labelPlaceholder="e.g. Packages"
                        urlPlaceholder={
                            item.children.length > 0
                                ? "Optional when it has a sub-menu"
                                : "/packages"
                        }
                        urlOptional={item.children.length > 0}
                        controls={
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
                                <IconButton
                                    label="Delete menu item"
                                    onClick={onRemove}
                                    className="hover:bg-red-50 hover:text-red-600"
                                >
                                    <Trash2 className="size-4" />
                                </IconButton>
                            </>
                        }
                    />

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                        {item.children.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setOpen(!open)}
                                aria-expanded={open}
                                className={cn(
                                    "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors",
                                    childErrors
                                        ? "bg-red-50 text-red-600"
                                        : "bg-gray-100 text-gray-600 hover:text-ink",
                                )}
                            >
                                <ChevronDown
                                    className={cn(
                                        "size-3.5 transition-transform",
                                        open && "rotate-180",
                                    )}
                                />
                                {item.children.length} sub-menu{" "}
                                {item.children.length === 1 ? "item" : "items"}
                            </button>
                        )}
                        {item.children.length < limits.children && (
                            <button
                                type="button"
                                onClick={addChild}
                                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
                            >
                                <ListPlus className="size-3.5" /> Add sub-menu
                                item
                            </button>
                        )}
                    </div>
                    <FieldError message={errors[`${path}.children`]} />

                    {open && item.children.length > 0 && (
                        <ul className="mt-3 space-y-3 border-l-2 border-brand-100 pl-3 sm:pl-5">
                            {item.children.map((child, childIndex) => (
                                <li
                                    key={childIndex}
                                    className={cn(
                                        "flex gap-2",
                                        !child.is_visible && "opacity-70",
                                    )}
                                >
                                    <CornerDownRight className="mt-3 size-4 shrink-0 text-brand-400" />
                                    <div className="min-w-0 flex-1">
                                        <LinkFields
                                            link={child}
                                            path={`${path}.children.${childIndex}`}
                                            errors={errors}
                                            onChange={(patch) =>
                                                changeChild(childIndex, patch)
                                            }
                                            labelPlaceholder="e.g. Hotel Booking"
                                            urlPlaceholder="/#services"
                                            controls={
                                                <>
                                                    <IconButton
                                                        label="Move up"
                                                        onClick={() =>
                                                            onChange({
                                                                children: move(
                                                                    item.children,
                                                                    childIndex,
                                                                    -1,
                                                                ),
                                                            })
                                                        }
                                                        disabled={
                                                            childIndex === 0
                                                        }
                                                    >
                                                        <ArrowUp className="size-4" />
                                                    </IconButton>
                                                    <IconButton
                                                        label="Move down"
                                                        onClick={() =>
                                                            onChange({
                                                                children: move(
                                                                    item.children,
                                                                    childIndex,
                                                                    1,
                                                                ),
                                                            })
                                                        }
                                                        disabled={
                                                            childIndex ===
                                                            item.children
                                                                .length -
                                                                1
                                                        }
                                                    >
                                                        <ArrowDown className="size-4" />
                                                    </IconButton>
                                                    <IconButton
                                                        label="Delete sub-menu item"
                                                        onClick={() =>
                                                            onChange({
                                                                children:
                                                                    item.children.filter(
                                                                        (
                                                                            _,
                                                                            i,
                                                                        ) =>
                                                                            i !==
                                                                            childIndex,
                                                                    ),
                                                            })
                                                        }
                                                        className="hover:bg-red-50 hover:text-red-600"
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </IconButton>
                                                </>
                                            }
                                        />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </li>
    );
}

/** A small copy of the navbar, so the admin sees the result while editing. */
function MenuPreview({ menu, button }) {
    const visible = menu.filter((item) => item.is_visible && item.label.trim());

    return (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white px-4 py-3">
            <div className="flex min-w-max items-center gap-5 text-sm font-medium text-ink">
                {visible.length === 0 && (
                    <span className="text-gray-400">The menu is empty.</span>
                )}
                {visible.map((item, index) => (
                    <span
                        key={index}
                        className="inline-flex items-center gap-1"
                    >
                        {item.label}
                        {item.children.some((child) => child.is_visible) && (
                            <ChevronDown className="size-3.5 text-gray-400" />
                        )}
                    </span>
                ))}
                {button.is_visible && button.label.trim() && (
                    <span className="ml-auto rounded-md bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white">
                        {button.label}
                    </span>
                )}
            </div>
        </div>
    );
}

export default function NavigationSettings({ settings, limits, pages }) {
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

    function changeItem(index, patch) {
        setData(
            "menu",
            data.menu.map((item, i) =>
                i === index ? { ...item, ...patch } : item,
            ),
        );
    }

    function addItem() {
        setData("menu", [...data.menu, { ...emptyLink, children: [] }]);
    }

    function submit(event) {
        event.preventDefault();
        put("/admin/settings/navigation", {
            preserveScroll: true,
            onSuccess: () => setDefaults(),
        });
    }

    function resetToOriginal() {
        router.delete("/admin/settings/navigation", {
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
            <Head title="Navigation" />

            <PageTitle
                title="Navigation"
                description="Choose the menu at the top of the website: its items, their sub-menus, links and order."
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

            <datalist id="navigation-pages">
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
                        How the menu reads on the website. Hidden items are left
                        out.
                    </p>
                    <MenuPreview menu={data.menu} button={data.button} />
                </section>

                <section>
                    <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h2 className="text-[15px] font-semibold text-ink">
                                Menu items
                            </h2>
                            <p className="mt-0.5 text-sm text-gray-500">
                                Type a page like{" "}
                                <code className="rounded bg-gray-100 px-1 text-xs">
                                    /blog
                                </code>
                                , a section like{" "}
                                <code className="rounded bg-gray-100 px-1 text-xs">
                                    /#services
                                </code>{" "}
                                or a full{" "}
                                <code className="rounded bg-gray-100 px-1 text-xs">
                                    https://
                                </code>{" "}
                                link. Up to {limits.items} items.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={addItem}
                            disabled={data.menu.length >= limits.items}
                            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 disabled:opacity-50"
                        >
                            <Plus className="size-4" /> Add menu item
                        </button>
                    </div>
                    <FieldError message={errors.menu} />

                    {data.menu.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center text-sm text-gray-500">
                            The menu is empty. Add an item, or reset to the
                            original menu.
                        </div>
                    ) : (
                        <ul className="space-y-3">
                            {data.menu.map((item, index) => (
                                <MenuItemCard
                                    key={index}
                                    item={item}
                                    index={index}
                                    count={data.menu.length}
                                    errors={errors}
                                    limits={limits}
                                    onChange={(patch) =>
                                        changeItem(index, patch)
                                    }
                                    onMove={(offset) =>
                                        setData(
                                            "menu",
                                            move(data.menu, index, offset),
                                        )
                                    }
                                    onRemove={() =>
                                        setData(
                                            "menu",
                                            data.menu.filter(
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
                    title="Navbar button"
                    description="The highlighted button on the right of the menu."
                >
                    <ToggleSwitch
                        checked={data.button.is_visible}
                        onChange={(value) =>
                            setData("button", {
                                ...data.button,
                                is_visible: value,
                            })
                        }
                        label="Show the button"
                    />
                    {data.button.is_visible && (
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="button-label"
                                    className="mb-1.5 block text-sm font-semibold text-ink"
                                >
                                    Button text
                                    <span className="ml-0.5 text-red-500">
                                        *
                                    </span>
                                </label>
                                <TextInput
                                    id="button-label"
                                    value={data.button.label}
                                    onChange={(e) =>
                                        setData("button", {
                                            ...data.button,
                                            label: e.target.value,
                                        })
                                    }
                                    placeholder="Book Now"
                                    maxLength={20}
                                    error={errors["button.label"]}
                                />
                                <FieldError message={errors["button.label"]} />
                            </div>
                            <div>
                                <label
                                    htmlFor="button-url"
                                    className="mb-1.5 block text-sm font-semibold text-ink"
                                >
                                    Button link
                                    <span className="ml-0.5 text-red-500">
                                        *
                                    </span>
                                </label>
                                <TextInput
                                    id="button-url"
                                    icon={Link2}
                                    value={data.button.url}
                                    onChange={(e) =>
                                        setData("button", {
                                            ...data.button,
                                            url: e.target.value,
                                        })
                                    }
                                    placeholder="/packages"
                                    list="navigation-pages"
                                    maxLength={255}
                                    className="font-mono text-xs"
                                    error={errors["button.url"]}
                                />
                                <FieldError message={errors["button.url"]} />
                            </div>
                        </div>
                    )}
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
                            Save navigation
                        </SubmitButton>
                    </div>
                </div>
            </form>

            <ConfirmModal
                open={confirmingReset}
                onClose={() => setConfirmingReset(false)}
                onConfirm={resetToOriginal}
                processing={resetting}
                title="Reset the menu?"
                confirmLabel="Reset menu"
            >
                <p>
                    Your changes to the menu and button will be replaced by the
                    original website menu.
                </p>
            </ConfirmModal>
        </>
    );
}

NavigationSettings.layout = (page) => <AdminLayout>{page}</AdminLayout>;
