import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import FormField from '@/Components/Form/FormField';
import SelectMenu from '@/Components/Form/SelectMenu';
import TextArea from '@/Components/Form/TextArea';
import TextInput from '@/Components/Form/TextInput';
import { fieldBase, fieldState } from '@/Components/Form/styles';
import { cn } from '@/Utils/format';

/**
 * Editable, reorderable list of small cards (stats, services, steps...).
 *
 * fields: [{ key, label, type: 'text' | 'textarea' | 'icon', placeholder?, maxLength?, wide? }]
 * Errors are read from `errors["<errorKey>.<index>.<field>"]`.
 */
export default function CardListEditor({
    id,
    items,
    onChange,
    fields,
    newItem,
    itemLabel = 'Item',
    addLabel = `Add ${itemLabel.toLowerCase()}`,
    emptyText = 'Nothing here yet.',
    max = 10,
    iconOptions = [],
    errors = {},
    errorKey,
}) {
    function update(index, key, value) {
        onChange(items.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
    }

    function move(index, offset) {
        const next = [...items];
        [next[index], next[index + offset]] = [next[index + offset], next[index]];
        onChange(next);
    }

    const iconButton =
        'grid size-8 place-items-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent';

    return (
        <div className="space-y-3">
            {items.length === 0 && (
                <p className="rounded-xl border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">{emptyText}</p>
            )}

            {items.map((item, index) => (
                <div key={index} className="rounded-xl border border-gray-200 p-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                        <span className="rounded-lg bg-brand-600 px-2.5 py-1 text-xs font-bold text-white">
                            {itemLabel} {index + 1}
                        </span>
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => move(index, -1)}
                                disabled={index === 0}
                                className={iconButton}
                                aria-label={`Move ${itemLabel.toLowerCase()} ${index + 1} up`}
                                title="Move up"
                            >
                                <ArrowUp className="size-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => move(index, 1)}
                                disabled={index === items.length - 1}
                                className={iconButton}
                                aria-label={`Move ${itemLabel.toLowerCase()} ${index + 1} down`}
                                title="Move down"
                            >
                                <ArrowDown className="size-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => onChange(items.filter((_, i) => i !== index))}
                                className="grid size-8 place-items-center rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600"
                                aria-label={`Remove ${itemLabel.toLowerCase()} ${index + 1}`}
                                title="Remove"
                            >
                                <Trash2 className="size-4" />
                            </button>
                        </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        {fields.map((field) => {
                            const fieldId = `${id}-${index}-${field.key}`;
                            const error = errors[`${errorKey}.${index}.${field.key}`];
                            const ariaLabel = `${itemLabel} ${index + 1} ${field.label.toLowerCase()}`;

                            return (
                                <FormField
                                    key={field.key}
                                    label={field.label}
                                    htmlFor={field.type === 'icon' ? undefined : fieldId}
                                    error={error}
                                    className={field.wide || field.type === 'textarea' ? 'sm:col-span-2' : undefined}
                                >
                                    {field.type === 'icon' ? (
                                        <SelectMenu
                                            value={item[field.key]}
                                            onChange={(value) => update(index, field.key, value)}
                                            options={iconOptions}
                                            placeholder="Pick an icon"
                                            showSelectedIcon
                                            aria-label={ariaLabel}
                                            buttonClassName={cn(fieldBase, fieldState(error), 'flex')}
                                            optionsClassName="w-[var(--button-width)] [--anchor-gap:6px]"
                                        />
                                    ) : field.type === 'textarea' ? (
                                        <TextArea
                                            id={fieldId}
                                            rows={2}
                                            value={item[field.key] ?? ''}
                                            onChange={(e) => update(index, field.key, e.target.value)}
                                            placeholder={field.placeholder}
                                            maxLength={field.maxLength}
                                            aria-label={ariaLabel}
                                            error={error}
                                        />
                                    ) : (
                                        <TextInput
                                            id={fieldId}
                                            value={item[field.key] ?? ''}
                                            onChange={(e) => update(index, field.key, e.target.value)}
                                            placeholder={field.placeholder}
                                            maxLength={field.maxLength}
                                            aria-label={ariaLabel}
                                            error={error}
                                        />
                                    )}
                                </FormField>
                            );
                        })}
                    </div>
                </div>
            ))}

            {errors[errorKey] && <p className="text-xs font-medium text-red-500">{errors[errorKey]}</p>}

            {items.length < max ? (
                <button
                    type="button"
                    onClick={() => onChange([...items, { ...newItem }])}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                >
                    <Plus className="size-4" /> {addLabel}
                </button>
            ) : (
                <p className="text-xs text-gray-400">You can add up to {max}.</p>
            )}
        </div>
    );
}
