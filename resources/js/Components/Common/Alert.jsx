import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/Utils/format';

const tones = {
    success: { classes: 'border-brand-200 bg-brand-50 text-brand-800', icon: CheckCircle2, iconClass: 'text-brand-600' },
    error: { classes: 'border-red-200 bg-red-50 text-red-700', icon: AlertCircle, iconClass: 'text-red-500' },
};

export default function Alert({ tone = 'success', className, children }) {
    const { classes, icon: Icon, iconClass } = tones[tone];

    return (
        <div
            role={tone === 'error' ? 'alert' : 'status'}
            className={cn('flex animate-fade-in items-start gap-3 rounded-xl border p-4 text-sm', classes, className)}
        >
            <Icon className={cn('mt-0.5 size-5 shrink-0', iconClass)} />
            <div>{children}</div>
        </div>
    );
}
