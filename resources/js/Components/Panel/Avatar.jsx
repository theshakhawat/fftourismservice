import { cn } from '@/Utils/format';

function initials(name = '') {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('');
}

export default function Avatar({ name, className }) {
    return (
        <span
            className={cn(
                'grid size-9 shrink-0 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white',
                className,
            )}
            aria-hidden="true"
        >
            {initials(name)}
        </span>
    );
}
