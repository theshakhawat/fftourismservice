import { Head, useForm } from '@inertiajs/react';
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone, Plus, Save, Trash2 } from 'lucide-react';
import SocialLinksEditor from '@/Components/Admin/SocialLinksEditor';
import FormField from '@/Components/Form/FormField';
import SubmitButton from '@/Components/Form/SubmitButton';
import TextArea from '@/Components/Form/TextArea';
import TextInput from '@/Components/Form/TextInput';
import FormSection from '@/Components/Panel/FormSection';
import PageTitle from '@/Components/Panel/PageTitle';
import AdminLayout from '@/Layouts/AdminLayout';

const ADDRESS_LINES = 3;
const MAX_OFFICE_HOURS = 7;
const MAP_URL_PATTERN = /^https:\/\/(www\.)?google\.com\/maps\/embed\?|^https:\/\/maps\.google\.com\/maps\?.*output=embed/i;

/** Accepts either the embed link or the whole <iframe> code copied from Google Maps. */
function mapSource(value) {
    const fromIframe = value.match(/<iframe[^>]+src=["']([^"']+)["']/i);
    const url = (fromIframe ? fromIframe[1] : value).trim().replace(/&amp;/g, '&');

    return MAP_URL_PATTERN.test(url) ? url : null;
}

function padAddress(lines) {
    return Array.from({ length: ADDRESS_LINES }, (_, index) => lines[index] ?? '');
}

export default function ContactSettings({ contact, socialIcons, maxSocials }) {
    const { data, setData, put, processing, errors, isDirty, reset, setDefaults } = useForm({
        phone: contact.phone,
        whatsapp: contact.whatsapp,
        email: contact.email,
        address: padAddress(contact.address),
        office_hours: contact.office_hours,
        map_embed_url: contact.map_embed_url,
        socials: contact.socials,
    });

    const preview = mapSource(data.map_embed_url);

    function setAddressLine(index, value) {
        setData(
            'address',
            data.address.map((line, i) => (i === index ? value : line)),
        );
    }

    function setOfficeHours(index, field, value) {
        setData(
            'office_hours',
            data.office_hours.map((slot, i) => (i === index ? { ...slot, [field]: value } : slot)),
        );
    }

    function submit(event) {
        event.preventDefault();
        put('/admin/settings/contact', {
            preserveScroll: true,
            onSuccess: () => setDefaults(),
        });
    }

    return (
        <>
            <Head title="Contact Info" />

            <PageTitle
                title="Contact Info"
                description="The phone numbers, email, address, office hours, map and social links shown on the website."
                actions={
                    <a
                        href="/contact"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50"
                    >
                        <ExternalLink className="size-4" /> View contact page
                    </a>
                }
            />

            <form onSubmit={submit} noValidate className="space-y-5 pb-24">
                <FormSection
                    title="Phone & email"
                    description="Shown in the footer, on the contact page and used for the Call and WhatsApp buttons."
                >
                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField label="Phone number" htmlFor="phone" required error={errors.phone}>
                            <TextInput
                                id="phone"
                                type="tel"
                                icon={Phone}
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                placeholder="+880 1XXX-XXXXXX"
                                error={errors.phone}
                            />
                        </FormField>
                        <FormField
                            label="WhatsApp number"
                            htmlFor="whatsapp"
                            error={errors.whatsapp}
                            hint="Optional. Leave empty to hide the WhatsApp button."
                        >
                            <TextInput
                                id="whatsapp"
                                type="tel"
                                icon={MessageCircle}
                                value={data.whatsapp}
                                onChange={(e) => setData('whatsapp', e.target.value)}
                                placeholder="+880 1XXX-XXXXXX"
                                error={errors.whatsapp}
                            />
                        </FormField>
                    </div>
                    <FormField label="Email address" htmlFor="email" required error={errors.email}>
                        <TextInput
                            id="email"
                            type="email"
                            icon={Mail}
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="info@example.com"
                            error={errors.email}
                        />
                    </FormField>
                </FormSection>

                <FormSection title="Office address" description="Up to three lines. Empty lines are left out.">
                    {data.address.map((line, index) => (
                        <FormField
                            key={index}
                            label={`Address line ${index + 1}`}
                            htmlFor={`address-${index}`}
                            required={index === 0}
                            error={errors[`address.${index}`] ?? (index === 0 ? errors.address : undefined)}
                        >
                            <TextInput
                                id={`address-${index}`}
                                icon={index === 0 ? MapPin : undefined}
                                value={line}
                                onChange={(e) => setAddressLine(index, e.target.value)}
                                placeholder={['House 12, Road 5, Dhanmondi', 'Dhaka - 1205, Bangladesh', ''][index]}
                                error={errors[`address.${index}`]}
                            />
                        </FormField>
                    ))}
                </FormSection>

                <FormSection
                    title="Office hours"
                    description='One row per set of days. Write "Closed" for days the office is shut, it is shown in red.'
                >
                    <div className="space-y-3">
                        {data.office_hours.map((slot, index) => (
                            <div key={index} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
                                <FormField
                                    label={index === 0 ? 'Days' : undefined}
                                    htmlFor={`days-${index}`}
                                    error={errors[`office_hours.${index}.days`]}
                                >
                                    <TextInput
                                        id={`days-${index}`}
                                        icon={Clock}
                                        value={slot.days}
                                        onChange={(e) => setOfficeHours(index, 'days', e.target.value)}
                                        placeholder="Saturday - Thursday"
                                        aria-label={`Days, row ${index + 1}`}
                                        error={errors[`office_hours.${index}.days`]}
                                    />
                                </FormField>
                                <FormField
                                    label={index === 0 ? 'Hours' : undefined}
                                    htmlFor={`hours-${index}`}
                                    error={errors[`office_hours.${index}.hours`]}
                                >
                                    <TextInput
                                        id={`hours-${index}`}
                                        value={slot.hours}
                                        onChange={(e) => setOfficeHours(index, 'hours', e.target.value)}
                                        placeholder="9:00 AM - 8:00 PM"
                                        aria-label={`Hours, row ${index + 1}`}
                                        error={errors[`office_hours.${index}.hours`]}
                                    />
                                </FormField>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setData(
                                            'office_hours',
                                            data.office_hours.filter((_, i) => i !== index),
                                        )
                                    }
                                    disabled={data.office_hours.length === 1}
                                    className={`grid size-[46px] place-items-center rounded-xl text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:pointer-events-none disabled:opacity-30 ${index === 0 ? 'sm:mt-[26px]' : ''}`}
                                    aria-label={`Remove row ${index + 1}`}
                                    title="Remove row"
                                >
                                    <Trash2 className="size-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                    {errors.office_hours && <p className="text-xs font-medium text-red-500">{errors.office_hours}</p>}
                    {data.office_hours.length < MAX_OFFICE_HOURS && (
                        <button
                            type="button"
                            onClick={() => setData('office_hours', [...data.office_hours, { days: '', hours: '' }])}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                        >
                            <Plus className="size-4" /> Add row
                        </button>
                    )}
                </FormSection>

                <FormSection
                    title="Google Map"
                    description="In Google Maps, open your office, click Share → Embed a map → Copy HTML, and paste it here. The link alone also works."
                >
                    <FormField label="Map embed code or link" htmlFor="map" error={errors.map_embed_url} hint="Leave empty to hide the map.">
                        <TextArea
                            id="map"
                            rows={3}
                            value={data.map_embed_url}
                            onChange={(e) => setData('map_embed_url', e.target.value)}
                            placeholder='<iframe src="https://www.google.com/maps/embed?pb=..." ...></iframe>'
                            className="font-mono text-xs"
                            error={errors.map_embed_url}
                        />
                    </FormField>

                    <div className="overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                        {preview ? (
                            <iframe
                                title="Map preview"
                                src={preview}
                                className="h-64 w-full border-0"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        ) : (
                            <div className="flex h-40 flex-col items-center justify-center px-6 text-center">
                                <MapPin className="size-7 text-gray-300" />
                                <p className="mt-2 text-sm text-gray-500">
                                    {data.map_embed_url
                                        ? "This doesn't look like a Google Maps embed link yet."
                                        : 'The map preview appears here.'}
                                </p>
                            </div>
                        )}
                    </div>
                </FormSection>

                <FormSection
                    title="Social links"
                    description="Add any social profile with its icon and link. Switch a link off to hide it from the website without deleting it."
                >
                    <SocialLinksEditor
                        socials={data.socials}
                        onChange={(socials) => setData('socials', socials)}
                        iconKeys={socialIcons}
                        max={maxSocials}
                        errors={errors}
                    />
                </FormSection>

                <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200/80 bg-white/90 backdrop-blur-md lg:left-[264px]">
                    <div className="mx-auto flex max-w-[1440px] items-center justify-end gap-3 px-4 py-3 sm:px-6 lg:px-8">
                        <p className="mr-auto hidden text-sm text-gray-500 sm:block">
                            {isDirty ? 'You have unsaved changes.' : 'All changes saved.'}
                        </p>
                        <button
                            type="button"
                            onClick={() => reset()}
                            disabled={!isDirty || processing}
                            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent"
                        >
                            Discard
                        </button>
                        <SubmitButton
                            processing={processing}
                            processingLabel="Saving..."
                            icon={Save}
                            disabled={!isDirty || processing}
                            className="w-auto px-5 py-2.5"
                        >
                            Save changes
                        </SubmitButton>
                    </div>
                </div>
            </form>
        </>
    );
}

ContactSettings.layout = (page) => <AdminLayout>{page}</AdminLayout>;
