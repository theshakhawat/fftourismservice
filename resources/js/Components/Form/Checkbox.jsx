import { cn } from '@/Utils/format';

export default function Checkbox({ label, error, className, ...props }) {
    return (
        <label className={cn('inline-flex cursor-pointer items-start gap-2.5 text-sm text-gray-600 select-none', className)}>
            <input
                type="checkbox"
                aria-invalid={error ? true : undefined}
                className={cn(
                    'mt-0.5 size-4 shrink-0 cursor-pointer rounded border-gray-300 accent-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
                    error && 'outline outline-red-400',
                )}
                {...props}
            />
            <span>{label}</span>
        </label>
    );
}
