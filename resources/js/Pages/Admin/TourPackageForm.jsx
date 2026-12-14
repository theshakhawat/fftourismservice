import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowLeft,
    ArrowUp,
    BedDouble,
    Bus,
    Check,
    ExternalLink,
    Languages,
    Plus,
    Save,
    Sparkles,
    Trash2,
    Users,
    Utensils,
    X,
} from 'lucide-react';
import ListEditor from '@/Components/Admin/ListEditor';
import FormField from '@/Components/Form/FormField';
import SelectMenu from '@/Components/Form/SelectMenu';
import SubmitButton from '@/Components/Form/SubmitButton';
import TextArea from '@/Components/Form/TextArea';
import TextInput from '@/Components/Form/TextInput';
import ImageDropzone from '@/Components/Form/ImageDropzone';
import ToggleSwitch from '@/Components/Form/ToggleSwitch';
import { fieldBase, fieldState } from '@/Components/Form/styles';
import FormSection from '@/Components/Panel/FormSection';
import PageTitle from '@/Components/Panel/PageTitle';
import AdminLayout from '@/Layouts/AdminLayout';
import { cn } from '@/Utils/format';

const MAX_DAYS = 30;

const inclusionOptions = [
    { value: 'hotel', label: 'Hotel', icon: BedDouble },
    { value: 'transport', label: 'Transport', icon: Bus },
    { value: 'meals', label: 'Meals', icon: Utensils },
];

const emptyPackage = {
    title: '',
    destination_id: null,
    tour_type_id: null,
    duration_days: 3,
    duration_nights: 2,
    price: '',
    child_price: '',
    max_children: 6,
    max_infants: 3,
    is_featured: true,
    inclusions: ['hotel', 'transport', 'meals'],
    overview: '',
    highlights: [],
    itinerary: [],
    included: [],
    excluded: [],
    group_size: '',
    languages: 'Bengali, English',
    map_embed_url: '',
};

function ItineraryEditor({ days, onChange, errors }) {
    function update(index, field, value) {
        onChange(days.map((day, i) => (i === index ? { ...day, [field]: value } : day)));
    }

    function move(index, offset) {
        const next = [...days];
        [next[index], next[index + offset]] = [next[index + offset], next[index]];
        onChange(next);
    }

    return (
        <div className="space-y-3">
            {days.length === 0 && (
                <p className="rounded-xl border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">
                    No days yet. Add the plan for each day of the tour.
                </p>
            )}

            {days.map((day, index) => (
                <div key={index} className="rounded-xl border border-gray-200 p-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                        <span className="rounded-lg bg-brand-600 px-2.5 py-1 text-xs font-bold text-white">Day {index + 1}</span>
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => move(index, -1)}
                                disabled={index === 0}
                                className="grid size-8 place-items-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent"
                                aria-label={`Move day ${index + 1} up`}
                                title="Move up"
                            >
                                <ArrowUp className="size-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => move(index, 1)}
                                disabled={index === days.length - 1}
                                className="grid size-8 place-items-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent"
                                aria-label={`Move day ${index + 1} down`}
                                title="Move down"
                            >
                                <ArrowDown className="size-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => onChange(days.filter((_, i) => i !== index))}
                                className="grid size-8 place-items-center rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600"
                                aria-label={`Remove day ${index + 1}`}
                                title="Remove day"
                            >
                                <Trash2 className="size-4" />
                            </button>
                        </div>
                    </div>
                    <div className="space-y-3">
                        <FormField htmlFor={`day-title-${index}`} error={errors[`itinerary.${index}.title`]}>
                            <TextInput
                                id={`day-title-${index}`}
                                value={day.title}
                                onChange={(e) => update(index, 'title', e.target.value)}
                                placeholder="Title, e.g. Arrival in Sylhet"
                                aria-label={`Day ${index + 1} title`}
                                error={errors[`itinerary.${index}.title`]}
                            />
                        </FormField>
                        <FormField htmlFor={`day-description-${index}`} error={errors[`itinerary.${index}.description`]}>
                            <TextArea
                                id={`day-description-${index}`}
                                rows={3}
                                value={day.description}
                                onChange={(e) => update(index, 'description', e.target.value)}
                                placeholder="What happens on this day"
                                aria-label={`Day ${index + 1} plan`}
                                error={errors[`itinerary.${index}.description`]}
                            />
                        </FormField>
                    </div>
                </div>
            ))}

            {errors.itinerary && <p className="text-xs font-medium text-red-500">{errors.itinerary}</p>}

            {days.length < MAX_DAYS && (
                <button
                    type="button"
                    onClick={() => onChange([...days, { title: '', description: '' }])}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                >
                    <Plus className="size-4" /> Add day
                </button>
            )}
        </div>
    );
}

export default function TourPackageForm({ tourPackage, destinations, tourTypes }) {
    const editing = Boolean(tourPackage);
    const form = useForm({ ...emptyPackage, ...(tourPackage ?? {}), image: null });
    const { data, setData, processing, errors, isDirty, reset, clearErrors } = form;

    function change(field, value) {
        setData(field, value);
        clearErrors(field);
    }

    function toggleInclusion(value) {
        change(
            'inclusions',
            data.inclusions.includes(value) ? data.inclusions.filter((item) => item !== value) : [...data.inclusions, value],
        );
    }

    function submit(event) {
        event.preventDefault();

        form.transform(({ image, slug, id, ...values }) => ({
            ...values,
            ...(image ? { image } : {}),
            ...(editing ? { _method: 'put' } : {}),
        }));

        form.post(editing ? `/admin/packages/${tourPackage.id}` : '/admin/packages', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                if (editing) {
                    form.setDefaults({ image: null });
                    setData('image', null);
                }
            },
        });
    }

    const selectButton = (error) => cn(fieldBase, fieldState(error), 'flex');

    return (
        <>
            <Head title={editing ? `Edit ${tourPackage.title}` : 'Add tour package'} />

            <Link
                href="/admin/packages"
                className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 transition-colors hover:text-ink"
            >
                <ArrowLeft className="size-4" /> Back to packages
            </Link>

            <PageTitle
                title={editing ? 'Edit tour package' : 'Add tour package'}
                description={
                    editing
                        ? `/packages/${tourPackage.slug}`
                        : 'Everything here is shown on the package page. Only the basics and a photo are required.'
                }
                actions={
                    editing && (
                        <a
                            href={`/packages/${tourPackage.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50"
                        >
                            <ExternalLink className="size-4" /> View on website
                        </a>
                    )
                }
            />

            <form onSubmit={submit} noValidate className="space-y-5 pb-24">
                <FormSection title="Basics" description="Name, where it goes and how long it takes.">
                    <FormField label="Package title" htmlFor="title" required error={errors.title}>
                        <TextInput
                            id="title"
                            value={data.title}
                            onChange={(e) => change('title', e.target.value)}
                            placeholder="e.g. Srimangal and Sylhet Tour"
                            maxLength={150}
                            error={errors.title}
                        />
                    </FormField>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField label="Destination" error={errors.destination_id}>
                            <SelectMenu
                                value={data.destination_id}
                                onChange={(value) => change('destination_id', value)}
                                options={[{ value: null, label: 'No destination' }, ...destinations]}
                                placeholder="Choose a destination"
                                aria-label="Destination"
                                buttonClassName={selectButton(errors.destination_id)}
                                optionsClassName="w-[var(--button-width)] [--anchor-gap:6px]"
                            />
                        </FormField>
                        <FormField label="Tour type" required error={errors.tour_type_id}>
                            <SelectMenu
                                value={data.tour_type_id}
                                onChange={(value) => change('tour_type_id', value)}
                                options={tourTypes}
                                placeholder="Choose a tour type"
                                aria-label="Tour type"
                                buttonClassName={selectButton(errors.tour_type_id)}
                                optionsClassName="w-[var(--button-width)] [--anchor-gap:6px]"
                            />
                        </FormField>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField label="Days" htmlFor="days" required error={errors.duration_days}>
                            <TextInput
                                id="days"
                                type="number"
                                min={1}
                                max={60}
                                value={data.duration_days}
                                onChange={(e) => change('duration_days', e.target.value)}
                                error={errors.duration_days}
                            />
                        </FormField>
                        <FormField label="Nights" htmlFor="nights" required error={errors.duration_nights}>
                            <TextInput
                                id="nights"
                                type="number"
                                min={0}
                                max={60}
                                value={data.duration_nights}
                                onChange={(e) => change('duration_nights', e.target.value)}
                                error={errors.duration_nights}
                            />
                        </FormField>
                    </div>
                    <div className="rounded-xl border border-gray-200 px-4 py-3">
                        <ToggleSwitch
                            checked={data.is_featured}
                            onChange={(value) => change('is_featured', value)}
                            label={data.is_featured ? 'Featured on the homepage' : 'Not featured on the homepage'}
                        />
                    </div>
                </FormSection>

                <FormSection title="Prices and travelers" description="What adults and children pay, and how many children and infants one booking can include. Infants always travel free.">
                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField label="Adult price (৳)" htmlFor="price" required error={errors.price} hint="Per adult, 12 years and older.">
                            <TextInput
                                id="price"
                                type="number"
                                min={0}
                                step={100}
                                value={data.price}
                                onChange={(e) => change('price', e.target.value)}
                                placeholder="14500"
                                error={errors.price}
                            />
                        </FormField>
                        <FormField label="Child price (৳)" htmlFor="child_price" required error={errors.child_price} hint="Per child, 2 to 11 years.">
                            <TextInput
                                id="child_price"
                                type="number"
                                min={0}
                                step={100}
                                value={data.child_price}
                                onChange={(e) => change('child_price', e.target.value)}
                                placeholder="10000"
                                error={errors.child_price}
                            />
                        </FormField>
                        <FormField label="Max children per booking" htmlFor="max_children" required error={errors.max_children} hint="0 means the tour is for adults only.">
                            <TextInput
                                id="max_children"
                                type="number"
                                min={0}
                                max={30}
                                value={data.max_children}
                                onChange={(e) => change('max_children', e.target.value)}
                                error={errors.max_children}
                            />
                        </FormField>
                        <FormField label="Max infants per booking" htmlFor="max_infants" required error={errors.max_infants} hint="Under 2 years. 0 means infants cannot join.">
                            <TextInput
                                id="max_infants"
                                type="number"
                                min={0}
                                max={10}
                                value={data.max_infants}
                                onChange={(e) => change('max_infants', e.target.value)}
                                error={errors.max_infants}
                            />
                        </FormField>
                    </div>
                </FormSection>

                <FormSection title="Cover photo" description="Shown on the package cards and at the top of the package page. JPG, PNG or WebP, up to 4 MB.">
                    <ImageDropzone
                        id="image"
                        value={data.image}
                        currentUrl={tourPackage?.image}
                        onChange={(file) => change('image', file)}
                        error={errors.image}
                    />
                </FormSection>

                <FormSection title="Overview" description="A short introduction and what the price covers at a glance.">
                    <FormField label="Overview" htmlFor="overview" error={errors.overview}>
                        <TextArea
                            id="overview"
                            rows={5}
                            value={data.overview}
                            onChange={(e) => change('overview', e.target.value)}
                            placeholder="What makes this tour special?"
                            error={errors.overview}
                        />
                    </FormField>
                    <fieldset>
                        <legend className="mb-2 text-sm font-semibold text-ink">Shown as icons on the cards</legend>
                        <div className="flex flex-wrap gap-2.5">
                            {inclusionOptions.map(({ value, label, icon: Icon }) => {
                                const checked = data.inclusions.includes(value);

                                return (
                                    <button
                                        key={value}
                                        type="button"
                                        role="checkbox"
                                        aria-checked={checked}
                                        onClick={() => toggleInclusion(value)}
                                        className={cn(
                                            'inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors',
                                            checked
                                                ? 'border-brand-500 bg-brand-50 text-brand-700'
                                                : 'border-gray-200 text-gray-500 hover:border-gray-300',
                                        )}
                                    >
                                        <Icon className="size-4" />
                                        {label}
                                        {checked && <Check className="size-3.5" />}
                                    </button>
                                );
                            })}
                        </div>
                    </fieldset>
                </FormSection>

                <FormSection title="Highlights" description="The best moments of the tour, one per line.">
                    <ListEditor
                        id="highlight"
                        items={data.highlights}
                        onChange={(items) => change('highlights', items)}
                        errors={errors}
                        errorKey="highlights"
                        icon={Sparkles}
                        placeholder="e.g. Boat ride in Ratargul swamp forest"
                        addLabel="Add highlight"
                    />
                </FormSection>

                <FormSection title="Itinerary" description="The plan for each day. Use the arrows to change the order.">
                    <ItineraryEditor days={data.itinerary} onChange={(days) => change('itinerary', days)} errors={errors} />
                </FormSection>

                <FormSection title="Included / Excluded" description="What the price covers and what travelers pay for themselves.">
                    <div>
                        <p className="mb-2 text-sm font-semibold text-brand-700">Included</p>
                        <ListEditor
                            id="included"
                            items={data.included}
                            onChange={(items) => change('included', items)}
                            errors={errors}
                            errorKey="included"
                            icon={Check}
                            placeholder="e.g. Daily breakfast"
                            addLabel="Add included item"
                            max={30}
                        />
                    </div>
                    <div className="border-t border-gray-100 pt-5">
                        <p className="mb-2 text-sm font-semibold text-red-600">Not included</p>
                        <ListEditor
                            id="excluded"
                            items={data.excluded}
                            onChange={(items) => change('excluded', items)}
                            errors={errors}
                            errorKey="excluded"
                            icon={X}
                            placeholder="e.g. Entry fees, tips and personal expenses"
                            addLabel="Add excluded item"
                            max={30}
                        />
                    </div>
                </FormSection>

                <FormSection title="More details" description="Optional facts shown at the top of the package page, and a map of the area.">
                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField label="Group size" htmlFor="group-size" error={errors.group_size}>
                            <TextInput
                                id="group-size"
                                icon={Users}
                                value={data.group_size}
                                onChange={(e) => change('group_size', e.target.value)}
                                placeholder="e.g. Up to 15 people"
                                error={errors.group_size}
                            />
                        </FormField>
                        <FormField label="Languages" htmlFor="languages" error={errors.languages}>
                            <TextInput
                                id="languages"
                                icon={Languages}
                                value={data.languages}
                                onChange={(e) => change('languages', e.target.value)}
                                placeholder="e.g. Bengali, English"
                                error={errors.languages}
                            />
                        </FormField>
                    </div>
                    <FormField
                        label="Google Map embed code or link"
                        htmlFor="map"
                        error={errors.map_embed_url}
                        hint="In Google Maps: Share → Embed a map → Copy HTML. Leave empty to hide the map."
                    >
                        <TextArea
                            id="map"
                            rows={3}
                            value={data.map_embed_url}
                            onChange={(e) => change('map_embed_url', e.target.value)}
                            placeholder='<iframe src="https://www.google.com/maps/embed?pb=..." ...></iframe>'
                            className="font-mono text-xs"
                            error={errors.map_embed_url}
                        />
                    </FormField>
                </FormSection>

                <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200/80 bg-white/90 backdrop-blur-md lg:left-[264px]">
                    <div className="mx-auto flex max-w-[1440px] items-center justify-end gap-3 px-4 py-3 sm:px-6 lg:px-8">
                        <p className="mr-auto hidden text-sm text-gray-500 sm:block">
                            {Object.keys(errors).length > 0
                                ? 'Please fix the highlighted fields.'
                                : isDirty
                                  ? 'You have unsaved changes.'
                                  : editing
                                    ? 'All changes saved.'
                                    : 'Fill in the details and save.'}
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
                            disabled={processing || (editing && !isDirty)}
                            className="w-auto px-5 py-2.5"
                        >
                            {editing ? 'Save changes' : 'Add package'}
                        </SubmitButton>
                    </div>
                </div>
            </form>
        </>
    );
}

TourPackageForm.layout = (page) => <AdminLayout>{page}</AdminLayout>;
