import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { PackageSearch, Search, X } from 'lucide-react';
import TourPackageTile from '@/Components/Cards/TourPackageTile';
import Container from '@/Components/Common/Container';
import PageHeader from '@/Components/Common/PageHeader';
import Pagination from '@/Components/Panel/Pagination';
import FrontendLayout from '@/Layouts/FrontendLayout';
import { tourTypeIcon } from '@/Data/tourTypes';
import { cn } from '@/Utils/format';

/** Query string for a search, leaving out empty filters. */
function query(filters) {
    return Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
}

export default function Packages({ packages, filters, tourTypes }) {
    const [search, setSearch] = useState(filters.destination);
    const filtered = Boolean(filters.destination || filters.tour_type);

    function visit(next) {
        router.get('/packages', query({ ...filters, ...next }), { preserveState: true, preserveScroll: true });
    }

    function submit(event) {
        event.preventDefault();
        visit({ destination: search.trim() });
    }

    const chip = (active) =>
        cn(
            'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors',
            active ? 'bg-brand-600 text-white shadow-sm' : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-brand-50 hover:text-brand-700',
        );

    return (
        <>
            <Head title="Tour Packages">
                <meta head-key="description" name="description" content="Browse all our tour packages across Bangladesh and abroad, with prices, itineraries and online booking." />
            </Head>

            <PageHeader
                title="Tour Packages"
                description="Hand-picked trips with transport, hotels and meals included. Find the one that suits you."
                breadcrumbs={[{ label: 'Packages' }]}
            />

            <section className="relative -mt-16 pb-16 lg:-mt-20 lg:pb-20">
                <Container>
                    <div className="rounded-2xl bg-white p-4 shadow-card ring-1 ring-black/5 sm:p-5">
                        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row" role="search">
                            <div className="relative flex-1">
                                <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search by package or destination, e.g. Sajek"
                                    aria-label="Search packages"
                                    maxLength={100}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pr-4 pl-11 text-sm text-ink placeholder:text-gray-400 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
                                />
                            </div>
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
                            >
                                <Search className="size-4" /> Search
                            </button>
                        </form>

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                            <button type="button" onClick={() => visit({ tour_type: '' })} className={chip(!filters.tour_type)}>
                                All tours
                            </button>
                            {tourTypes.map((type) => {
                                const Icon = tourTypeIcon(type.icon);

                                return (
                                    <button
                                        key={type.value}
                                        type="button"
                                        onClick={() => visit({ tour_type: type.value })}
                                        className={chip(filters.tour_type === type.value)}
                                        aria-pressed={filters.tour_type === type.value}
                                    >
                                        <Icon className="size-4" /> {type.label}
                                    </button>
                                );
                            })}
                            {filtered && (
                                <Link
                                    href="/packages"
                                    onClick={() => setSearch('')}
                                    className="ml-auto inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-gray-500 hover:text-ink"
                                >
                                    <X className="size-4" /> Clear filters
                                </Link>
                            )}
                        </div>
                    </div>

                    {packages.data.length === 0 ? (
                        <div className="mt-8 flex flex-col items-center rounded-2xl bg-white px-6 py-16 text-center shadow-card ring-1 ring-black/5">
                            <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                                <PackageSearch className="size-7" />
                            </span>
                            <h2 className="mt-4 text-lg font-semibold text-ink">
                                {filtered ? 'No packages match your search' : 'Packages are coming soon'}
                            </h2>
                            <p className="mt-1 max-w-sm text-sm text-gray-500">
                                {filtered ? 'Try another destination or tour type.' : "We're adding new tours. Please check back shortly."}
                            </p>
                            {filtered && (
                                <Link
                                    href="/packages"
                                    onClick={() => setSearch('')}
                                    className="mt-5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                                >
                                    Show all packages
                                </Link>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {packages.data.map((tourPackage) => (
                                    <TourPackageTile key={tourPackage.id} tourPackage={tourPackage} />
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

Packages.layout = (page) => <FrontendLayout>{page}</FrontendLayout>;
