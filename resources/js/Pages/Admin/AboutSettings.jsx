import { Head, useForm } from '@inertiajs/react';
import { CircleCheck, ExternalLink, Save } from 'lucide-react';
import CardListEditor from '@/Components/Admin/CardListEditor';
import ListEditor from '@/Components/Admin/ListEditor';
import FormField from '@/Components/Form/FormField';
import ImageDropzone from '@/Components/Form/ImageDropzone';
import SubmitButton from '@/Components/Form/SubmitButton';
import TextArea from '@/Components/Form/TextArea';
import TextInput from '@/Components/Form/TextInput';
import ToggleSwitch from '@/Components/Form/ToggleSwitch';
import FormSection from '@/Components/Panel/FormSection';
import PageTitle from '@/Components/Panel/PageTitle';
import { aboutIcons } from '@/Data/aboutIcons';
import AdminLayout from '@/Layouts/AdminLayout';
import { cn } from '@/Utils/format';

const SECTIONS = ['story', 'stats', 'services', 'steps', 'mission', 'why', 'cta'];

const EMPTY_FILES = { hero_image: null, story_image: null, remove_hero_image: false, remove_story_image: false };

/** Form values from the saved content: no image URLs, and empty strings instead of null. */
function initialValues(about) {
    const clean = (section) =>
        Object.fromEntries(
            Object.entries(section)
                .filter(([key]) => key !== 'image')
                .map(([key, value]) => [key, value ?? '']),
        );

    return {
        hero: clean(about.hero),
        ...Object.fromEntries(SECTIONS.map((section) => [section, clean(about[section])])),
        ...EMPTY_FILES,
    };
}

/** On/off switch at the top of a section, with the fields dimmed while it is off. */
function SectionBody({ enabled, onToggle, children }) {
    return (
        <>
            <div className="rounded-xl border border-gray-200 px-4 py-3">
                <ToggleSwitch
                    checked={enabled}
                    onChange={onToggle}
                    label={enabled ? 'Shown on the About page' : 'Hidden from the About page'}
                />
            </div>
            <div className={cn('space-y-5 transition-opacity', !enabled && 'opacity-60')}>{children}</div>
        </>
    );
}

export default function AboutSettings({ about, serviceIcons, listLimits }) {
    const form = useForm(initialValues(about));
    const { data, setData, processing, errors, isDirty, reset, clearErrors } = form;

    const iconOptions = serviceIcons
        .filter((key) => aboutIcons[key])
        .map((key) => ({ value: key, label: aboutIcons[key].label, icon: aboutIcons[key].icon }));

    /** Change one field of a section, e.g. set('story', 'heading', 'Our story'). */
    function set(section, key, value) {
        setData(section, { ...data[section], [key]: value });
        clearErrors(`${section}.${key}`);
    }

    function submit(event) {
        event.preventDefault();

        form.transform(({ hero_image, story_image, ...values }) => ({
            ...values,
            ...(hero_image ? { hero_image } : {}),
            ...(story_image ? { story_image } : {}),
            _method: 'put',
        }));

        form.post('/admin/settings/about', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.setDefaults();
                form.setDefaults(EMPTY_FILES);
                setData((current) => ({ ...current, ...EMPTY_FILES }));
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
                    value={data[section][key]}
                    onChange={(e) => set(section, key, e.target.value)}
                    placeholder={props.placeholder}
                    maxLength={props.maxLength}
                    error={errors[`${section}.${key}`]}
                />
            )}
        </FormField>
    );

    const toggle = (section) => (value) => set(section, 'enabled', value);

    return (
        <>
            <Head title="About Page" />

            <PageTitle
                title="About Page"
                description="Everything on the website's About page: the banner, your story, numbers, services, how booking works, mission and more."
                actions={
                    <a
                        href="/about"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50"
                    >
                        <ExternalLink className="size-4" /> View about page
                    </a>
                }
            />

            <form onSubmit={submit} noValidate className="space-y-5 pb-24">
                <FormSection title="Page banner" description="The title and photo at the top of the page. Without a photo, the standard website banner is used.">
                    {textField('hero', 'title', 'Page title', { required: true, placeholder: 'About Us', maxLength: 120 })}
                    {textField('hero', 'subtitle', 'Short description', {
                        rows: 2,
                        placeholder: 'One sentence about what you do',
                        maxLength: 300,
                    })}
                    <FormField label="Banner photo" error={errors.hero_image}>
                        <ImageDropzone
                            id="hero-image"
                            value={data.hero_image}
                            currentUrl={data.remove_hero_image ? null : about.hero.image}
                            onChange={(file) => {
                                setData((current) => ({ ...current, hero_image: file, remove_hero_image: false }));
                                clearErrors('hero_image');
                            }}
                            onRemoveCurrent={() => setData('remove_hero_image', true)}
                            error={errors.hero_image}
                        />
                    </FormField>
                </FormSection>

                <FormSection title="Our story" description="Who you are and what you do. Leave an empty line between paragraphs.">
                    <SectionBody enabled={data.story.enabled} onToggle={toggle('story')}>
                        <div className="grid gap-5 sm:grid-cols-3">
                            {textField('story', 'tag', 'Small label', { placeholder: 'Who We Are', maxLength: 40 })}
                            <div className="sm:col-span-2">
                                {textField('story', 'heading', 'Heading', { required: true, placeholder: 'Your trusted travel partner', maxLength: 150 })}
                            </div>
                        </div>
                        {textField('story', 'body', 'Story', {
                            required: true,
                            rows: 8,
                            placeholder: 'Tell travelers about your agency...',
                            maxLength: 5000,
                        })}
                        <FormField label="Photo" error={errors.story_image} hint="Optional. Shown beside the story.">
                            <ImageDropzone
                                id="story-image"
                                value={data.story_image}
                                currentUrl={data.remove_story_image ? null : about.story.image}
                                onChange={(file) => {
                                    setData((current) => ({ ...current, story_image: file, remove_story_image: false }));
                                    clearErrors('story_image');
                                }}
                                onRemoveCurrent={() => setData('remove_story_image', true)}
                                error={errors.story_image}
                            />
                        </FormField>
                    </SectionBody>
                </FormSection>

                <FormSection title="Numbers" description='Short facts in a green band, e.g. "5,000+" Happy travelers.'>
                    <SectionBody enabled={data.stats.enabled} onToggle={toggle('stats')}>
                        <CardListEditor
                            id="stats"
                            items={data.stats.items}
                            onChange={(items) => set('stats', 'items', items)}
                            fields={[
                                { key: 'value', label: 'Number', placeholder: '5,000+', maxLength: 20 },
                                { key: 'label', label: 'Label', placeholder: 'Happy travelers', maxLength: 60 },
                            ]}
                            newItem={{ value: '', label: '' }}
                            itemLabel="Number"
                            emptyText="No numbers yet."
                            max={listLimits.stats}
                            errors={errors}
                            errorKey="stats.items"
                        />
                    </SectionBody>
                </FormSection>

                <FormSection title="What we do" description="Your services as cards, each with an icon.">
                    <SectionBody enabled={data.services.enabled} onToggle={toggle('services')}>
                        {textField('services', 'heading', 'Heading', { required: true, placeholder: 'What we do', maxLength: 120 })}
                        {textField('services', 'intro', 'Introduction', { placeholder: 'One line under the heading', maxLength: 300 })}
                        <CardListEditor
                            id="services"
                            items={data.services.items}
                            onChange={(items) => set('services', 'items', items)}
                            fields={[
                                { key: 'icon', label: 'Icon', type: 'icon' },
                                { key: 'title', label: 'Title', placeholder: 'Hotel booking', maxLength: 80 },
                                { key: 'description', label: 'Description', type: 'textarea', placeholder: 'A sentence about this service', maxLength: 300 },
                            ]}
                            newItem={{ icon: 'map', title: '', description: '' }}
                            itemLabel="Service"
                            emptyText="No services yet."
                            max={listLimits.services}
                            iconOptions={iconOptions}
                            errors={errors}
                            errorKey="services.items"
                        />
                    </SectionBody>
                </FormSection>

                <FormSection title="How it works" description="The steps of booking a trip with you, shown in order.">
                    <SectionBody enabled={data.steps.enabled} onToggle={toggle('steps')}>
                        {textField('steps', 'heading', 'Heading', { required: true, placeholder: 'How it works', maxLength: 120 })}
                        {textField('steps', 'intro', 'Introduction', { placeholder: 'One line under the heading', maxLength: 300 })}
                        <CardListEditor
                            id="steps"
                            items={data.steps.items}
                            onChange={(items) => set('steps', 'items', items)}
                            fields={[
                                { key: 'title', label: 'Title', placeholder: 'Choose a package', maxLength: 80, wide: true },
                                { key: 'description', label: 'Description', type: 'textarea', placeholder: 'What happens in this step', maxLength: 300 },
                            ]}
                            newItem={{ title: '', description: '' }}
                            itemLabel="Step"
                            emptyText="No steps yet."
                            max={listLimits.steps}
                            errors={errors}
                            errorKey="steps.items"
                        />
                    </SectionBody>
                </FormSection>

                <FormSection title="Mission & vision" description="Two short statements, shown side by side.">
                    <SectionBody enabled={data.mission.enabled} onToggle={toggle('mission')}>
                        {textField('mission', 'mission', 'Our mission', { required: true, rows: 3, maxLength: 1000 })}
                        {textField('mission', 'vision', 'Our vision', { required: true, rows: 3, maxLength: 1000 })}
                    </SectionBody>
                </FormSection>

                <FormSection title="Why choose us" description="Short reasons, one per line. Press Enter to add the next one.">
                    <SectionBody enabled={data.why.enabled} onToggle={toggle('why')}>
                        {textField('why', 'heading', 'Heading', { required: true, placeholder: 'Why travel with us', maxLength: 120 })}
                        <ListEditor
                            id="why"
                            items={data.why.items}
                            onChange={(items) => set('why', 'items', items)}
                            errors={errors}
                            errorKey="why.items"
                            icon={CircleCheck}
                            placeholder="e.g. Clear prices with no hidden charges"
                            addLabel="Add reason"
                            max={listLimits.why}
                        />
                    </SectionBody>
                </FormSection>

                <FormSection title="Call to action" description="The green banner at the end of the page with a button.">
                    <SectionBody enabled={data.cta.enabled} onToggle={toggle('cta')}>
                        {textField('cta', 'heading', 'Heading', { required: true, placeholder: 'Ready for your next adventure?', maxLength: 120 })}
                        {textField('cta', 'text', 'Text', { placeholder: 'One line under the heading', maxLength: 300 })}
                        <div className="grid gap-5 sm:grid-cols-2">
                            {textField('cta', 'button_label', 'Button text', { required: true, placeholder: 'Contact Us', maxLength: 40 })}
                            {textField('cta', 'button_url', 'Button link', {
                                required: true,
                                placeholder: '/contact',
                                maxLength: 255,
                                hint: 'A page on this site like /contact, or a full https:// link.',
                            })}
                        </div>
                    </SectionBody>
                </FormSection>

                <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200/80 bg-white/90 backdrop-blur-md lg:left-[264px]">
                    <div className="mx-auto flex max-w-[1440px] items-center justify-end gap-3 px-4 py-3 sm:px-6 lg:px-8">
                        <p className="mr-auto hidden text-sm text-gray-500 sm:block">
                            {Object.keys(errors).length > 0
                                ? 'Please fix the highlighted fields.'
                                : isDirty
                                  ? 'You have unsaved changes.'
                                  : 'All changes saved.'}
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
                            Save changes
                        </SubmitButton>
                    </div>
                </div>
            </form>
        </>
    );
}

AboutSettings.layout = (page) => <AdminLayout>{page}</AdminLayout>;
