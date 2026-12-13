import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { cn } from '@/Utils/format';

const DISMISS_AFTER_MS = 4500;

/**
 * Shows one-time `Inertia::flash('success' | 'error', ...)` messages as a toast.
 */
export default function FlashToast() {
    const [toast, setToast] = useState(null);

    useEffect(
        () =>
            router.on('flash', (event) => {
                const { success, error } = event.detail.flash ?? {};

                if (success || error) {
                    setToast({ id: Date.now(), tone: error ? 'error' : 'success', message: error ?? success });
                }
            }),
        [],
    );

    useEffect(() => {
        if (!toast) {
            return undefined;
        }

        const timer = setTimeout(() => setToast(null), DISMISS_AFTER_MS);

        return () => clearTimeout(timer);
    }, [toast]);

    if (!toast) {
        return null;
    }

    const Icon = toast.tone === 'error' ? AlertCircle : CheckCircle2;

    return (
        <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex justify-center sm:inset-x-auto sm:right-6 sm:bottom-6">
            <div
                key={toast.id}
                role={toast.tone === 'error' ? 'alert' : 'status'}
                className="pointer-events-auto flex w-full max-w-sm animate-fade-in items-start gap-3 rounded-xl bg-ink px-4 py-3.5 text-sm text-white shadow-float"
            >
                <Icon
                    className={cn('mt-0.5 size-5 shrink-0', toast.tone === 'error' ? 'text-red-400' : 'text-brand-400')}
                />
                <p className="flex-1 leading-relaxed">{toast.message}</p>
                <button
                    type="button"
                    onClick={() => setToast(null)}
                    className="-mr-1 grid size-6 place-items-center rounded-md text-white/60 hover:bg-white/10 hover:text-white"
                    aria-label="Dismiss"
                >
                    <X className="size-4" />
                </button>
            </div>
        </div>
    );
}
