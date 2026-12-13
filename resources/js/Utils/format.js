import { clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

const numberFormatter = new Intl.NumberFormat('en-US');

/**
 * Format an amount in Bangladeshi Taka, e.g. "৳ 8,500".
 */
export function formatPrice(amount) {
    return `৳ ${numberFormatter.format(amount ?? 0)}`;
}

const twMerge = extendTailwindMerge({
    extend: {
        theme: {
            shadow: ['card', 'float'],
        },
    },
});

/**
 * Join conditional class names; later Tailwind classes override earlier conflicting ones.
 */
export function cn(...classes) {
    return twMerge(clsx(classes));
}

/**
 * Today's date as YYYY-MM-DD in the visitor's timezone.
 */
export function todayIso() {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());

    return now.toISOString().slice(0, 10);
}
