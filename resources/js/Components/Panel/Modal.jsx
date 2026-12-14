import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { X } from 'lucide-react';
import { cn } from '@/Utils/format';

/**
 * Centered dialog with a title bar, scrollable body and optional footer.
 */
export default function Modal({ open, onClose, title, description, footer, size = 'md', children }) {
    return (
        <Dialog open={open} onClose={onClose} className="relative z-[70]">
            <DialogBackdrop
                transition
                className="fixed inset-0 bg-gray-950/50 backdrop-blur-[2px] transition-opacity duration-200 data-closed:opacity-0"
            />

            <div className="fixed inset-0 flex items-end justify-center overflow-y-auto p-0 sm:items-center sm:p-6">
                <DialogPanel
                    transition
                    className={cn(
                        'flex max-h-[92vh] w-full flex-col rounded-t-2xl bg-white shadow-float transition duration-200 ease-out data-closed:translate-y-4 data-closed:opacity-0 sm:rounded-2xl sm:data-closed:translate-y-0 sm:data-closed:scale-95',
                        size === 'sm' ? 'sm:max-w-md' : 'sm:max-w-lg',
                    )}
                >
                    <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
                        <div>
                            <DialogTitle className="text-base font-semibold text-ink">{title}</DialogTitle>
                            {description && <p className="mt-0.5 text-sm text-gray-500">{description}</p>}
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="-mr-1.5 grid size-8 shrink-0 place-items-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-ink"
                            aria-label="Close"
                        >
                            <X className="size-4" />
                        </button>
                    </div>

                    <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>

                    {footer && (
                        <div className="flex flex-col-reverse gap-2.5 rounded-b-2xl border-t border-gray-100 bg-gray-50/60 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                            {footer}
                        </div>
                    )}
                </DialogPanel>
            </div>
        </Dialog>
    );
}
