import { Head } from '@inertiajs/react';
import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react';
import { BedDouble, Bus, Check, ChevronDown, Clock, Compass, Languages, MapPin, Sparkles, Users, Utensils, X } from 'lucide-react';
import TourPackageTile from '@/Components/Cards/TourPackageTile';
import Container from '@/Components/Common/Container';
import PageHeader from '@/Components/Common/PageHeader';
import BookingWidget from '@/Components/Package/BookingWidget';
import FrontendLayout from '@/Layouts/FrontendLayout';

const inclusionMeta = {
    hotel: { label: 'Hotel', icon: BedDouble },
    transport: { label: 'Transport', icon: Bus },
    meals: { label: 'Meals', icon: Utensils },
};

function Section({ title, children }) {
    return (
        <section className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-black/5 sm:p-8">
            <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{title}</h2>
            <div className="mt-5">{children}</div>
        </section>
    );
}

function Fact({ icon: Icon, label, value }) {
    return (
        <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="size-5" />
            </span>
            <div className="min-w-0">
                <p className="text-xs font-semibold tracking-wide text-brand-700 uppercase">{label}</p>
                <p className="mt-0.5 text-sm font-medium text-ink">{value}</p>
            </div>
        </div>
    );
}

function Itinerary({ days }) {
    return (
        <ol className="space-y-3">
            {days.map((day, index) => (
                <li key={index}>
                    <Disclosure
                        as="div"
                        defaultOpen={index === 0}
                        className="overflow-hidden rounded-xl border border-gray-200 border-l-4 border-l-brand-500 bg-gray-50/60 data-open:bg-white data-open:shadow-sm"
                    >
                        <DisclosureButton className="group flex w-full items-center gap-4 px-5 py-4 text-left">
                            <span className="shrink-0 rounded-lg bg-brand-600 px-2.5 py-1 text-xs font-bold text-white">
                                Day {index + 1}
                            </span>
                            <span className="min-w-0 flex-1 font-semibold text-ink">{day.title}</span>
                            <ChevronDown className="size-4 shrink-0 text-gray-400 transition-transform group-data-open:rotate-180" />
                        </DisclosureButton>
                        {day.description && (
                            <DisclosurePanel className="px-5 pb-5 text-sm leading-relaxed whitespace-pre-line text-gray-600">
                                {day.description}
                            </DisclosurePanel>
                        )}
                    </Disclosure>
                </li>
            ))}
        </ol>
    );
}

function CheckList({ items, included }) {
    const Icon = included ? Check : X;

    return (
        <ul className="space-y-2.5">
            {items.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-gray-700">
                    <span
                        className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${included ? 'bg-brand-50 text-brand-600' : 'bg-red-50 text-red-500'}`}
                    >
                        <Icon className="size-3" strokeWidth={3} />
                    </span>
                    {item}
                </li>
            ))}
        </ul>
    );
}

export default function PackageDetails({ tourPackage, related }) {
    const facts = [
        { icon: Clock, label: 'Duration', value: tourPackage.duration },
        { icon: Compass, label: 'Tour type', value: tourPackage.tour_type },
        tourPackage.group_size && { icon: Users, label: 'Group size', value: tourPackage.group_size },
        tourPackage.languages && { icon: Languages, label: 'Languages', value: tourPackage.languages },
    ].filter(Boolean);

    const breadcrumbs = [
        { label: 'Destinations', href: '/destinations' },
        tourPackage.destination && { label: tourPackage.destination.name, href: `/destinations/${tourPackage.destination.slug}` },
        { label: tourPackage.title },
    ].filter(Boolean);

    const hasIncludedSection = tourPackage.included.length > 0 || tourPackage.excluded.length > 0;

    return (
        <>
            <Head title={tourPackage.title}>
                <meta
                    name="description"
                    content={
                        tourPackage.overview?.slice(0, 160) ??
                        `${tourPackage.title}: ${tourPackage.duration} ${tourPackage.tour_type.toLowerCase()}.`
                    }
                />
            </Head>

            <PageHeader
                title={tourPackage.title}
                description={[tourPackage.duration, tourPackage.destination?.name].filter(Boolean).join(' · ')}
                breadcrumbs={breadcrumbs}
                image={tourPackage.image ?? undefined}
            />

            <section className="relative -mt-16 pb-16 lg:-mt-20 lg:pb-20">
                <Container className="grid items-start gap-6 lg:grid-cols-3 lg:gap-8">
                    <div className="space-y-6 lg:col-span-2">
                        <div className="grid gap-5 rounded-2xl bg-white p-6 shadow-card ring-1 ring-black/5 sm:grid-cols-2 sm:p-8 xl:grid-cols-4">
                            {facts.map((fact) => (
                                <Fact key={fact.label} {...fact} />
                            ))}
                        </div>

                        {(tourPackage.overview || tourPackage.highlights.length > 0) && (
                            <Section title="Overview">
                                {tourPackage.overview && (
                                    <p className="text-[15px] leading-relaxed whitespace-pre-line text-gray-600">
                                        {tourPackage.overview}
                                    </p>
                                )}

                                {tourPackage.inclusions.length > 0 && (
                                    <ul className="mt-5 flex flex-wrap gap-2">
                                        {tourPackage.inclusions.map((key) => {
                                            const meta = inclusionMeta[key];

                                            if (!meta) {
                                                return null;
                                            }

                                            const Icon = meta.icon;

                                            return (
                                                <li
                                                    key={key}
                                                    className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700"
                                                >
                                                    <Icon className="size-3.5" /> {meta.label}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}

                                {tourPackage.highlights.length > 0 && (
                                    <>
                                        <h3 className="mt-7 text-lg font-bold text-ink">Highlights</h3>
                                        <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                                            {tourPackage.highlights.map((highlight) => (
                                                <li key={highlight} className="flex items-start gap-2.5 text-sm text-gray-700">
                                                    <Sparkles className="mt-0.5 size-4 shrink-0 text-brand-500" />
                                                    {highlight}
                                                </li>
                                            ))}
                                        </ul>
                                    </>
                                )}
                            </Section>
                        )}

                        {tourPackage.itinerary.length > 0 && (
                            <Section title="Itinerary">
                                <Itinerary days={tourPackage.itinerary} />
                            </Section>
                        )}

                        {hasIncludedSection && (
                            <Section title="Included / Excluded">
                                <div className="grid gap-8 sm:grid-cols-2">
                                    {tourPackage.included.length > 0 && (
                                        <div>
                                            <h3 className="mb-3 text-sm font-bold tracking-wide text-brand-700 uppercase">Included</h3>
                                            <CheckList items={tourPackage.included} included />
                                        </div>
                                    )}
                                    {tourPackage.excluded.length > 0 && (
                                        <div>
                                            <h3 className="mb-3 text-sm font-bold tracking-wide text-red-600 uppercase">Not included</h3>
                                            <CheckList items={tourPackage.excluded} included={false} />
                                        </div>
                                    )}
                                </div>
                            </Section>
                        )}

                        {tourPackage.map_embed_url && (
                            <Section title="Tour location">
                                <div className="overflow-hidden rounded-xl ring-1 ring-gray-200">
                                    <iframe
                                        title={`Map of ${tourPackage.destination?.name ?? tourPackage.title}`}
                                        src={tourPackage.map_embed_url}
                                        className="h-80 w-full border-0"
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                        allowFullScreen
                                    />
                                </div>
                                {tourPackage.destination && (
                                    <p className="mt-3 flex items-center gap-1.5 text-sm text-gray-500">
                                        <MapPin className="size-4" /> {tourPackage.destination.name}
                                    </p>
                                )}
                            </Section>
                        )}
                    </div>

                    <aside className="lg:sticky lg:top-24">
                        <BookingWidget tourPackage={tourPackage} />
                    </aside>
                </Container>
            </section>

            {related.length > 0 && (
                <section className="border-t border-gray-100 bg-gray-50/70 py-14 lg:py-16">
                    <Container>
                        <h2 className="text-center text-2xl font-bold tracking-tight text-ink sm:text-3xl">You might also like</h2>
                        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {related.map((item) => (
                                <TourPackageTile key={item.id} tourPackage={item} />
                            ))}
                        </div>
                    </Container>
                </section>
            )}
        </>
    );
}

PackageDetails.layout = (page) => <FrontendLayout>{page}</FrontendLayout>;
