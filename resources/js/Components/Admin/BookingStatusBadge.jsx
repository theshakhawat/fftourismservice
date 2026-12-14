import { cn } from '@/Utils/format';

const tones = {
    pending: 'bg-white text-brand-700 ring-brand-300',
    confirmed: 'bg-brand-600 text-white ring-brand-600',
    cancelled: 'bg-gray-100 text-gray-500 ring-gray-200',
};

/** Coloured pill for a booking's status. */
export default function BookingStatusBadge({ status, label, className }) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
                tones[status] ?? tones.cancelled,
                className,
            )}
        >
            <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
            {label}
        </span>
    );
}
