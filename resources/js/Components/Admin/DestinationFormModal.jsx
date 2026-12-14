import { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Link2, MapPinned, Save } from 'lucide-react';
import FormField from '@/Components/Form/FormField';
import ImageDropzone from '@/Components/Form/ImageDropzone';
import SubmitButton from '@/Components/Form/SubmitButton';
import TextInput from '@/Components/Form/TextInput';
import Modal from '@/Components/Panel/Modal';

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

/**
 * Add / edit form for a destination: just a name and a photo.
 * Pass `destination` to edit it; leave it null to add a new one.
 */
export default function DestinationFormModal({ open, destination, onClose }) {
    const editing = Boolean(destination);
    const form = useForm({ name: '', image: null });
    const { data, setData, processing, errors, reset, clearErrors } = form;

    useEffect(() => {
        if (open) {
            clearErrors();
            setData({ name: destination?.name ?? '', image: null });
        }
        // Re-initialise only when the dialog opens for a (different) destination.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, destination?.id]);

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
            form.transform((values) => ({ ...values, _method: 'put' }));
            form.post(`/admin/destinations/${destination.id}`, options);
        } else {
            form.transform((values) => values);
            form.post('/admin/destinations', options);
        }
    }

    const slug = previewSlug(data.name);

    return (
        <Modal
            open={open}
            onClose={close}
            title={editing ? 'Edit destination' : 'Add destination'}
            description={editing ? 'Change the name or replace the photo.' : 'Give it a name and a cover photo.'}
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
                        form="destination-form"
                        processing={processing}
                        processingLabel={editing ? 'Saving...' : 'Adding...'}
                        icon={Save}
                        className="w-auto px-5 py-2.5"
                    >
                        {editing ? 'Save changes' : 'Add destination'}
                    </SubmitButton>
                </>
            }
        >
            <form id="destination-form" onSubmit={submit} className="space-y-5" noValidate>
                <FormField
                    label="Destination name"
                    htmlFor="destination-name"
                    required
                    error={errors.name}
                >
                    <TextInput
                        id="destination-name"
                        icon={MapPinned}
                        value={data.name}
                        onChange={(e) => {
                            setData('name', e.target.value);
                            clearErrors('name');
                        }}
                        placeholder="e.g. Cox's Bazar"
                        maxLength={100}
                        autoFocus
                        required
                        error={errors.name}
                    />
                </FormField>

                <p className="-mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                    <Link2 className="size-3.5 shrink-0" />
                    Slug (generated automatically):
                    <code className="truncate rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[11px] text-gray-700">
                        {slug || (editing ? destination.slug : '—')}
                    </code>
                </p>

                <div>
                    <p className="mb-1.5 text-sm font-semibold text-ink">
                        Photo{!editing && <span className="ml-0.5 text-red-500">*</span>}
                    </p>
                    <ImageDropzone
                        id="destination-image"
                        value={data.image}
                        currentUrl={destination?.image}
                        onChange={(file) => {
                            setData('image', file);
                            clearErrors('image');
                        }}
                        error={errors.image}
                    />
                    {editing && !data.image && (
                        <p className="mt-1.5 text-xs text-gray-400">Leave it as is to keep the current photo.</p>
                    )}
                </div>
            </form>
        </Modal>
    );
}
