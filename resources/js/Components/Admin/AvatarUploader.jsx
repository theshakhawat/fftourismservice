import { useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import { Camera, Loader2, Trash2 } from 'lucide-react';
import Avatar from '@/Components/Panel/Avatar';

const MAX_BYTES = 2 * 1024 * 1024;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Large profile photo with "change" and "remove" actions. Uploads as soon as a file is picked.
 */
export default function AvatarUploader({ name, src }) {
    const inputRef = useRef(null);
    const [processing, setProcessing] = useState(null);
    const [error, setError] = useState(null);

    const visitOptions = {
        preserveScroll: true,
        onStart: () => setError(null),
        onError: (errors) => setError(errors.avatar ?? 'The photo could not be saved. Please try again.'),
        onFinish: () => setProcessing(null),
    };

    function upload(file) {
        if (!file) {
            return;
        }

        if (!ACCEPTED.includes(file.type)) {
            setError('Please choose a JPG, PNG or WebP image.');
            return;
        }

        if (file.size > MAX_BYTES) {
            setError('The photo must be 2 MB or smaller.');
            return;
        }

        setProcessing('upload');
        router.post('/admin/profile/avatar', { avatar: file }, { ...visitOptions, forceFormData: true });
    }

    function remove() {
        setProcessing('remove');
        router.delete('/admin/profile/avatar', visitOptions);
    }

    return (
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-end">
            <div className="relative -mt-12 shrink-0">
                <Avatar name={name} src={src} className="size-24 text-2xl ring-4 ring-white" />
                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    disabled={processing !== null}
                    className="absolute right-0 bottom-0 grid size-8 place-items-center rounded-full bg-ink text-white shadow-md ring-2 ring-white transition-colors hover:bg-brand-700 disabled:opacity-70"
                    aria-label={src ? 'Change profile photo' : 'Upload profile photo'}
                    title={src ? 'Change photo' : 'Upload photo'}
                >
                    {processing === 'upload' ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
                </button>
                {processing === 'upload' && (
                    <span className="absolute inset-0 grid place-items-center rounded-full bg-white/60" aria-hidden="true" />
                )}
                <input
                    ref={inputRef}
                    type="file"
                    accept={ACCEPTED.join(',')}
                    className="sr-only"
                    tabIndex={-1}
                    onChange={(event) => {
                        upload(event.target.files?.[0]);
                        event.target.value = '';
                    }}
                />
            </div>

            <div className="flex flex-wrap items-center gap-2 pb-1">
                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    disabled={processing !== null}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50 disabled:opacity-60"
                >
                    {src ? 'Change photo' : 'Upload photo'}
                </button>
                {src && (
                    <button
                        type="button"
                        onClick={remove}
                        disabled={processing !== null}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60"
                    >
                        {processing === 'remove' ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                        Remove
                    </button>
                )}
                <span className="text-xs text-gray-400">JPG, PNG or WebP, up to 2 MB.</span>
            </div>

            {error && (
                <p role="alert" className="w-full text-xs font-medium text-red-500 sm:order-last">
                    {error}
                </p>
            )}
        </div>
    );
}
