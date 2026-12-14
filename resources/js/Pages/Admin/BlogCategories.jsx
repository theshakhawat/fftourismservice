import { useEffect, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { ExternalLink, FolderOpen, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import FormField from '@/Components/Form/FormField';
import SubmitButton from '@/Components/Form/SubmitButton';
import TextInput from '@/Components/Form/TextInput';
import ConfirmModal from '@/Components/Panel/ConfirmModal';
import Modal from '@/Components/Panel/Modal';
import PageTitle from '@/Components/Panel/PageTitle';
import AdminLayout from '@/Layouts/AdminLayout';

/** Add / edit dialog for a category name. */
function CategoryFormModal({ open, category, onClose }) {
    const editing = Boolean(category);
    const form = useForm({ name: '' });
    const { data, setData, processing, errors, reset, clearErrors } = form;

    useEffect(() => {
        if (open) {
            clearErrors();
            setData({ name: category?.name ?? '' });
        }
        // Re-initialise only when the dialog opens for a (different) category.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, category?.id]);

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
            form.put(`/admin/blog-categories/${category.id}`, options);
        } else {
            form.post('/admin/blog-categories', options);
        }
    }

    return (
        <Modal
            open={open}
            onClose={close}
            title={editing ? 'Edit category' : 'Add category'}
            description="Readers can filter the blog by category."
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
                        form="blog-category-form"
                        processing={processing}
                        processingLabel={editing ? 'Saving...' : 'Adding...'}
                        icon={Save}
                        className="w-auto px-5 py-2.5"
                    >
                        {editing ? 'Save changes' : 'Add category'}
                    </SubmitButton>
                </>
            }
        >
            <form id="blog-category-form" onSubmit={submit} noValidate>
                <FormField label="Name" htmlFor="blog-category-name" required error={errors.name}>
                    <TextInput
                        id="blog-category-name"
                        icon={FolderOpen}
                        value={data.name}
                        onChange={(e) => {
                            setData('name', e.target.value);
                            clearErrors('name');
                        }}
                        placeholder="e.g. Travel Tips"
                        maxLength={60}
                        autoFocus
                        error={errors.name}
                    />
                </FormField>
            </form>
        </Modal>
    );
}

export default function BlogCategories({ categories }) {
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [deleteProcessing, setDeleteProcessing] = useState(false);

    function openAdd() {
        setEditing(null);
        setFormOpen(true);
    }

    function openEdit(category) {
        setEditing(category);
        setFormOpen(true);
    }

    function confirmDelete() {
        router.delete(`/admin/blog-categories/${deleting.id}`, {
            preserveScroll: true,
            onStart: () => setDeleteProcessing(true),
            onFinish: () => {
                setDeleteProcessing(false);
                setDeleting(null);
            },
        });
    }

    const iconButton = 'grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-ink';

    const addButton = (
        <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
            <Plus className="size-4" /> Add category
        </button>
    );

    return (
        <>
            <Head title="Blog Categories" />

            <PageTitle title="Blog Categories" description="Group your articles so readers can find what they like." actions={addButton} />

            {categories.length === 0 ? (
                <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                    <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                        <FolderOpen className="size-7" />
                    </span>
                    <h3 className="mt-4 font-semibold text-ink">No categories yet</h3>
                    <p className="mt-1 mb-5 max-w-sm text-sm text-gray-500">Add a category like "Travel Tips" to organise your articles.</p>
                    {addButton}
                </div>
            ) : (
                <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs">
                    {categories.map((category) => (
                        <li key={category.id} className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
                            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                                <FolderOpen className="size-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-semibold text-ink">{category.name}</p>
                                <p className="mt-0.5 truncate text-xs text-gray-500">
                                    {category.posts_count} {category.posts_count === 1 ? 'article' : 'articles'}
                                    <span className="mx-1.5 text-gray-300">·</span>
                                    <span className="font-mono text-[11px] text-gray-400">{category.slug}</span>
                                </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                                <a
                                    href={`/blog?category=${category.slug}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={iconButton}
                                    aria-label={`View ${category.name} on the website`}
                                    title="View on website"
                                >
                                    <ExternalLink className="size-4" />
                                </a>
                                <button
                                    type="button"
                                    onClick={() => openEdit(category)}
                                    className={iconButton}
                                    aria-label={`Edit ${category.name}`}
                                    title="Edit"
                                >
                                    <Pencil className="size-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDeleting(category)}
                                    className="grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
                                    aria-label={`Delete ${category.name}`}
                                    title="Delete"
                                >
                                    <Trash2 className="size-4" />
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <CategoryFormModal open={formOpen} category={editing} onClose={() => setFormOpen(false)} />

            <ConfirmModal
                open={Boolean(deleting)}
                onClose={() => setDeleting(null)}
                onConfirm={confirmDelete}
                processing={deleteProcessing}
                title="Delete category?"
                confirmLabel="Delete category"
            >
                {deleting && (
                    <p>
                        <span className="font-semibold text-ink">{deleting.name}</span> will be deleted.
                        {deleting.posts_count > 0 &&
                            ` Its ${deleting.posts_count} ${deleting.posts_count === 1 ? 'article stays' : 'articles stay'} published without a category.`}
                    </p>
                )}
            </ConfirmModal>
        </>
    );
}

BlogCategories.layout = (page) => <AdminLayout>{page}</AdminLayout>;
