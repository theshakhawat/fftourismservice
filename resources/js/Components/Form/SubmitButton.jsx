import { Loader2 } from 'lucide-react';
import { cn } from '@/Utils/format';

export default function SubmitButton({ processing = false, processingLabel, icon: Icon, className, children, ...props }) {
    return (
        <button
            type="submit"
            disabled={processing}
            className={cn(
                'inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-wait disabled:opacity-70',
                className,
            )}
            {...props}
        >
            {processing ? <Loader2 className="size-4 animate-spin" /> : Icon && <Icon className="size-4" />}
            {processing && processingLabel ? processingLabel : children}
        </button>
    );
}
