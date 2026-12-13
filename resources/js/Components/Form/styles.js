/** Shared look for text inputs, textareas and select buttons. */
export const fieldBase =
    'block w-full rounded-xl border bg-gray-50/70 px-4 py-3 text-sm text-ink transition placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-4';

export const fieldState = (hasError) =>
    hasError
        ? 'border-red-300 focus:border-red-400 focus:ring-red-500/10'
        : 'border-gray-200 hover:border-gray-300 focus:border-brand-500 focus:ring-brand-500/10';

export const labelBase = 'mb-1.5 block text-sm font-semibold text-ink';
