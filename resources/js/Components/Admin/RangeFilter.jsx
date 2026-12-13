import { router } from '@inertiajs/react';
import { CalendarRange } from 'lucide-react';
import { cn } from '@/Utils/format';

/** Segmented control that reloads the period-based dashboard props. */
export default function RangeFilter({ value, options }) {
    function select(range) {
        if (range === value) {
            return;
        }

        router.get(
            '/admin',
            { range },
            {
                only: ['stats', 'activity', 'messagesBySubject', 'filters'],
                preserveScroll: true,
                preserveState: true,
                replace: true,
            },
        );
    }

    return (
        <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 text-xs font-medium text-gray-500 sm:inline-flex">
                <CalendarRange className="size-4" /> Period
            </span>
            <div
                role="radiogroup"
                aria-label="Period"
                className="inline-flex rounded-lg border border-gray-200 bg-white p-0.5 shadow-xs"
            >
                {options.map((range) => (
                    <button
                        key={range}
                        type="button"
                        role="radio"
                        aria-checked={range === value}
                        onClick={() => select(range)}
                        className={cn(
                            'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                            range === value ? 'bg-ink text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50 hover:text-ink',
                        )}
                    >
                        Last {range} days
                    </button>
                ))}
            </div>
        </div>
    );
}
