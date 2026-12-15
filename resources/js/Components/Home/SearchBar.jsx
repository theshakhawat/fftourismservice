import { useForm } from '@inertiajs/react';
import { CalendarDays, Map, MapPin, Search, User, Users } from 'lucide-react';
import Container from '@/Components/Common/Container';
import AutocompleteInput from '@/Components/Form/AutocompleteInput';
import SelectMenu from '@/Components/Form/SelectMenu';
import { tourTypeIcon } from '@/Data/tourTypes';
import { cn, todayIso } from '@/Utils/format';

function Field({ icon: Icon, label, htmlFor, error, children, className }) {
    return (
        <div className={cn('flex items-center gap-3 px-4 py-3 lg:py-1', className)}>
            <Icon className="size-5 shrink-0 text-brand-600" strokeWidth={1.75} />
            <div className="min-w-0 flex-1">
                {label && (
                    <label htmlFor={htmlFor} className={labelClass}>
                        {label}
                    </label>
                )}
                {children}
                {error && <p className="mt-0.5 text-[11px] text-red-500">{error}</p>}
            </div>
        </div>
    );
}

const labelClass = 'block text-[13px] font-semibold text-ink';

const valueClass = 'mt-0.5 text-[13px] text-gray-500 data-open:text-ink';

const inputClass =
    'mt-0.5 block w-full appearance-none border-0 bg-transparent p-0 text-[13px] text-gray-500 placeholder:text-gray-500 focus:text-ink focus:outline-none';

const travelerOptions = Array.from({ length: 10 }, (_, i) => ({
    value: i + 1,
    label: `${i + 1} ${i === 0 ? 'Adult' : 'Adults'}`,
    icon: i === 0 ? User : Users,
}));

/**
 * The tour search; it opens the results on /search. On the results page it sits
 * under the header with the current search filled in.
 */
export default function SearchBar({ filters = {}, destinations = [], tourTypes = [], className }) {
    const tourTypeOptions = [
        { value: '', label: 'Any Type', description: 'Show all packages', icon: 'compass' },
        ...tourTypes,
    ].map((type) => ({ ...type, icon: tourTypeIcon(type.icon) }));

    const destinationSuggestions = destinations.map((destination) => ({
        id: destination.id,
        label: destination.name,
        description: destination.location,
    }));

    const form = useForm({
        destination: filters.destination ?? '',
        travel_date: filters.travel_date ?? '',
        travelers: filters.travelers ?? 1,
        tour_type: filters.tour_type ?? '',
    });

    function submit(event) {
        event.preventDefault();

        form.transform((data) =>
            Object.fromEntries(Object.entries(data).filter(([, value]) => value !== '' && value !== null)),
        );

        // The results open on their own page; validation errors come back to this form.
        form.get('/search', { preserveScroll: true });
    }

    return (
        <Container className={cn('relative z-10 -mt-16 sm:-mt-[4.5rem] lg:-mt-11', className)}>
            <form
                onSubmit={submit}
                className="grid grid-cols-1 divide-y divide-gray-100 rounded-2xl bg-white p-2 shadow-float ring-1 ring-black/5 sm:grid-cols-2 sm:divide-y-0 lg:flex lg:items-center lg:divide-x lg:p-3 lg:pl-5"
            >
                <Field icon={MapPin} error={form.errors.destination} className="lg:flex-1 lg:pl-2">
                    <AutocompleteInput
                        label="Destination"
                        labelClassName={labelClass}
                        value={form.data.destination}
                        onChange={(value) => form.setData('destination', value)}
                        suggestions={destinationSuggestions}
                        placeholder="Where to go?"
                        inputClassName={inputClass}
                    />
                </Field>

                <Field icon={CalendarDays} label="Travel Date" htmlFor="search-date" error={form.errors.travel_date} className="lg:flex-1">
                    <input
                        id="search-date"
                        type={form.data.travel_date ? 'date' : 'text'}
                        onFocus={(e) => (e.target.type = 'date')}
                        onBlur={(e) => !e.target.value && (e.target.type = 'text')}
                        min={todayIso()}
                        value={form.data.travel_date}
                        onChange={(e) => form.setData('travel_date', e.target.value)}
                        placeholder="Select date"
                        className={inputClass}
                    />
                </Field>

                <Field icon={User} error={form.errors.travelers} className="lg:flex-1">
                    <SelectMenu
                        label="Travelers"
                        labelClassName={labelClass}
                        value={form.data.travelers}
                        onChange={(value) => form.setData('travelers', value)}
                        options={travelerOptions}
                        buttonClassName={valueClass}
                        optionsClassName="w-48 max-h-60"
                    />
                </Field>

                <Field icon={Map} error={form.errors.tour_type} className="lg:flex-1">
                    <SelectMenu
                        label="Tour Type"
                        labelClassName={labelClass}
                        value={form.data.tour_type}
                        onChange={(value) => form.setData('tour_type', value)}
                        options={tourTypeOptions}
                        buttonClassName={valueClass}
                        optionsClassName="w-64"
                    />
                </Field>

                <div className="p-2 sm:col-span-2 lg:border-0 lg:p-0 lg:pl-3">
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 disabled:opacity-70 lg:w-auto lg:px-7"
                    >
                        <Search className="size-[18px]" strokeWidth={2.25} />
                        Search Tour
                    </button>
                </div>
            </form>
        </Container>
    );
}
