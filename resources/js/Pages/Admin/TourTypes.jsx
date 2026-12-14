import { useEffect, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Link2, Pencil, Plus, Save, Tags, Trash2 } from 'lucide-react';
import FormField from '@/Components/Form/FormField';
import SubmitButton from '@/Components/Form/SubmitButton';
import TextInput from '@/Components/Form/TextInput';
import ConfirmModal from '@/Components/Panel/ConfirmModal';
import Modal from '@/Components/Panel/Modal';
import PageTitle from '@/Components/Panel/PageTitle';
import { tourTypeIcon, tourTypeIcons } from '@/Data/tourTypes';
import AdminLayout from '@/Layouts/AdminLayout';
import { cn } from '@/Utils/format';

/** Mirrors Str::slug closely enough for a preview; the server makes the final, unique slug. */
function previewSlug(name) {
    return name
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/['’]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

/** Add / edit dialog: a name and an icon picked from a grid. */
function TourTypeFormModal({ open, tourType, icons, onClose }) {
    const editing = Boolean(tourType);
    const form = useForm({ name: '', icon: 'compass' });
    const { data, setData, processing, errors, reset, clearErrors } = form;

    useEffect(() => {
        if (open) {
            clearErrors();
            setData({ name: tourType?.name ?? '', icon: tourType?.icon ?? 'compass' });
        }
        // Re-initialise only when the dialog opens for a (different) tour type.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, tourType?.id]);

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
            form.put(`/admin/tour-types/${tourType.id}`, options);
        } else {
            form.post('/admin/tour-types', options);
        }
    }

    const slug = previewSlug(data.name);

    return (
        <Modal
            open={open}
            onClose={close}
            title={editing ? 'Edit tour type' : 'Add tour type'}
            description="Shown in the website's search and as filters on the packages page."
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
                        form="tour-type-form"
                        processing={processing}
                        processingLabel={editing ? 'Saving...' : 'Adding...'}
                        icon={Save}
                        className="w-auto px-5 py-2.5"
                    >
                        {editing ? 'Save changes' : 'Add tour type'}
                    </SubmitButton>
                </>
            }
        >
            <form id="tour-type-form" onSubmit={submit} className="space-y-5" noValidate>
                <FormField label="Name" htmlFor="tour-type-name" required error={errors.name}>
                    <TextInput
                        id="tour-type-name"
                        icon={tourTypeIcon(data.icon)}
                        value={data.name}
                        onChange={(e) => {
                            setData('name', e.target.value);
                            clearErrors('name');
                        }}
                        placeholder="e.g. Honeymoon Tour"
                        maxLength={60}
                        autoFocus
                        error={errors.name}
                    />
                </FormField>

                <p className="-mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                    <Link2 className="size-3.5 shrink-0" />
                    Used in search links:
                    <code className="truncate rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[11px] text-gray-700">
                        ?tour_type={editing && data.name === tourType.name ? tourType.slug : slug || '—'}
                    </code>
                </p>

                <fieldset>
                    <legend className="mb-1.5 text-sm font-semibold text-ink">
                        Icon<span className="ml-0.5 text-red-500">*</span>
                    </legend>
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                        {icons
                            .filter((key) => tourTypeIcons[key])
                            .map((key) => {
                                const { icon: Icon, label } = tourTypeIcons[key];
                                const selected = data.icon === key;

                                return (
                                    <button
                                        key={key}
                                        type="button"
                                        onClick={() => setData('icon', key)}
                                        aria-pressed={selected}
                                        aria-label={label}
                                        title={label}
                                        className={cn(
                                            'grid aspect-square place-items-center rounded-xl border transition-colors',
                                            selected
                                                ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                                                : 'border-gray-200 text-gray-600 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700',
                                        )}
                                    >
                                        <Icon className="size-5" />
                                    </button>
                                );
                            })}
                    </div>
                    {errors.icon && <p className="mt-1.5 text-xs font-medium text-red-500">{errors.icon}</p>}
                </fieldset>
            </form>
        </Modal>
    );
}

export default function TourTypes({ tourTypes, icons }) {
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [deleteProcessing, setDeleteProcessing] = useState(false);

    function openAdd() {
        setEditing(null);
        setFormOpen(true);
    }

    function openEdit(tourType) {
        setEditing(tourType);
        setFormOpen(true);
    }

    function move(tourType, direction) {
        router.patch(`/admin/tour-types/${tourType.id}/move`, { direction }, { preserveScroll: true });
    }

    function confirmDelete() {
        router.delete(`/admin/tour-types/${deleting.id}`, {
            preserveScroll: true,
            onStart: () => setDeleteProcessing(true),
            onFinish: () => {
                setDeleteProcessing(false);
                setDeleting(null);
            },
        });
    }

    const iconButton =
        'grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent';

    return (
        <>
            <Head title="Tour Types" />

            <PageTitle
                title="Tour Types"
                description="The kinds of tour a package can be, like Beach or Hill. Use the arrows to set the order the website shows them in."
                actions={
                    <button
                        type="button"
                        onClick={openAdd}
                        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                    >
                        <Plus className="size-4" /> Add tour type
                    </button>
                }
            />

            {tourTypes.length === 0 ? (
                <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                    <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                        <Tags className="size-7" />
                    </span>
                    <h3 className="mt-4 font-semibold text-ink">No tour types yet</h3>
                    <p className="mt-1 max-w-sm text-sm text-gray-500">Add a type like "Beach Tour" before adding packages.</p>
                    <button
                        type="button"
                        onClick={openAdd}
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
                    >
                        <Plus className="size-4" /> Add tour type
                    </button>
                </div>
            ) : (
                <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs">
                    {tourTypes.map((tourType, index) => {
                        const Icon = tourTypeIcon(tourType.icon);

                        return (
                            <li key={tourType.id} className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
                                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                                    <Icon className="size-5" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold text-ink">{tourType.name}</p>
                                    <p className="mt-0.5 truncate text-xs text-gray-500">
                                        {tourType.packages_count} {tourType.packages_count === 1 ? 'package' : 'packages'}
                                        <span className="mx-1.5 text-gray-300">·</span>
                                        <span className="font-mono text-[11px] text-gray-400">{tourType.slug}</span>
                                    </p>
                                </div>
                                <div className="flex shrink-0 items-center gap-1">
                                    <button
                                        type="button"
                                        onClick={() => move(tourType, 'up')}
                                        disabled={index === 0}
                                        className={iconButton}
                                        aria-label={`Move ${tourType.name} up`}
                                        title="Move up"
                                    >
                                        <ArrowUp className="size-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => move(tourType, 'down')}
                                        disabled={index === tourTypes.length - 1}
                                        className={iconButton}
                                        aria-label={`Move ${tourType.name} down`}
                                        title="Move down"
                                    >
                                        <ArrowDown className="size-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => openEdit(tourType)}
                                        className={iconButton}
                                        aria-label={`Edit ${tourType.name}`}
                                        title="Edit"
                                    >
                                        <Pencil className="size-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDeleting(tourType)}
                                        className="grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
                                        aria-label={`Delete ${tourType.name}`}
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

            <TourTypeFormModal open={formOpen} tourType={editing} icons={icons} onClose={() => setFormOpen(false)} />

            <ConfirmModal
                open={Boolean(deleting)}
                onClose={() => setDeleting(null)}
                onConfirm={confirmDelete}
                processing={deleteProcessing}
                title="Delete tour type?"
                confirmLabel="Delete tour type"
            >
                {deleting &&
                    (deleting.packages_count > 0 ? (
                        <p className="rounded-lg bg-red-50 px-3 py-2 text-red-700">
                            {deleting.packages_count} {deleting.packages_count === 1 ? 'package uses' : 'packages use'}{' '}
                            <span className="font-semibold">{deleting.name}</span>. Change their tour type first, then delete it.
                        </p>
                    ) : (
                        <p>
                            <span className="font-semibold text-ink">{deleting.name}</span> will be removed from the website's search
                            and filters.
                        </p>
                    ))}
            </ConfirmModal>
        </>
    );
}

TourTypes.layout = (page) => <AdminLayout>{page}</AdminLayout>;
