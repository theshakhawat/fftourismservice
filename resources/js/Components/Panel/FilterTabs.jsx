import { Link } from '@inertiajs/react';
import { cn } from '@/Utils/format';

/** Row of link tabs with counts, e.g. All (12) · Unread (3). */
export default function FilterTabs({ tabs, active, label }) {
    return (
        <nav className="scrollbar-none -mb-px flex gap-1 overflow-x-auto" aria-label={label}>
            {tabs.map((tab) => {
                const isActive = tab.value === active;

                return (
                    <Link
                        key={tab.value}
                        href={tab.href}
                        preserveScroll
                        preserveState
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                            'inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-semibold transition-colors',
                            isActive ? 'border-brand-600 text-ink' : 'border-transparent text-gray-500 hover:text-ink',
                        )}
                    >
                        {tab.label}
                        <span
                            className={cn(
                                'rounded-full px-1.5 py-px text-[11px] tabular-nums',
                                isActive ? 'bg-ink text-white' : 'bg-gray-100 text-gray-500',
                            )}
                        >
                            {tab.count}
                        </span>
                    </Link>
                );
            })}
        </nav>
    );
}
