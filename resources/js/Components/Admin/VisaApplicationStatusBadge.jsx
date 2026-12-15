import { cn } from '@/Utils/format';

const tones = {
    pending: 'bg-white text-brand-700 ring-brand-300',
    processing: 'bg-brand-50 text-brand-800 ring-brand-200',
    approved: 'bg-brand-600 text-white ring-brand-600',
    rejected: 'bg-gray-100 text-gray-500 ring-gray-200',
};

/** Coloured pill for a visa application's status. */
export default function VisaApplicationStatusBadge({ status, label, className }) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
                tones[status] ?? tones.rejected,
                className,
            )}
        >
            <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
            {label}
        </span>
    );
}
