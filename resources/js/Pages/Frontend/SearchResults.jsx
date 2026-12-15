import { Head, Link } from '@inertiajs/react';
import { CalendarDays, Map, MapPin, PackageSearch, Users, X } from 'lucide-react';
import TourPackageTile from '@/Components/Cards/TourPackageTile';
import Container from '@/Components/Common/Container';
import PageHeader from '@/Components/Common/PageHeader';
import SearchBar from '@/Components/Home/SearchBar';
import Pagination from '@/Components/Panel/Pagination';
import FrontendLayout from '@/Layouts/FrontendLayout';

/** "20 Dec 2026" for a yyyy-mm-dd date. */
function formatDate(value) {
    return new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Query string for a search, leaving out empty filters. */
function query(filters) {
    return Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '' && value !== null));
}

/** Link to a package that carries the searched date and travelers into its booking form. */
function packageHref(tourPackage, filters) {
    const params = new URLSearchParams(query({ travel_date: filters.travel_date, adults: filters.travelers > 1 ? filters.travelers : '' }));
    const search = params.toString();

    return `/packages/${tourPackage.slug}${search ? `?${search}` : ''}`;
}

export default function SearchResults({ packages, filters, tourTypes, destinations }) {
    const tourType = tourTypes.find((type) => type.value === filters.tour_type);
    const total = packages.total ?? 0;

    // Each chip removes its own filter.
    const chips = [
        filters.destination && { key: 'destination', icon: MapPin, label: filters.destination },
        filters.travel_date && { key: 'travel_date', icon: CalendarDays, label: formatDate(filters.travel_date) },
        filters.travelers > 1 && { key: 'travelers', icon: Users, label: `${filters.travelers} travelers` },
        tourType && { key: 'tour_type', icon: Map, label: tourType.label },
    ].filter(Boolean);

    return (
        <>
            <Head title="Search Results">
                <meta head-key="robots" name="robots" content="noindex, follow" />
            </Head>

            <PageHeader
                title="Search Results"
                description="Tour packages that match your search. Change it below any time."
                breadcrumbs={[{ label: 'Search' }]}
            />

            {/* The key resets the form when a chip or "Clear" changes the search. */}
            <SearchBar
                key={JSON.stringify(filters)}
                filters={filters}
                destinations={destinations}
                tourTypes={tourTypes}
                className="-mt-12 sm:-mt-14 lg:-mt-14"
            />

            <section className="pt-8 pb-16 lg:pb-20">
                <Container>
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="mr-2 text-sm text-gray-600">
                            <span className="font-semibold text-ink">{total}</span> {total === 1 ? 'package' : 'packages'} found
                        </p>
                        {chips.map(({ key, icon: Icon, label }) => (
                            <Link
                                key={key}
                                href="/search"
                                data={query({ ...filters, [key]: '' })}
                                preserveScroll
                                className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 ring-1 ring-brand-100 hover:bg-brand-100"
                                aria-label={`Remove ${label}`}
                            >
                                <Icon className="size-3.5" /> {label} <X className="size-3.5" />
                            </Link>
                        ))}
                        {chips.length > 1 && (
                            <Link href="/search" className="text-xs font-semibold text-gray-500 hover:text-ink">
                                Clear all
                            </Link>
                        )}
                    </div>

                    {packages.data.length === 0 ? (
                        <div className="mt-6 flex flex-col items-center rounded-2xl bg-white px-6 py-16 text-center shadow-card ring-1 ring-black/5">
                            <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                                <PackageSearch className="size-7" />
                            </span>
                            <h2 className="mt-4 text-lg font-semibold text-ink">No packages match your search</h2>
                            <p className="mt-1 max-w-sm text-sm text-gray-500">
                                Try another destination, a different tour type or fewer travelers.
                            </p>
                            <Link
                                href="/packages"
                                className="mt-5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                            >
                                Browse all packages
                            </Link>
                        </div>
                    ) : (
                        <>
                            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {packages.data.map((tourPackage) => (
                                    <TourPackageTile
                                        key={tourPackage.id}
                                        tourPackage={tourPackage}
                                        actionHref={packageHref(tourPackage, filters)}
                                    />
                                ))}
                            </div>

                            <div className="mt-10">
                                <Pagination paginator={packages} label="packages" tone="brand" preserveScroll={false} />
                            </div>
                        </>
                    )}
                </Container>
            </section>
        </>
    );
}

SearchResults.layout = (page) => <FrontendLayout>{page}</FrontendLayout>;
