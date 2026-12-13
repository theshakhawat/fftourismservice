import { Link, usePage } from '@inertiajs/react';
import { cn } from '@/Utils/format';

export default function Logo({ variant = 'dark', className }) {
    const { site } = usePage().props;
    const light = variant === 'light';

    return (
        <Link href="/" className={cn('inline-flex items-center gap-2.5', className)} aria-label={site.name}>
            <img src={`/${site.logo}`} alt="" width="44" height="44" className="size-10 shrink-0 sm:size-11" />
            <span className="leading-none">
                <span
                    className={cn(
                        'block font-display text-[17px] font-bold tracking-tight whitespace-nowrap sm:text-lg',
                        light ? 'text-white' : 'text-ink',
                    )}
                >
                    {site.name}
                </span>
                <span className={cn('mt-1 block text-[10px] font-medium', light ? 'text-gray-300' : 'text-gray-500')}>
                    {site.tagline}
                </span>
            </span>
        </Link>
    );
}
