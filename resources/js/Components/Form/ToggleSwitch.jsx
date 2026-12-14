import { Field, Label, Switch } from '@headlessui/react';
import { cn } from '@/Utils/format';

/**
 * On/off switch with an optional visible label.
 */
export default function ToggleSwitch({ checked, onChange, label, srLabel, className }) {
    return (
        <Field className={cn('inline-flex items-center gap-2.5', className)}>
            <Switch
                checked={checked}
                onChange={onChange}
                aria-label={label ? undefined : srLabel}
                className="group relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full bg-gray-200 p-0.5 transition-colors duration-200 ease-in-out focus:outline-none data-checked:bg-brand-600 data-focus:ring-4 data-focus:ring-brand-500/20"
            >
                <span
                    aria-hidden="true"
                    className="pointer-events-none inline-block size-5 translate-x-0 rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out group-data-checked:translate-x-5"
                />
            </Switch>
            {label && <Label className="cursor-pointer text-sm font-medium text-gray-600 select-none">{label}</Label>}
        </Field>
    );
}
