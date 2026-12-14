import { useState } from 'react';
import { Form, useForm } from '@inertiajs/react';
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/react';
import { CalendarDays, CheckCircle2, Mail, Minus, Phone, Plus, Send, User } from 'lucide-react';
import FormField from '@/Components/Form/FormField';
import SubmitButton from '@/Components/Form/SubmitButton';
import TextArea from '@/Components/Form/TextArea';
import TextInput from '@/Components/Form/TextInput';
import { fieldBase, fieldState } from '@/Components/Form/styles';
import Modal from '@/Components/Panel/Modal';
import { cn, formatPrice } from '@/Utils/format';

const MAX_ADULTS = 30;

/** The traveler steppers for a package; children or infants are left out when the package takes none. */
function travelerRowsFor(tourPackage) {
    return [
        { key: 'adults', label: 'Adults', hint: '12+ years', price: tourPackage.price, min: 1, max: MAX_ADULTS },
        { key: 'children', label: 'Children', hint: '2 - 11 years', price: tourPackage.child_price, min: 0, max: tourPackage.max_children },
        { key: 'infants', label: 'Infants', hint: 'Under 2', price: 0, min: 0, max: tourPackage.max_infants },
    ].filter((row) => row.max > 0);
}

function plural(count, one, many) {
    return `${count} ${count === 1 ? one : many}`;
}

/** Estimated total, line by line: adults and children pay their own price, infants are free. */
function PriceBreakdown({ tourPackage, data, total }) {
    const lines = [
        { label: plural(data.adults, 'adult', 'adults'), unit: tourPackage.price, count: data.adults },
        { label: plural(data.children, 'child', 'children'), unit: tourPackage.child_price, count: data.children },
    ].filter((line) => line.count > 0);

    return (
        <div className="space-y-1 text-sm">
            {lines.map((line) => (
                <p key={line.label} className="flex justify-between gap-3 text-gray-600">
                    <span>
                        {line.label} × {formatPrice(line.unit)}
                    </span>
                    <span className="tabular-nums">{formatPrice(line.unit * line.count)}</span>
                </p>
            ))}
            {data.infants > 0 && (
                <p className="flex justify-between gap-3 text-gray-600">
                    <span>{plural(data.infants, 'infant', 'infants')}</span>
                    <span>Free</span>
                </p>
            )}
            <p className="flex items-baseline justify-between gap-3 border-t border-gray-200 pt-2">
                <span className="text-gray-600">Estimated total</span>
                <span className="font-display text-lg font-bold text-ink">{formatPrice(total)}</span>
            </p>
        </div>
    );
}

/** Today's date as YYYY-MM-DD in the visitor's time zone, for the date picker's minimum. */
function today() {
    const now = new Date();

    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function formatDate(value) {
    return new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

function Stepper({ label, hint, price, value, min, max, onChange }) {
    return (
        <div className="flex items-center justify-between gap-3 py-3">
            <div>
                <p className="text-sm font-semibold text-ink">
                    {label}{' '}
                    <span className="font-medium text-brand-700">{price > 0 ? formatPrice(price) : 'Free'}</span>
                </p>
                <p className="text-xs text-gray-500">
                    {hint}
                    {min === 0 && <> · max {max}</>}
                </p>
            </div>
            <div className="flex items-center gap-1.5">
                <button
                    type="button"
                    onClick={() => onChange(Math.max(min, value - 1))}
                    disabled={value <= min}
                    className="grid size-8 place-items-center rounded-lg border border-gray-200 text-gray-600 transition-colors hover:border-brand-300 hover:text-brand-700 disabled:opacity-35 disabled:hover:border-gray-200 disabled:hover:text-gray-600"
                    aria-label={`Fewer ${label.toLowerCase()}`}
                >
                    <Minus className="size-3.5" />
                </button>
                <span className="w-7 text-center text-sm font-semibold text-ink tabular-nums" aria-live="polite">
                    {value}
                </span>
                <button
                    type="button"
                    onClick={() => onChange(Math.min(max, value + 1))}
                    disabled={value >= max}
                    className="grid size-8 place-items-center rounded-lg border border-gray-200 text-gray-600 transition-colors hover:border-brand-300 hover:text-brand-700 disabled:opacity-35 disabled:hover:border-gray-200 disabled:hover:text-gray-600"
                    aria-label={`More ${label.toLowerCase()}`}
                >
                    <Plus className="size-3.5" />
                </button>
            </div>
        </div>
    );
}

function BookTab({ tourPackage }) {
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [confirmation, setConfirmation] = useState(null);

    const form = useForm({
        travel_date: '',
        adults: 1,
        children: 0,
        infants: 0,
        name: '',
        email: '',
        phone: '',
        note: '',
        website: '',
    });

    const { data, setData, errors } = form;
    const travelerRows = travelerRowsFor(tourPackage);
    const estimatedTotal = tourPackage.price * data.adults + tourPackage.child_price * data.children;
    const travelerCount = data.adults + data.children + data.infants;

    function change(field, value) {
        setData(field, value);
        form.clearErrors(field);
    }

    function openDetails() {
        if (!data.travel_date) {
            form.setError('travel_date', 'Please choose your travel date.');
            return;
        }

        setConfirmation(null);
        setDetailsOpen(true);
    }

    function submit(event) {
        event.preventDefault();

        form.post(`/packages/${tourPackage.slug}/bookings`, {
            preserveScroll: true,
            onFlash: (flash) => flash.booking && setConfirmation(flash.booking),
            onSuccess: () => form.reset(),
        });
    }

    const travelErrors = ['travel_date', 'adults', 'children', 'infants'].map((key) => errors[key]).filter(Boolean);

    return (
        <>
            <div className="px-5 pt-5">
                <FormField label="Travel date" htmlFor="travel-date" error={errors.travel_date}>
                    <div className="relative">
                        <CalendarDays className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-gray-400" />
                        <input
                            id="travel-date"
                            type="date"
                            min={today()}
                            value={data.travel_date}
                            onChange={(e) => change('travel_date', e.target.value)}
                            aria-invalid={errors.travel_date ? true : undefined}
                            className={cn(fieldBase, fieldState(errors.travel_date), 'pl-11')}
                        />
                    </div>
                </FormField>
            </div>

            <div className="divide-y divide-gray-100 px-5">
                {travelerRows.map((row) => (
                    <Stepper
                        key={row.key}
                        label={row.label}
                        hint={row.hint}
                        price={row.price}
                        value={data[row.key]}
                        min={row.min}
                        max={row.max}
                        onChange={(value) => change(row.key, value)}
                    />
                ))}
            </div>

            <div className="mx-5 rounded-xl bg-gray-50 px-4 py-3">
                <PriceBreakdown tourPackage={tourPackage} data={data} total={estimatedTotal} />
            </div>

            <div className="p-5">
                <button
                    type="button"
                    onClick={openDetails}
                    className="w-full rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold tracking-wide text-white uppercase shadow-sm transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                >
                    Book Now
                </button>
                <p className="mt-2.5 text-center text-xs text-gray-500">No payment now. Our team confirms availability first.</p>
            </div>

            <Modal
                open={detailsOpen}
                onClose={() => !form.processing && setDetailsOpen(false)}
                title={confirmation ? 'Booking request sent' : 'Your details'}
                description={confirmation ? undefined : 'We will call or email you to confirm the booking.'}
            >
                {confirmation ? (
                    <div className="py-2 text-center">
                        <span className="mx-auto grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                            <CheckCircle2 className="size-7" />
                        </span>
                        <h3 className="mt-4 text-lg font-bold text-ink">Thank you! We've got your request.</h3>
                        <p className="mt-1.5 text-sm text-gray-600">
                            Your booking reference is{' '}
                            <span className="rounded-md bg-gray-100 px-1.5 py-0.5 font-mono font-semibold text-ink">
                                {confirmation.reference}
                            </span>
                        </p>
                        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-gray-500">
                            Our team will contact you at <span className="font-medium text-ink">{confirmation.phone}</span> or{' '}
                            <span className="font-medium text-ink">{confirmation.email}</span> to confirm your trip on{' '}
                            {confirmation.travel_date}.
                        </p>
                        <button
                            type="button"
                            onClick={() => setDetailsOpen(false)}
                            className="mt-6 rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                        >
                            Done
                        </button>
                    </div>
                ) : (
                    <form onSubmit={submit} noValidate className="space-y-4">
                        <div className="rounded-xl bg-gray-50 p-4 text-sm">
                            <p className="font-semibold text-ink">{tourPackage.title}</p>
                            <p className="mt-1 text-gray-600">
                                {data.travel_date && formatDate(data.travel_date)} · {travelerCount}{' '}
                                {travelerCount === 1 ? 'traveler' : 'travelers'}
                            </p>
                            <div className="mt-3 border-t border-gray-200 pt-2">
                                <PriceBreakdown tourPackage={tourPackage} data={data} total={estimatedTotal} />
                            </div>
                        </div>

                        {travelErrors.length > 0 && (
                            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{travelErrors[0]}</p>
                        )}

                        <FormField label="Full name" htmlFor="booking-name" required error={errors.name}>
                            <TextInput
                                id="booking-name"
                                icon={User}
                                autoComplete="name"
                                value={data.name}
                                onChange={(e) => change('name', e.target.value)}
                                placeholder="Your full name"
                                error={errors.name}
                            />
                        </FormField>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField label="Phone" htmlFor="booking-phone" required error={errors.phone}>
                                <TextInput
                                    id="booking-phone"
                                    type="tel"
                                    icon={Phone}
                                    autoComplete="tel"
                                    value={data.phone}
                                    onChange={(e) => change('phone', e.target.value)}
                                    placeholder="+880 1XXX-XXXXXX"
                                    error={errors.phone}
                                />
                            </FormField>
                            <FormField label="Email" htmlFor="booking-email" required error={errors.email}>
                                <TextInput
                                    id="booking-email"
                                    type="email"
                                    icon={Mail}
                                    autoComplete="email"
                                    value={data.email}
                                    onChange={(e) => change('email', e.target.value)}
                                    placeholder="you@example.com"
                                    error={errors.email}
                                />
                            </FormField>
                        </div>
                        <FormField label="Anything we should know?" htmlFor="booking-note" error={errors.note} hint="Optional">
                            <TextArea
                                id="booking-note"
                                rows={3}
                                value={data.note}
                                onChange={(e) => change('note', e.target.value)}
                                placeholder="Room preferences, pick-up point, special requests..."
                                error={errors.note}
                            />
                        </FormField>
                        <input
                            type="text"
                            name="website"
                            value={data.website}
                            onChange={(e) => setData('website', e.target.value)}
                            tabIndex={-1}
                            autoComplete="off"
                            className="hidden"
                            aria-hidden="true"
                        />

                        <SubmitButton processing={form.processing} processingLabel="Sending..." icon={Send}>
                            Send booking request
                        </SubmitButton>
                    </form>
                )}
            </Modal>
        </>
    );
}

function InquiryTab({ tourPackage }) {
    return (
        <Form
            action={`/packages/${tourPackage.slug}/inquiries`}
            method="post"
            options={{ preserveScroll: true }}
            resetOnSuccess
            className="space-y-4 p-5"
        >
            {({ errors, processing, wasSuccessful }) => (
                <>
                    {wasSuccessful && (
                        <p role="status" className="flex items-start gap-2 rounded-xl bg-brand-50 p-3 text-sm text-brand-800">
                            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand-600" />
                            Thanks! Your question was sent. We'll reply within 24 hours.
                        </p>
                    )}
                    <FormField label="Name" htmlFor="inquiry-name" error={errors.name}>
                        <TextInput
                            id="inquiry-name"
                            name="name"
                            autoComplete="name"
                            placeholder="Your full name"
                            error={errors.name}
                        />
                    </FormField>
                    <FormField label="Email" htmlFor="inquiry-email" error={errors.email}>
                        <TextInput
                            id="inquiry-email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            error={errors.email}
                        />
                    </FormField>
                    <FormField label="Phone" htmlFor="inquiry-phone" error={errors.phone} hint="Optional">
                        <TextInput
                            id="inquiry-phone"
                            name="phone"
                            type="tel"
                            autoComplete="tel"
                            placeholder="+880 1XXX-XXXXXX"
                            error={errors.phone}
                        />
                    </FormField>
                    <FormField label="Your question" htmlFor="inquiry-message" error={errors.message}>
                        <TextArea
                            id="inquiry-message"
                            name="message"
                            rows={4}
                            placeholder="Ask about dates, prices for a group, hotels..."
                            error={errors.message}
                        />
                    </FormField>
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
                    <SubmitButton processing={processing} processingLabel="Sending..." icon={Send}>
                        Send question
                    </SubmitButton>
                </>
            )}
        </Form>
    );
}

/**
 * Sidebar card on a package page: starting price, then a booking request or a question.
 */
export default function BookingWidget({ tourPackage }) {
    const tabClass =
        'flex-1 border-b-2 border-transparent py-3.5 text-sm font-semibold tracking-wide text-gray-500 uppercase transition-colors hover:text-ink focus:outline-none data-focus:bg-gray-50 data-selected:border-brand-600 data-selected:text-brand-700';

    return (
        <div className="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-black/5">
            <div className="bg-brand-600 px-5 py-4 text-white">
                <p className="text-sm">
                    from <span className="font-display text-2xl font-bold">{formatPrice(tourPackage.price)}</span>
                </p>
                <p className="text-xs text-white/85">
                    per adult
                    {tourPackage.max_children > 0 && <> · children {formatPrice(tourPackage.child_price)}</>}
                </p>
            </div>

            <TabGroup>
                <TabList className="flex border-b border-gray-100">
                    <Tab className={tabClass}>Book</Tab>
                    <Tab className={tabClass}>Inquiry</Tab>
                </TabList>
                <TabPanels>
                    <TabPanel unmount={false} className="focus:outline-none">
                        <BookTab tourPackage={tourPackage} />
                    </TabPanel>
                    <TabPanel className="focus:outline-none">
                        <InquiryTab tourPackage={tourPackage} />
                    </TabPanel>
                </TabPanels>
            </TabGroup>
        </div>
    );
}
