import { CheckCircle2, CircleDashed } from 'lucide-react';
import { cn } from '@/Utils/format';

/** "Paid" or "Unpaid" pill for a booking or visa application. */
export default function PaymentBadge({ paid, className }) {
    const Icon = paid ? CheckCircle2 : CircleDashed;

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
                paid ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-gray-500 ring-gray-200',
                className,
            )}
        >
            <Icon className="size-3.5" />
            {paid ? 'Paid' : 'Unpaid'}
        </span>
    );
}
