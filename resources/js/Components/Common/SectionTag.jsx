import { cn } from '@/Utils/format';

export default function SectionTag({ children, className }) {
    return (
        <span
            className={cn(
                'inline-flex items-center rounded-md bg-brand-100 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-brand-700',
                className,
            )}
        >
            {children}
        </span>
    );
}
