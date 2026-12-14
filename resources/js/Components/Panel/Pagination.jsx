import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/Utils/format';

const activeTones = {
    ink: 'bg-ink text-white',
    brand: 'bg-brand-600 text-white shadow-sm',
};

/**
 * Pager for a Laravel length-aware paginator passed as an Inertia prop.
 * `tone` colours the current page ("ink" in the panels, "brand" on the website).
 */
export default function Pagination({ paginator, label = 'results', tone = 'ink', preserveScroll = true }) {
    const { from, to, total, links, last_page: lastPage } = paginator;

    if (!total) {
        return null;
    }

    const [previous, ...rest] = links;
    const next = rest.pop();

    const arrow = (link, Icon, text) =>
        link.url ? (
            <Link
                href={link.url}
                preserveScroll={preserveScroll}
                preserveState
                className="grid size-9 place-items-center rounded-lg text-gray-600 ring-1 ring-gray-200 transition-colors hover:bg-gray-50 hover:text-ink"
                aria-label={text}
            >
                <Icon className="size-4" />
            </Link>
        ) : (
            <span className="grid size-9 place-items-center rounded-lg text-gray-300 ring-1 ring-gray-100" aria-hidden="true">
                <Icon className="size-4" />
            </span>
        );

    return (
        <nav className="flex flex-col items-center justify-between gap-3 sm:flex-row" aria-label="Pagination">
            <p className="text-sm text-gray-500">
                Showing <span className="font-semibold text-ink">{from}</span>–<span className="font-semibold text-ink">{to}</span> of{' '}
                <span className="font-semibold text-ink">{total}</span> {label}
            </p>

            {lastPage > 1 && (
                <div className="flex items-center gap-1.5">
                    {arrow(previous, ChevronLeft, 'Previous page')}
                    {rest.map((link, index) =>
                        link.url ? (
                            <Link
                                key={`${link.label}-${index}`}
                                href={link.url}
                                preserveScroll={preserveScroll}
                                preserveState
                                aria-current={link.active ? 'page' : undefined}
                                className={cn(
                                    'grid h-9 min-w-9 place-items-center rounded-lg px-2 text-sm font-semibold tabular-nums transition-colors',
                                    link.active ? activeTones[tone] : 'text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50',
                                )}
                            >
                                {link.label}
                            </Link>
                        ) : (
                            <span key={`gap-${index}`} className="px-1 text-sm text-gray-400">
                                {link.label}
                            </span>
                        ),
                    )}
                    {arrow(next, ChevronRight, 'Next page')}
                </div>
            )}
        </nav>
    );
}
