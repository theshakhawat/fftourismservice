import { useEffect, useRef, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { ImageOff, MapPinned, Package, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import DestinationFormModal from '@/Components/Admin/DestinationFormModal';
import ConfirmModal from '@/Components/Panel/ConfirmModal';
import PageTitle from '@/Components/Panel/PageTitle';
import Pagination from '@/Components/Panel/Pagination';
import AdminLayout from '@/Layouts/AdminLayout';

function SearchBox({ initial }) {
    const [value, setValue] = useState(initial);
    const firstRender = useRef(true);

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return undefined;
        }

        const timer = setTimeout(() => {
            router.get(
                '/admin/destinations',
                value ? { search: value } : {},
                { only: ['destinations', 'filters'], preserveState: true, preserveScroll: true, replace: true },
            );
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
                placeholder="Search destinations..."
                aria-label="Search destinations"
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

function DestinationTile({ destination, onEdit, onDelete }) {
    return (
        <article className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs transition-shadow hover:shadow-card">
            <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                {destination.image ? (
                    <img
                        src={destination.image}
                        alt={destination.name}
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="grid size-full place-items-center text-gray-300">
                        <ImageOff className="size-8" />
                    </div>
                )}
                <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-ink shadow-sm">
                    <Package className="size-3 text-gray-500" />
                    {destination.packages_count} {destination.packages_count === 1 ? 'package' : 'packages'}
                </span>
            </div>

            <div className="flex flex-1 items-start justify-between gap-3 p-4">
                <div className="min-w-0">
                    <h3 className="truncate font-semibold text-ink">{destination.name}</h3>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-gray-400">/{destination.slug}</p>
                    <p className="mt-2 text-xs text-gray-500">Added {destination.created}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                    <button
                        type="button"
                        onClick={() => onEdit(destination)}
                        className="grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-ink"
                        aria-label={`Edit ${destination.name}`}
                        title="Edit"
                    >
                        <Pencil className="size-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => onDelete(destination)}
                        className="grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete ${destination.name}`}
                        title="Delete"
                    >
                        <Trash2 className="size-4" />
                    </button>
                </div>
            </div>
        </article>
    );
}

function EmptyState({ searching, onAdd }) {
    return (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                <MapPinned className="size-7" />
            </span>
            <h3 className="mt-4 font-semibold text-ink">{searching ? 'No destinations match your search' : 'No destinations yet'}</h3>
            <p className="mt-1 max-w-sm text-sm text-gray-500">
                {searching ? 'Try a different name.' : 'Add your first destination with a name and a cover photo.'}
            </p>
            {!searching && (
                <button
                    type="button"
                    onClick={onAdd}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
                >
                    <Plus className="size-4" /> Add destination
                </button>
            )}
        </div>
    );
}

export default function Destinations({ destinations, filters, total }) {
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [deleteProcessing, setDeleteProcessing] = useState(false);

    function openAdd() {
        setEditing(null);
        setFormOpen(true);
    }

    function openEdit(destination) {
        setEditing(destination);
        setFormOpen(true);
    }

    function confirmDelete() {
        router.delete(`/admin/destinations/${deleting.id}`, {
            preserveScroll: true,
            onStart: () => setDeleteProcessing(true),
            onFinish: () => {
                setDeleteProcessing(false);
                setDeleting(null);
            },
        });
    }

    return (
        <>
            <Head title="Destinations" />

            <PageTitle
                title="Destinations"
                description={`${total} ${total === 1 ? 'destination' : 'destinations'} in total. They appear on the homepage and in the tour search.`}
                actions={
                    <button
                        type="button"
                        onClick={openAdd}
                        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                    >
                        <Plus className="size-4" /> Add destination
                    </button>
                }
            />

            <div className="mb-5">
                <SearchBox initial={filters.search} />
            </div>

            {destinations.data.length === 0 ? (
                <EmptyState searching={Boolean(filters.search)} onAdd={openAdd} />
            ) : (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 lg:gap-5 xl:grid-cols-3 2xl:grid-cols-4">
                        {destinations.data.map((destination) => (
                            <DestinationTile
                                key={destination.id}
                                destination={destination}
                                onEdit={openEdit}
                                onDelete={setDeleting}
                            />
                        ))}
                    </div>

                    <div className="mt-6">
                        <Pagination paginator={destinations} label="destinations" />
                    </div>
                </>
            )}

            <DestinationFormModal open={formOpen} destination={editing} onClose={() => setFormOpen(false)} />

            <ConfirmModal
                open={Boolean(deleting)}
                onClose={() => setDeleting(null)}
                onConfirm={confirmDelete}
                processing={deleteProcessing}
                title="Delete destination?"
                confirmLabel="Delete destination"
            >
                {deleting && (
                    <>
                        <p>
                            <span className="font-semibold text-ink">{deleting.name}</span> and its photo will be removed
                            permanently.
                        </p>
                        {deleting.packages_count > 0 && (
                            <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-red-700">
                                {deleting.packages_count} tour {deleting.packages_count === 1 ? 'package uses' : 'packages use'} this
                                destination. They will be kept, but without a destination.
                            </p>
                        )}
                    </>
                )}
            </ConfirmModal>
        </>
    );
}

Destinations.layout = (page) => <AdminLayout>{page}</AdminLayout>;
