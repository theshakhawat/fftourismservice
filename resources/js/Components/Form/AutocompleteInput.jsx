import { Combobox, ComboboxInput, ComboboxOption, ComboboxOptions, Label } from '@headlessui/react';
import { MapPin } from 'lucide-react';
import { cn } from '@/Utils/format';

/**
 * Free-text input with a styled suggestion list (replacement for <datalist>).
 *
 * suggestions: [{ id, label, description? }]
 */
export default function AutocompleteInput({
    value,
    onChange,
    suggestions = [],
    label,
    labelClassName,
    placeholder,
    name,
    icon: Icon = MapPin,
    className,
    inputClassName,
    optionsClassName,
}) {
    const query = value.trim().toLowerCase();
    const filtered = query
        ? suggestions.filter((item) => item.label.toLowerCase().includes(query))
        : suggestions;

    return (
        <Combobox value={value} onChange={(selected) => onChange(selected ?? '')} immediate>
            <div className={cn('min-w-0', className)}>
                {label && <Label className={labelClassName}>{label}</Label>}

                <ComboboxInput
                    name={name}
                    autoComplete="off"
                    placeholder={placeholder}
                    displayValue={(current) => current ?? ''}
                    onChange={(event) => onChange(event.target.value)}
                    className={cn('w-full focus:outline-none', inputClassName)}
                />

                {filtered.length > 0 && (
                    <ComboboxOptions
                        anchor="bottom start"
                        transition
                        className={cn(
                            'z-[60] max-h-72 w-64 overflow-y-auto rounded-xl bg-white p-1.5 shadow-float ring-1 ring-black/5 [--anchor-gap:14px] empty:invisible focus:outline-none',
                            'origin-top transition duration-150 ease-out data-closed:-translate-y-1 data-closed:scale-95 data-closed:opacity-0',
                            optionsClassName,
                        )}
                    >
                        <p className="px-3 pt-1.5 pb-1 text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                            Popular destinations
                        </p>
                        {filtered.map((item) => (
                            <ComboboxOption
                                key={item.id}
                                value={item.label}
                                className="group flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 select-none data-focus:bg-brand-50"
                            >
                                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-gray-50 text-gray-500 transition-colors group-data-focus:bg-white group-data-focus:text-brand-600">
                                    <Icon className="size-4" />
                                </span>
                                <span className="min-w-0">
                                    <span className="block truncate text-sm font-medium text-gray-800 group-data-focus:text-brand-800">
                                        {item.label}
                                    </span>
                                    {item.description && (
                                        <span className="block truncate text-xs text-gray-400">{item.description}</span>
                                    )}
                                </span>
                            </ComboboxOption>
                        ))}
                    </ComboboxOptions>
                )}
            </div>
        </Combobox>
    );
}
