import { useEffect, useRef, useState } from 'react';
import { ImagePlus, RefreshCw, X } from 'lucide-react';
import { cn } from '@/Utils/format';

const MAX_BYTES = 4 * 1024 * 1024;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Image picker with drag & drop and a live preview.
 * `value` is the chosen File (or null); `currentUrl` is the image already saved, shown until replaced.
 * Pass `onRemoveCurrent` to also offer removing the saved image.
 */
export default function ImageDropzone({ id, value, currentUrl, onChange, onRemoveCurrent, error, className }) {
    const inputRef = useRef(null);
    const [dragging, setDragging] = useState(false);
    const [localError, setLocalError] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    useEffect(() => {
        if (!value) {
            setPreviewUrl(null);
            return undefined;
        }

        const url = URL.createObjectURL(value);
        setPreviewUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [value]);

    function pick(file) {
        if (!file) {
            return;
        }

        if (!ACCEPTED.includes(file.type)) {
            setLocalError('Please choose a JPG, PNG or WebP image.');
            return;
        }

        if (file.size > MAX_BYTES) {
            setLocalError('The photo must be 4 MB or smaller.');
            return;
        }

        setLocalError(null);
        onChange(file);
    }

    function onDrop(event) {
        event.preventDefault();
        setDragging(false);
        pick(event.dataTransfer.files?.[0]);
    }

    const shown = previewUrl ?? currentUrl;
    const message = localError ?? error;

    return (
        <div className={className}>
            <input
                ref={inputRef}
                id={id}
                type="file"
                accept={ACCEPTED.join(',')}
                className="sr-only"
                onChange={(event) => {
                    pick(event.target.files?.[0]);
                    event.target.value = '';
                }}
            />

            {shown ? (
                <div className="group relative aspect-[16/10] overflow-hidden rounded-xl bg-gray-100 ring-1 ring-gray-200">
                    <img src={shown} alt="Selected destination" className="size-full object-cover" />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/70 to-transparent p-3 pt-8">
                        <span className="truncate text-xs font-medium text-white/90">
                            {value ? value.name : 'Current photo'}
                        </span>
                        <div className="flex shrink-0 gap-1.5">
                            <button
                                type="button"
                                onClick={() => inputRef.current?.click()}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-ink shadow-sm hover:bg-white"
                            >
                                <RefreshCw className="size-3.5" /> Replace
                            </button>
                            {(value || onRemoveCurrent) && (
                                <button
                                    type="button"
                                    onClick={() => (value ? onChange(null) : onRemoveCurrent())}
                                    className="grid size-7 place-items-center rounded-lg bg-white/95 text-ink shadow-sm hover:bg-white"
                                    aria-label={value ? 'Remove selected photo' : 'Remove current photo'}
                                    title={value ? 'Remove selected photo' : 'Remove current photo'}
                                >
                                    <X className="size-3.5" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                <label
                    htmlFor={id}
                    onDragOver={(event) => {
                        event.preventDefault();
                        setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={onDrop}
                    className={cn(
                        'flex aspect-[16/10] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 text-center transition-colors',
                        dragging
                            ? 'border-brand-500 bg-brand-50/60'
                            : message
                              ? 'border-red-300 bg-red-50/40 hover:border-red-400'
                              : 'border-gray-200 bg-gray-50/70 hover:border-brand-400 hover:bg-brand-50/30',
                    )}
                >
                    <span className="grid size-11 place-items-center rounded-full bg-white text-brand-600 shadow-sm ring-1 ring-gray-200">
                        <ImagePlus className="size-5" />
                    </span>
                    <span className="text-sm font-semibold text-ink">
                        Drop a photo here or <span className="text-brand-600">browse</span>
                    </span>
                    <span className="text-xs text-gray-500">JPG, PNG or WebP, up to 4 MB. Landscape photos look best.</span>
                </label>
            )}

            {message && <p className="mt-1.5 text-xs font-medium text-red-500">{message}</p>}
        </div>
    );
}
