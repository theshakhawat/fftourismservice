import { Label, Listbox, ListboxButton, ListboxOption, ListboxOptions } from '@headlessui/react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/Utils/format';

/**
 * Styled, accessible replacement for a native <select>.
 *
 * options: [{ value, label, description?, icon? }]
 */
export default function SelectMenu({
    value,
    onChange,
    options = [],
    label,
    labelClassName,
    placeholder = 'Select an option',
    name,
    className,
    buttonClassName,
    optionsClassName,
    showSelectedIcon = false,
    'aria-label': ariaLabel,
}) {
    const selected = options.find((option) => option.value === value);

    return (
        <Listbox value={value} onChange={onChange} name={name}>
            <div className={cn('min-w-0', className)}>
                {label && <Label className={labelClassName}>{label}</Label>}

                <ListboxButton
                    aria-label={ariaLabel}
                    className={cn(
                        'group flex w-full items-center justify-between gap-2 text-left focus:outline-none',
                        buttonClassName,
                    )}
                >
                    <span className={cn('flex min-w-0 items-center gap-2.5', !selected && 'text-gray-400')}>
                        {showSelectedIcon && selected?.icon && <selected.icon className="size-4 shrink-0 text-gray-500" aria-hidden="true" />}
                        <span className="truncate">{selected?.label ?? placeholder}</span>
                    </span>
                    <ChevronDown
                        className="size-3.5 shrink-0 text-gray-400 transition-transform duration-200 group-data-open:rotate-180 group-data-open:text-brand-600"
                        aria-hidden="true"
                    />
                </ListboxButton>

                <ListboxOptions
                    anchor="bottom start"
                    transition
                    className={cn(
                        'z-[60] max-h-72 w-60 overflow-y-auto rounded-xl bg-white p-1.5 shadow-float ring-1 ring-black/5 [--anchor-gap:14px] focus:outline-none',
                        'origin-top transition duration-150 ease-out data-closed:-translate-y-1 data-closed:scale-95 data-closed:opacity-0',
                        optionsClassName,
                    )}
                >
                    {options.map((option) => {
                        const Icon = option.icon;

                        return (
                            <ListboxOption
                                key={String(option.value)}
                                value={option.value}
                                className="group flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-700 select-none data-focus:bg-brand-50 data-focus:text-brand-800 data-selected:font-semibold data-selected:text-brand-700"
                            >
                                {Icon && (
                                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-gray-50 text-gray-500 transition-colors group-data-focus:bg-white group-data-focus:text-brand-600 group-data-selected:bg-brand-100 group-data-selected:text-brand-700">
                                        <Icon className="size-4" />
                                    </span>
                                )}
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate">{option.label}</span>
                                    {option.description && (
                                        <span className="block truncate text-xs font-normal text-gray-400">
                                            {option.description}
                                        </span>
                                    )}
                                </span>
                                <Check className="invisible size-4 shrink-0 text-brand-600 group-data-selected:visible" />
                            </ListboxOption>
                        );
                    })}
                </ListboxOptions>
            </div>
        </Listbox>
    );
}
