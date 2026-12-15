import { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ExternalLink, RotateCcw, Save } from 'lucide-react';
import CardListEditor from '@/Components/Admin/CardListEditor';
import FormField from '@/Components/Form/FormField';
import ImageDropzone from '@/Components/Form/ImageDropzone';
import SubmitButton from '@/Components/Form/SubmitButton';
import TextArea from '@/Components/Form/TextArea';
import TextInput from '@/Components/Form/TextInput';
import ToggleSwitch from '@/Components/Form/ToggleSwitch';
import ConfirmModal from '@/Components/Panel/ConfirmModal';
import FormSection from '@/Components/Panel/FormSection';
import PageTitle from '@/Components/Panel/PageTitle';
import { homeIcons } from '@/Data/homeIcons';
import AdminLayout from '@/Layouts/AdminLayout';
import { cn } from '@/Utils/format';

const EMPTY_FILES = { hero_image: null, remove_hero_image: false };

const LINK_HINT = 'A page on this site like /packages, an anchor like /#services, or a full https:// link.';

/** Catalogue sections: their key, title on this page and what they list. */
const LIST_SECTIONS = [
    { key: 'destinations', title: 'Popular destinations', what: 'featured destinations', manage: '/admin/destinations' },
    { key: 'packages', title: 'Tour packages', what: 'featured packages', manage: '/admin/packages' },
    { key: 'services', title: 'Travel services', what: 'published services', manage: '/admin/services' },
    { key: 'blog', title: 'Blog', what: 'latest blog posts', manage: '/admin/posts' },
];

/** Form values from the saved content: no image paths, and empty strings instead of null. */
function initialValues(settings) {
    const clean = (section) => Object.fromEntries(Object.entries(section).map(([key, value]) => [key, value ?? '']));
    const { image, ...hero } = settings.hero;

    return {
        hero: clean(hero),
        search: settings.search,
        highlights: settings.highlights,
        ...Object.fromEntries(LIST_SECTIONS.map(({ key }) => [key, clean(settings[key])])),
        cta: clean(settings.cta),
        ...EMPTY_FILES,
    };
}

/** On/off switch at the top of a section, with the fields dimmed while it is off. */
function SectionBody({ visible, onToggle, children }) {
    return (
        <>
            <div className="rounded-xl border border-gray-200 px-4 py-3">
                <ToggleSwitch
                    checked={visible}
                    onChange={onToggle}
                    label={visible ? 'Shown on the home page' : 'Hidden from the home page'}
                />
            </div>
            {children && <div className={cn('space-y-5 transition-opacity', !visible && 'opacity-60')}>{children}</div>}
        </>
    );
}

export default function HomeSettings({ settings, heroImage, limits }) {
    const form = useForm(initialValues(settings));
    const { data, setData, processing, errors, isDirty, reset, clearErrors, setDefaults } = form;
    const [confirmingReset, setConfirmingReset] = useState(false);
    const [resetting, setResetting] = useState(false);

    const iconOptions = Object.entries(homeIcons).map(([value, { label, icon }]) => ({ value, label, icon }));

    /** Change one field of a section, e.g. set('hero', 'title', 'Discover Bangladesh'). */
    function set(section, key, value) {
        setData(section, { ...data[section], [key]: value });
        clearErrors(`${section}.${key}`);
    }

    function submit(event) {
        event.preventDefault();

        form.transform(({ hero_image, ...values }) => ({
            ...values,
            ...(hero_image ? { hero_image } : {}),
            _method: 'put',
        }));

        form.post('/admin/settings/home', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: (page) => {
                const saved = initialValues(page.props.settings);
                setDefaults(saved);
                setData(saved);
            },
        });
    }

    function resetToOriginal() {
        router.delete('/admin/settings/home', {
            preserveScroll: true,
            onStart: () => setResetting(true),
            onSuccess: (page) => {
                const original = initialValues(page.props.settings);
                setDefaults(original);
                setData(original);
                clearErrors();
            },
            onFinish: () => {
                setResetting(false);
                setConfirmingReset(false);
            },
        });
    }

    const textField = (section, key, label, props = {}) => (
        <FormField label={label} htmlFor={`${section}-${key}`} required={props.required} error={errors[`${section}.${key}`]} hint={props.hint}>
            {props.rows ? (
                <TextArea
                    id={`${section}-${key}`}
                    rows={props.rows}
                    value={data[section][key]}
                    onChange={(e) => set(section, key, e.target.value)}
                    placeholder={props.placeholder}
                    maxLength={props.maxLength}
                    error={errors[`${section}.${key}`]}
                />
            ) : (
                <TextInput
                    id={`${section}-${key}`}
                    type={props.type}
                    min={props.min}
                    max={props.max}
                    value={data[section][key]}
                    onChange={(e) => set(section, key, props.type === 'number' ? e.target.value.replace(/\D/g, '') : e.target.value)}
                    placeholder={props.placeholder}
                    maxLength={props.maxLength}
                    error={errors[`${section}.${key}`]}
                />
            )}
        </FormField>
    );

    const toggle = (section) => (value) => set(section, 'is_visible', value);
    const errorCount = Object.keys(errors).length;

    return (
        <>
            <Head title="Home Page" />

            <PageTitle
                title="Home Page"
                description="Everything on the website's home page: the banner, search bar, highlights, section headings and the closing banner."
                actions={
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => setConfirmingReset(true)}
                            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50"
                        >
                            <RotateCcw className="size-4" /> Reset to original
                        </button>
                        <a
                            href="/"
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50"
                        >
                            <ExternalLink className="size-4" /> View home page
                        </a>
                    </div>
                }
            />

            <form onSubmit={submit} noValidate className="space-y-5 pb-24">
                <FormSection title="Banner" description="The big photo at the top of the home page with your headline and buttons.">
                    {textField('hero', 'badge', 'Small label', { placeholder: 'Explore the World with Us', maxLength: 60, hint: 'The green pill above the headline. Leave empty to hide it.' })}
                    {textField('hero', 'title', 'Headline', { required: true, placeholder: 'Discover Amazing Destinations', maxLength: 90 })}
                    {textField('hero', 'description', 'Text', { rows: 3, placeholder: 'One or two sentences under the headline', maxLength: 300 })}

                    <div className="grid gap-5 sm:grid-cols-2">
                        {textField('hero', 'primary_label', 'Main button text', { placeholder: 'Explore Packages', maxLength: 30 })}
                        {textField('hero', 'primary_url', 'Main button link', { placeholder: '/packages', maxLength: 255, hint: LINK_HINT })}
                        {textField('hero', 'secondary_label', 'Second button text', { placeholder: 'Watch Video', maxLength: 30 })}
                        {textField('hero', 'secondary_url', 'Second button link', {
                            placeholder: 'https://www.youtube.com/watch?v=...',
                            maxLength: 255,
                            hint: 'A video or any page. The button is hidden while this is empty.',
                        })}
                    </div>

                    <FormField
                        label="Banner photo"
                        error={errors.hero_image}
                        hint={
                            heroImage.is_custom && !data.remove_hero_image
                                ? 'A wide landscape photo, at least 1200 × 500 pixels, up to 5 MB.'
                                : 'Showing the standard photo. Upload a wide landscape photo, at least 1200 × 500 pixels, up to 5 MB.'
                        }
                    >
                        <ImageDropzone
                            id="hero-image"
                            value={data.hero_image}
                            currentUrl={data.remove_hero_image ? null : heroImage.url}
                            onChange={(file) => {
                                setData((current) => ({ ...current, hero_image: file, remove_hero_image: false }));
                                clearErrors('hero_image');
                            }}
                            onRemoveCurrent={heroImage.is_custom ? () => setData('remove_hero_image', true) : undefined}
                            error={errors.hero_image}
                        />
                    </FormField>
                </FormSection>

                <FormSection title="Search bar" description="The tour search under the banner. Results open on their own page.">
                    <SectionBody visible={data.search.is_visible} onToggle={(value) => setData('search', { is_visible: value })} />
                </FormSection>

                <FormSection title="Highlights" description={`Up to ${limits.highlights} short selling points with icons, shown under the search bar.`}>
                    <SectionBody visible={data.highlights.is_visible} onToggle={toggle('highlights')}>
                        <CardListEditor
                            id="highlights"
                            items={data.highlights.items}
                            onChange={(items) => set('highlights', 'items', items)}
                            fields={[
                                { key: 'icon', label: 'Icon', type: 'icon' },
                                { key: 'title', label: 'First line', placeholder: 'Best Price', maxLength: 30 },
                                { key: 'subtitle', label: 'Second line', placeholder: 'Guaranteed', maxLength: 30 },
                            ]}
                            newItem={{ icon: 'award', title: '', subtitle: '' }}
                            itemLabel="Highlight"
                            emptyText="No highlights yet."
                            max={limits.highlights}
                            iconOptions={iconOptions}
                            errors={errors}
                            errorKey="highlights.items"
                        />
                    </SectionBody>
                </FormSection>

                {LIST_SECTIONS.map(({ key, title, what, manage }) => (
                    <FormSection
                        key={key}
                        title={title}
                        description={
                            <>
                                Shows your {what}.{' '}
                                <Link href={manage} className="font-semibold text-brand-700 hover:underline">
                                    Manage them
                                </Link>
                            </>
                        }
                    >
                        <SectionBody visible={data[key].is_visible} onToggle={toggle(key)}>
                            <div className="grid gap-5 sm:grid-cols-3">
                                {textField(key, 'tag', 'Small label', { maxLength: 40 })}
                                <div className="sm:col-span-2">{textField(key, 'title', 'Heading', { required: true, maxLength: 80 })}</div>
                            </div>
                            {textField(key, 'description', 'Text', { maxLength: 200, placeholder: 'One line under the heading' })}
                            <div className="sm:w-1/3">
                                {textField(key, 'count', 'How many to show', {
                                    required: true,
                                    type: 'number',
                                    min: 1,
                                    max: limits.counts[key],
                                    hint: `1 to ${limits.counts[key]}.`,
                                })}
                            </div>
                        </SectionBody>
                    </FormSection>
                ))}

                <FormSection title="Call to action" description="The green banner at the end of the page with a button. Testimonials are managed on the Testimonials page.">
                    <SectionBody visible={data.cta.is_visible} onToggle={toggle('cta')}>
                        {textField('cta', 'title', 'Heading', { required: true, placeholder: 'Ready for Your Next Adventure?', maxLength: 80 })}
                        {textField('cta', 'description', 'Text', { placeholder: 'One line under the heading', maxLength: 200 })}
                        <div className="grid gap-5 sm:grid-cols-2">
                            {textField('cta', 'button_label', 'Button text', { required: true, placeholder: 'Book a Tour Now', maxLength: 30 })}
                            {textField('cta', 'button_url', 'Button link', { required: true, placeholder: '/packages', maxLength: 255, hint: LINK_HINT })}
                        </div>
                    </SectionBody>
                </FormSection>

                <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200/80 bg-white/90 backdrop-blur-md lg:left-[264px]">
                    <div className="mx-auto flex max-w-[1440px] items-center justify-end gap-3 px-4 py-3 sm:px-6 lg:px-8">
                        <p className={cn('mr-auto hidden text-sm sm:block', errorCount > 0 ? 'text-red-600' : 'text-gray-500')}>
                            {errorCount > 0 ? 'Please fix the highlighted fields.' : isDirty ? 'You have unsaved changes.' : 'All changes saved.'}
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                reset();
                                clearErrors();
                            }}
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
                            Save home page
                        </SubmitButton>
                    </div>
                </div>
            </form>

            <ConfirmModal
                open={confirmingReset}
                onClose={() => setConfirmingReset(false)}
                onConfirm={resetToOriginal}
                processing={resetting}
                title="Reset the home page?"
                confirmLabel="Reset home page"
            >
                <p>Your banner, highlights and section headings will go back to the original content, and an uploaded banner photo is deleted. Packages, destinations and other content are not affected.</p>
            </ConfirmModal>
        </>
    );
}

HomeSettings.layout = (page) => <AdminLayout>{page}</AdminLayout>;
