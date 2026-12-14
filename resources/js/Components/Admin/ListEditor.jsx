import { useEffect, useRef } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import TextInput from '@/Components/Form/TextInput';

/**
 * Editable list of short text lines (highlights, included items...).
 * Pressing Enter in a line adds a new line below it.
 */
export default function ListEditor({ id, items, onChange, errors = {}, errorKey, placeholder, addLabel = 'Add item', max = 20, icon }) {
    const focusIndex = useRef(null);
    const listRef = useRef(null);

    useEffect(() => {
        if (focusIndex.current !== null) {
            listRef.current?.querySelectorAll('input')[focusIndex.current]?.focus();
            focusIndex.current = null;
        }
    }, [items.length]);

    function update(index, value) {
        onChange(items.map((item, i) => (i === index ? value : item)));
    }

    function add(afterIndex = items.length - 1) {
        if (items.length >= max) {
            return;
        }

        focusIndex.current = afterIndex + 1;
        onChange([...items.slice(0, afterIndex + 1), '', ...items.slice(afterIndex + 1)]);
    }

    return (
        <div className="space-y-2.5">
            <ul ref={listRef} className="space-y-2.5">
                {items.map((item, index) => {
                    const error = errors[`${errorKey}.${index}`];

                    return (
                        <li key={index}>
                            <div className="flex items-center gap-2">
                                <div className="min-w-0 flex-1">
                                    <TextInput
                                        id={`${id}-${index}`}
                                        icon={icon}
                                        value={item}
                                        onChange={(e) => update(index, e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                add(index);
                                            }
                                        }}
                                        placeholder={placeholder}
                                        aria-label={`${addLabel.replace(/^Add /, '')} ${index + 1}`}
                                        error={error}
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => onChange(items.filter((_, i) => i !== index))}
                                    className="grid size-[46px] shrink-0 place-items-center rounded-xl text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                                    aria-label={`Remove line ${index + 1}`}
                                    title="Remove"
                                >
                                    <Trash2 className="size-4" />
                                </button>
                            </div>
                            {error && <p className="mt-1.5 text-xs font-medium text-red-500">{error}</p>}
                        </li>
                    );
                })}
            </ul>

            {errors[errorKey] && <p className="text-xs font-medium text-red-500">{errors[errorKey]}</p>}

            {items.length < max && (
                <button
                    type="button"
                    onClick={() => add()}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                >
                    <Plus className="size-4" /> {addLabel}
                </button>
            )}
        </div>
    );
}
