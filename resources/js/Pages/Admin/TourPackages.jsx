import { useEffect, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { CalendarCheck, Clock, ExternalLink, ImageOff, MapPin, Package, Pencil, Plus, Search, Star, Trash2, X } from 'lucide-react';
import ConfirmModal from '@/Components/Panel/ConfirmModal';
import PageTitle from '@/Components/Panel/PageTitle';
import Pagination from '@/Components/Panel/Pagination';
import AdminLayout from '@/Layouts/AdminLayout';
import { formatPrice } from '@/Utils/format';

function SearchBox({ initial }) {
    const [value, setValue] = useState(initial);
    const firstRender = useRef(true);

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return undefined;
        }

        const timer = setTimeout(() => {
            router.get('/admin/packages', value ? { search: value } : {}, {
                only: ['packages', 'filters'],
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 300);

        return () => clearTimeout(timer);
    }, [value]);

    return (
        <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gray-400" />
            <input
                type="search"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Search title or destination..."
                aria-label="Search packages"
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pr-9 pl-10 text-sm text-ink shadow-xs placeholder:text-gray-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {value && (
                <button
                    type="button"
                    onClick={() => setValue('')}
                    className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-ink"
                    aria-label="Clear search"
                >
                    <X className="size-3.5" />
                </button>
            )}
        </div>
    );
}

function PackageCard({ tourPackage, onDelete }) {
    const editHref = `/admin/packages/${tourPackage.id}/edit`;

    return (
        <article className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs transition-shadow hover:shadow-card">
            <Link href={editHref} className="relative block aspect-[16/10] overflow-hidden bg-gray-100" tabIndex={-1} aria-hidden="true">
                {tourPackage.image ? (
                    <img
                        src={tourPackage.image}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="grid size-full place-items-center text-gray-300">
                        <ImageOff className="size-8" />
                    </div>
                )}
                <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-ink shadow-sm">
                        <Clock className="size-3 text-gray-500" />
                        {tourPackage.duration}
                    </span>
                    {tourPackage.is_featured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm">
                            <Star className="size-3 fill-current" />
                            Featured
                        </span>
                    )}
                </div>
            </Link>

            <div className="flex flex-1 flex-col p-4">
                <h3 className="font-semibold text-ink">
                    <Link href={editHref} className="line-clamp-2 transition-colors hover:text-brand-700">
                        {tourPackage.title}
                    </Link>
                </h3>
                <p className="mt-1.5 flex items-center gap-1 truncate text-xs text-gray-500">
                    <MapPin className="size-3.5 shrink-0" />
                    <span className="truncate">
                        {tourPackage.destination ?? 'No destination'} · {tourPackage.tour_type}
                    </span>
                </p>

                <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                    <div className="min-w-0">
                        <p className="font-display text-lg font-bold text-ink">{formatPrice(tourPackage.price)}</p>
                        <p className="flex items-center gap-1 text-xs text-gray-500">
                            <CalendarCheck className="size-3.5" />
                            {tourPackage.bookings_count} {tourPackage.bookings_count === 1 ? 'booking' : 'bookings'}
                        </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                        <a
                            href={`/packages/${tourPackage.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-ink"
                            aria-label={`View ${tourPackage.title} on the website`}
                            title="View on website"
                        >
                            <ExternalLink className="size-4" />
                        </a>
                        <Link
                            href={editHref}
                            className="grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-ink"
                            aria-label={`Edit ${tourPackage.title}`}
                            title="Edit"
                        >
                            <Pencil className="size-4" />
                        </Link>
                        <button
                            type="button"
                            onClick={() => onDelete(tourPackage)}
                            className="grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
                            aria-label={`Delete ${tourPackage.title}`}
                            title="Delete"
                        >
                            <Trash2 className="size-4" />
                        </button>
                    </div>
                </div>
            </div>
        </article>
    );
}

export default function TourPackages({ packages, filters, total }) {
    const [deleting, setDeleting] = useState(null);
    const [deleteProcessing, setDeleteProcessing] = useState(false);

    function confirmDelete() {
        router.delete(`/admin/packages/${deleting.id}`, {
            preserveScroll: true,
            onStart: () => setDeleteProcessing(true),
            onFinish: () => {
                setDeleteProcessing(false);
                setDeleting(null);
            },
        });
    }

    const addButton = (
        <Link
            href="/admin/packages/create"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
            <Plus className="size-4" /> Add package
        </Link>
    );

    return (
        <>
            <Head title="Tour Packages" />

            <PageTitle
                title="Tour Packages"
                description={`${total} ${total === 1 ? 'package' : 'packages'} in total. Each one has its own page where travelers can book.`}
                actions={addButton}
            />

            <div className="mb-5">
                <SearchBox initial={filters.search} />
            </div>

            {packages.data.length === 0 ? (
                <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                    <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                        <Package className="size-7" />
                    </span>
                    <h3 className="mt-4 font-semibold text-ink">
                        {filters.search ? 'No packages match your search' : 'No tour packages yet'}
                    </h3>
                    <p className="mt-1 max-w-sm text-sm text-gray-500">
                        {filters.search ? 'Try a different title or destination.' : 'Add your first tour package.'}
                    </p>
                    {!filters.search && <div className="mt-5">{addButton}</div>}
                </div>
            ) : (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 lg:gap-5 xl:grid-cols-3 2xl:grid-cols-4">
                        {packages.data.map((tourPackage) => (
                            <PackageCard key={tourPackage.id} tourPackage={tourPackage} onDelete={setDeleting} />
                        ))}
                    </div>

                    <div className="mt-6">
                        <Pagination paginator={packages} label="packages" />
                    </div>
                </>
            )}

            <ConfirmModal
                open={Boolean(deleting)}
                onClose={() => setDeleting(null)}
                onConfirm={confirmDelete}
                processing={deleteProcessing}
                title="Delete tour package?"
                confirmLabel="Delete package"
            >
                {deleting && (
                    <>
                        <p>
                            <span className="font-semibold text-ink">{deleting.title}</span> and its photo will be removed
                            permanently. Its page on the website will stop working.
                        </p>
                        {deleting.bookings_count > 0 && (
                            <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-red-700">
                                {deleting.bookings_count} {deleting.bookings_count === 1 ? 'booking is' : 'bookings are'} linked to
                                this package. They will be kept under Bookings.
                            </p>
                        )}
                    </>
                )}
            </ConfirmModal>
        </>
    );
}

TourPackages.layout = (page) => <AdminLayout>{page}</AdminLayout>;
