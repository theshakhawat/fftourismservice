import { useState } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import {
    ArrowLeft,
    CalendarClock,
    ExternalLink,
    Eye,
    FileText,
    Hash,
    Link2,
    Save,
    Send,
    X,
} from "lucide-react";
import MarkdownEditor from "@/Components/Blog/MarkdownEditor";
import FormField from "@/Components/Form/FormField";
import ImageDropzone from "@/Components/Form/ImageDropzone";
import SelectMenu from "@/Components/Form/SelectMenu";
import SubmitButton from "@/Components/Form/SubmitButton";
import TextArea from "@/Components/Form/TextArea";
import TextInput from "@/Components/Form/TextInput";
import ToggleSwitch from "@/Components/Form/ToggleSwitch";
import { fieldBase, fieldState } from "@/Components/Form/styles";
import PageTitle from "@/Components/Panel/PageTitle";
import AdminLayout from "@/Layouts/AdminLayout";
import { cn } from "@/Utils/format";

const emptyPost = {
    title: "",
    slug: "",
    excerpt: "",
    body: "",
    blog_category_id: null,
    tags: [],
    is_featured: false,
    allow_comments: true,
    status: "published",
    publish_at: "",
    remove_image: false,
};

const saveLabels = {
    draft: "Save draft",
    published: "Publish",
    scheduled: "Schedule",
};

function Panel({ title, children }) {
    return (
        <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
            {title && (
                <h2 className="mb-4 text-[15px] font-semibold text-ink">
                    {title}
                </h2>
            )}
            {children}
        </section>
    );
}

/** Chips for tags: type and press Enter or comma to add one. */
function TagInput({ id, tags, onChange, max, error }) {
    const [text, setText] = useState("");

    function add(raw) {
        const tag = raw.replace(/\s+/g, " ").trim().toLowerCase().slice(0, 40);

        if (tag && !tags.includes(tag) && tags.length < max) {
            onChange([...tags, tag]);
        }

        setText("");
    }

    function keyDown(event) {
        if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            add(text);
        } else if (
            event.key === "Backspace" &&
            text === "" &&
            tags.length > 0
        ) {
            onChange(tags.slice(0, -1));
        }
    }

    return (
        <div
            className={cn(
                fieldBase,
                fieldState(error),
                "flex flex-wrap items-center gap-1.5 px-2.5 py-2 focus-within:bg-white",
            )}
        >
            {tags.map((tag) => (
                <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-full bg-brand-50 py-0.5 pr-1 pl-2 text-xs font-semibold text-brand-700 ring-1 ring-brand-200"
                >
                    <Hash className="size-3" />
                    {tag}
                    <button
                        type="button"
                        onClick={() =>
                            onChange(tags.filter((item) => item !== tag))
                        }
                        className="grid size-4 place-items-center rounded-full hover:bg-brand-100"
                        aria-label={`Remove tag ${tag}`}
                    >
                        <X className="size-3" />
                    </button>
                </span>
            ))}
            {tags.length < max && (
                <input
                    id={id}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={keyDown}
                    onBlur={() => text && add(text)}
                    placeholder={
                        tags.length === 0
                            ? "e.g. beach, budget travel"
                            : "Add tag..."
                    }
                    maxLength={40}
                    className="min-w-24 flex-1 border-0 bg-transparent p-1 text-sm text-ink placeholder:text-gray-400 focus:ring-0 focus:outline-none"
                />
            )}
        </div>
    );
}

export default function BlogPostForm({ post, categories, maxTags }) {
    const editing = Boolean(post);
    const wasPublished = post?.status === "published";
    const form = useForm({
        ...emptyPost,
        ...(post ? { ...post, publish_at: post.publish_at ?? "" } : {}),
        image: null,
        remove_image: false,
    });
    const { data, setData, processing, errors, isDirty, reset, clearErrors } =
        form;

    function change(field, value) {
        setData(field, value);
        clearErrors(field);
    }

    function submit(event) {
        event.preventDefault();

        form.transform(({ image, id, published_at, views, ...values }) => ({
            ...values,
            ...(image ? { image } : {}),
            ...(editing ? { _method: "put" } : {}),
        }));

        form.post(editing ? `/admin/posts/${post.id}` : "/admin/posts", {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: (page) => {
                const saved = page.props.post;

                if (saved) {
                    const next = {
                        ...emptyPost,
                        ...saved,
                        publish_at: saved.publish_at ?? "",
                        image: null,
                        remove_image: false,
                    };
                    form.setDefaults(next);
                    setData(next);
                }
            },
        });
    }

    const statusOptions = [
        {
            value: "draft",
            label: "Draft",
            description: "Only admins can see it.",
            icon: FileText,
        },
        {
            value: "published",
            label: wasPublished ? "Published" : "Publish now",
            description: wasPublished
                ? `Live since ${post.published_at}.`
                : "Goes live as soon as you save.",
            icon: Send,
        },
        {
            value: "scheduled",
            label: "Schedule",
            description: "Goes live at the time you choose.",
            icon: CalendarClock,
        },
    ];

    const errorCount = Object.keys(errors).length;
    const viewHref = editing ? `/blog/${post.slug}` : null;

    return (
        <>
            <Head title={editing ? `Edit ${post.title}` : "Write article"} />

            <Link
                href="/admin/posts"
                className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 transition-colors hover:text-ink"
            >
                <ArrowLeft className="size-4" /> Back to blog posts
            </Link>

            <PageTitle
                title={editing ? "Edit article" : "Write article"}
                description={
                    editing
                        ? `${post.views.toLocaleString()} ${post.views === 1 ? "view" : "views"} · /blog/${post.slug}`
                        : "Write your story, add a cover photo and choose when it goes live."
                }
                actions={
                    editing && (
                        <a
                            href={viewHref}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50"
                        >
                            {wasPublished ? (
                                <ExternalLink className="size-4" />
                            ) : (
                                <Eye className="size-4" />
                            )}
                            {wasPublished ? "View on website" : "Preview"}
                        </a>
                    )
                }
            />

            <form
                onSubmit={submit}
                noValidate
                className="grid gap-5 pb-24 xl:grid-cols-[minmax(0,1fr)_340px]"
            >
                <div className="min-w-0 space-y-5">
                    <Panel>
                        <div className="space-y-5">
                            <FormField
                                label="Title"
                                htmlFor="title"
                                required
                                error={errors.title}
                            >
                                <TextInput
                                    id="title"
                                    value={data.title}
                                    onChange={(e) =>
                                        change("title", e.target.value)
                                    }
                                    placeholder="e.g. 10 Things to Pack for a Beach Holiday"
                                    maxLength={180}
                                    className="text-base font-semibold"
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
                                        : "Leave empty to make it from the title."
                                }
                            >
                                <div className="flex items-stretch">
                                    <span className="inline-flex items-center gap-1.5 rounded-l-xl border border-r-0 border-gray-200 bg-gray-100 px-3 text-sm text-gray-500">
                                        <Link2 className="size-4" /> /blog/
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <TextInput
                                            id="slug"
                                            value={data.slug}
                                            onChange={(e) =>
                                                change("slug", e.target.value)
                                            }
                                            placeholder="made-from-the-title"
                                            maxLength={190}
                                            className="rounded-l-none font-mono text-xs"
                                            error={errors.slug}
                                        />
                                    </div>
                                </div>
                            </FormField>

                            <FormField
                                label="Summary"
                                htmlFor="excerpt"
                                error={errors.excerpt}
                                hint={`Shown on the blog cards and in search results. ${data.excerpt.length}/300`}
                            >
                                <TextArea
                                    id="excerpt"
                                    rows={3}
                                    value={data.excerpt}
                                    onChange={(e) =>
                                        change("excerpt", e.target.value)
                                    }
                                    placeholder="One or two sentences about the article."
                                    maxLength={300}
                                    error={errors.excerpt}
                                />
                            </FormField>
                        </div>
                    </Panel>

                    <Panel>
                        <FormField
                            label="Article"
                            htmlFor="body"
                            required
                            error={errors.body}
                        >
                            <MarkdownEditor
                                id="body"
                                value={data.body}
                                onChange={(value) => change("body", value)}
                                error={errors.body}
                            />
                        </FormField>
                    </Panel>
                </div>

                <div className="space-y-5">
                    <Panel title="Publishing">
                        <fieldset className="space-y-2">
                            <legend className="sr-only">Status</legend>
                            {statusOptions.map(
                                ({ value, label, description, icon: Icon }) => (
                                    <label
                                        key={value}
                                        className={cn(
                                            "flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors",
                                            data.status === value
                                                ? "border-brand-500 bg-brand-50/60 ring-1 ring-brand-500"
                                                : "border-gray-200 hover:border-gray-300",
                                        )}
                                    >
                                        <input
                                            type="radio"
                                            name="status"
                                            value={value}
                                            checked={data.status === value}
                                            onChange={() => {
                                                change("status", value);
                                                clearErrors("publish_at");
                                            }}
                                            className="sr-only"
                                        />
                                        <Icon
                                            className={cn(
                                                "mt-0.5 size-4 shrink-0",
                                                data.status === value
                                                    ? "text-brand-600"
                                                    : "text-gray-400",
                                            )}
                                        />
                                        <span>
                                            <span className="block text-sm font-semibold text-ink">
                                                {label}
                                            </span>
                                            <span className="block text-xs text-gray-500">
                                                {description}
                                            </span>
                                        </span>
                                    </label>
                                ),
                            )}
                        </fieldset>
                        {errors.status && (
                            <p className="mt-1.5 text-xs font-medium text-red-500">
                                {errors.status}
                            </p>
                        )}

                        {data.status === "scheduled" && (
                            <FormField
                                label="Go live on"
                                htmlFor="publish_at"
                                required
                                error={errors.publish_at}
                                className="mt-4"
                            >
                                <TextInput
                                    id="publish_at"
                                    type="datetime-local"
                                    value={data.publish_at}
                                    onChange={(e) =>
                                        change("publish_at", e.target.value)
                                    }
                                    error={errors.publish_at}
                                />
                            </FormField>
                        )}

                        <div className="mt-5 space-y-3 border-t border-gray-100 pt-4">
                            <ToggleSwitch
                                checked={data.is_featured}
                                onChange={(value) =>
                                    change("is_featured", value)
                                }
                                label="Feature at the top of the blog"
                            />
                            <ToggleSwitch
                                checked={data.allow_comments}
                                onChange={(value) =>
                                    change("allow_comments", value)
                                }
                                label="Allow comments"
                            />
                        </div>
                    </Panel>

                    <Panel title="Cover photo">
                        <ImageDropzone
                            id="image"
                            value={data.image}
                            currentUrl={data.remove_image ? null : post?.image}
                            onChange={(file) => {
                                change("image", file);
                                setData("remove_image", false);
                            }}
                            onRemoveCurrent={() =>
                                setData("remove_image", true)
                            }
                            error={errors.image}
                        />
                        <p className="mt-2 text-xs text-gray-400">
                            JPG, PNG or WebP, up to 4 MB. A wide photo works
                            best.
                        </p>
                    </Panel>

                    <Panel title="Organise">
                        <div className="space-y-5">
                            <FormField
                                label="Category"
                                error={errors.blog_category_id}
                            >
                                <SelectMenu
                                    value={data.blog_category_id}
                                    onChange={(value) =>
                                        change("blog_category_id", value)
                                    }
                                    options={[
                                        { value: null, label: "No category" },
                                        ...categories,
                                    ]}
                                    placeholder="Choose a category"
                                    aria-label="Category"
                                    buttonClassName={cn(
                                        fieldBase,
                                        fieldState(errors.blog_category_id),
                                        "flex",
                                    )}
                                />
                            </FormField>
                            {categories.length === 0 && (
                                <p className="-mt-3 text-xs text-gray-500">
                                    No categories yet.{" "}
                                    <Link
                                        href="/admin/blog-categories"
                                        className="font-semibold text-brand-700 hover:underline"
                                    >
                                        Add one
                                    </Link>
                                </p>
                            )}

                            <FormField
                                label="Tags"
                                htmlFor="tags"
                                error={
                                    errors.tags ||
                                    Object.entries(errors).find(([key]) =>
                                        key.startsWith("tags."),
                                    )?.[1]
                                }
                                hint={`Press Enter after each tag. Up to ${maxTags}.`}
                            >
                                <TagInput
                                    id="tags"
                                    tags={data.tags}
                                    onChange={(tags) => change("tags", tags)}
                                    max={maxTags}
                                    error={errors.tags}
                                />
                            </FormField>
                        </div>
                    </Panel>
                </div>

                <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200/80 bg-white/90 backdrop-blur-md lg:left-[264px]">
                    <div className="mx-auto flex max-w-[1440px] items-center justify-end gap-3 px-4 py-3 sm:px-6 lg:px-8">
                        <p className="mr-auto hidden text-sm text-gray-500 sm:block">
                            {errorCount > 0
                                ? "Please fix the highlighted fields."
                                : isDirty
                                  ? "You have unsaved changes."
                                  : editing
                                    ? "All changes saved."
                                    : "Write your article and save."}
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
                            icon={
                                data.status === "draft"
                                    ? Save
                                    : data.status === "scheduled"
                                      ? CalendarClock
                                      : Send
                            }
                            disabled={processing || (editing && !isDirty)}
                            className="w-auto px-5 py-2.5"
                        >
                            {editing &&
                            data.status === post.status &&
                            data.status !== "draft"
                                ? "Save changes"
                                : saveLabels[data.status]}
                        </SubmitButton>
                    </div>
                </div>
            </form>
        </>
    );
}

BlogPostForm.layout = (page) => <AdminLayout>{page}</AdminLayout>;
