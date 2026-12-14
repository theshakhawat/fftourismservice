import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { cn } from '@/Utils/format';

/** Percentage change, or null when there is nothing to compare against. */
function percentChange(current, previous) {
    if (previous === 0) {
        return null;
    }

    return Math.round(((current - previous) / previous) * 100);
}

function TrendBadge({ current, previous }) {
    const change = percentChange(current, previous);
    const direction = current > previous ? 'up' : current < previous ? 'down' : 'flat';
    const Icon = { up: ArrowUpRight, down: ArrowDownRight, flat: Minus }[direction];
    const text = change === null ? (current > 0 ? 'New' : '0%') : `${change > 0 ? '+' : ''}${change}%`;

    return (
        <span
            className={cn(
                'inline-flex shrink-0 items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums',
                direction === 'up' && 'bg-brand-50 text-brand-700',
                direction === 'down' && 'bg-red-50 text-red-600',
                direction === 'flat' && 'bg-gray-100 text-gray-600',
            )}
        >
            <Icon className="size-3" aria-hidden="true" />
            <span className="sr-only">{direction === 'flat' ? 'No change' : direction === 'up' ? 'Up' : 'Down'}</span>
            {text}
        </span>
    );
}

/**
 * Headline number with an optional comparison against the previous period.
 */
export default function KpiCard({ label, value, icon: Icon, trend, footnote }) {
    return (
        <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
                <p className="text-[13px] font-medium text-gray-500">{label}</p>
                <span className="grid size-9 place-items-center rounded-lg bg-gray-50 text-gray-500 ring-1 ring-gray-200/70">
                    <Icon className="size-[18px]" />
                </span>
            </div>
            <p className="mt-1 font-display text-[32px] leading-none font-bold tracking-tight text-ink tabular-nums">
                {value.toLocaleString()}
            </p>
            <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-3.5 text-xs text-gray-500">
                {trend && <TrendBadge current={trend.current} previous={trend.previous} />}
                <span className="truncate">{footnote}</span>
            </div>
        </div>
    );
}
