import { Link2, Plus, Trash2 } from 'lucide-react';
import FormField from '@/Components/Form/FormField';
import SelectMenu from '@/Components/Form/SelectMenu';
import TextInput from '@/Components/Form/TextInput';
import ToggleSwitch from '@/Components/Form/ToggleSwitch';
import { fieldBase, fieldState } from '@/Components/Form/styles';
import { socialIcons } from '@/Components/Icons/SocialIcons';
import { cn } from '@/Utils/format';

/**
 * Editable list of social links: each has an icon, a name, a link and an on/off switch.
 */
export default function SocialLinksEditor({ socials, onChange, iconKeys, max, errors }) {
    const iconOptions = iconKeys
        .filter((key) => socialIcons[key])
        .map((key) => ({ value: key, label: socialIcons[key].label, icon: socialIcons[key].icon }));

    function update(index, changes) {
        onChange(socials.map((social, i) => (i === index ? { ...social, ...changes } : social)));
    }

    function changeIcon(index, icon) {
        const social = socials[index];
        const previousLabel = socialIcons[social.icon]?.label;
        const nameWasDefault = social.name.trim() === '' || social.name === previousLabel;

        update(index, { icon, ...(nameWasDefault ? { name: socialIcons[icon]?.label ?? '' } : {}) });
    }

    function add() {
        const used = socials.map((social) => social.icon);
        const icon = iconKeys.find((key) => !used.includes(key) && key !== 'website') ?? 'website';

        onChange([...socials, { name: socialIcons[icon]?.label ?? '', icon, url: '', is_active: true }]);
    }

    return (
        <div className="space-y-3">
            {socials.length === 0 && (
                <div className="flex flex-col items-center rounded-xl border border-dashed border-gray-300 px-6 py-8 text-center">
                    <span className="grid size-11 place-items-center rounded-full bg-gray-100 text-gray-400">
                        <Link2 className="size-5" />
                    </span>
                    <p className="mt-3 text-sm font-medium text-ink">No social links yet</p>
                    <p className="mt-0.5 text-xs text-gray-500">Add your Facebook page, Instagram or any other profile.</p>
                </div>
            )}

            {socials.map((social, index) => {
                const error = (field) => errors[`socials.${index}.${field}`];

                return (
                    <div
                        key={index}
                        className={cn(
                            'rounded-xl border p-4 transition-colors',
                            social.is_active ? 'border-gray-200 bg-white' : 'border-gray-200 bg-gray-50/80',
                        )}
                    >
                        <div className="grid gap-3 sm:grid-cols-2 sm:items-start xl:grid-cols-[180px_minmax(0,0.8fr)_minmax(0,1.4fr)]">
                            <FormField label="Icon" error={error('icon')}>
                                <SelectMenu
                                    value={social.icon}
                                    onChange={(icon) => changeIcon(index, icon)}
                                    options={iconOptions}
                                    placeholder="Pick an icon"
                                    showSelectedIcon
                                    aria-label={`Icon for social link ${index + 1}`}
                                    buttonClassName={cn(fieldBase, fieldState(error('icon')), 'flex')}
                                    optionsClassName="w-[var(--button-width)] [--anchor-gap:6px]"
                                />
                            </FormField>
                            <FormField label="Name" htmlFor={`social-name-${index}`} error={error('name')}>
                                <TextInput
                                    id={`social-name-${index}`}
                                    value={social.name}
                                    onChange={(e) => update(index, { name: e.target.value })}
                                    placeholder="Facebook"
                                    maxLength={40}
                                    error={error('name')}
                                />
                            </FormField>
                            <FormField label="Link" htmlFor={`social-url-${index}`} error={error('url')} className="sm:col-span-2 xl:col-span-1">
                                <TextInput
                                    id={`social-url-${index}`}
                                    type="url"
                                    icon={Link2}
                                    value={social.url}
                                    onChange={(e) => update(index, { url: e.target.value })}
                                    placeholder={socialIcons[social.icon]?.placeholder ?? 'https://'}
                                    error={error('url')}
                                />
                            </FormField>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3 border-t border-gray-100 pt-3">
                            <ToggleSwitch
                                checked={social.is_active}
                                onChange={(isActive) => update(index, { is_active: isActive })}
                                label={social.is_active ? 'Shown on the website' : 'Hidden from the website'}
                            />
                            <button
                                type="button"
                                onClick={() => onChange(socials.filter((_, i) => i !== index))}
                                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
                                aria-label={`Remove ${social.name || `social link ${index + 1}`}`}
                            >
                                <Trash2 className="size-4" /> Remove
                            </button>
                        </div>
                    </div>
                );
            })}

            {errors.socials && <p className="text-xs font-medium text-red-500">{errors.socials}</p>}

            {socials.length < max ? (
                <button
                    type="button"
                    onClick={add}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                >
                    <Plus className="size-4" /> Add social link
                </button>
            ) : (
                <p className="text-xs text-gray-500">You can add up to {max} social links.</p>
            )}
        </div>
    );
}
