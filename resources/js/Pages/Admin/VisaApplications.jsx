import { useEffect, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { CalendarDays, ChevronRight, FileText, Search, Stamp, Users, X } from 'lucide-react';
import VisaApplicationStatusBadge from '@/Components/Admin/VisaApplicationStatusBadge';
import PaymentBadge from '@/Components/Payment/PaymentBadge';
import Avatar from '@/Components/Panel/Avatar';
import FilterTabs from '@/Components/Panel/FilterTabs';
import PageTitle from '@/Components/Panel/PageTitle';
import Pagination from '@/Components/Panel/Pagination';
import AdminLayout from '@/Layouts/AdminLayout';
import { cn, formatPrice } from '@/Utils/format';

function query(filters, changes) {
    const next = { ...filters, ...changes };

    return Object.fromEntries(Object.entries(next).filter(([key, value]) => value && !(key === 'status' && value === 'all')));
}

function SearchBox({ filters }) {
    const [value, setValue] = useState(filters.search);
    const firstRender = useRef(true);

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return undefined;
        }

        const timer = setTimeout(() => {
            router.get('/admin/visa-applications', query(filters, { search: value }), {
                only: ['applications', 'filters'],
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 300);

        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value]);

    return (
        <div className="relative w-full md:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gray-400" />
            <input
                type="search"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Search reference, name, phone, visa..."
                aria-label="Search visa applications"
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

export default function VisaApplications({ applications, filters, counts, statuses }) {
    const tabs = [{ value: 'all', label: 'All' }, ...statuses]
        .map((tab) => ({ ...tab, count: counts[tab.value] }))
        .map((tab) => ({ ...tab, href: `/admin/visa-applications?${new URLSearchParams(query(filters, { status: tab.value }))}` }));

    const filtered = filters.search || filters.status !== 'all';

    return (
        <>
            <Head title="Visa Applications" />

            <PageTitle
                title="Visa Applications"
                description="Applications sent from the visa pages, with the documents each traveler uploaded."
            />

            <section className="rounded-2xl border border-gray-200/80 bg-white shadow-xs">
                <div className="flex flex-col gap-3 border-b border-gray-100 px-5 pt-2 sm:px-6 md:flex-row md:items-end md:justify-between">
                    <FilterTabs tabs={tabs} active={filters.status} label="Filter visa applications" />
                    <div className="pb-3 md:pb-2.5">
                        <SearchBox filters={filters} />
                    </div>
                </div>

                {applications.data.length === 0 ? (
                    <div className="flex flex-col items-center px-6 py-16 text-center">
                        <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                            <Stamp className="size-7" />
                        </span>
                        <h3 className="mt-4 font-semibold text-ink">{filtered ? 'No applications match' : 'No visa applications yet'}</h3>
                        <p className="mt-1 max-w-sm text-sm text-gray-500">
                            {filtered
                                ? 'Try another search or filter.'
                                : 'When a traveler applies from a visa page, the application and their documents will appear here.'}
                        </p>
                    </div>
                ) : (
                    <ul className="divide-y divide-gray-100">
                        {applications.data.map((application) => (
                            <li key={application.id}>
                                <Link
                                    href={`/admin/visa-applications/${application.id}`}
                                    className={cn(
                                        'group flex items-start gap-3.5 px-5 py-4 transition-colors hover:bg-gray-50 sm:px-6',
                                        application.status === 'pending' && 'bg-brand-50/40',
                                    )}
                                >
                                    <Avatar name={application.name} className="size-10 text-[11px]" />
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                                            <p className="min-w-0 truncate text-sm font-semibold text-ink">
                                                {application.name}
                                                <span className="ml-2 font-mono text-xs font-normal text-gray-400">
                                                    {application.reference}
                                                </span>
                                            </p>
                                            <span className="shrink-0 text-xs text-gray-400" title={application.received_at}>
                                                {application.received}
                                            </span>
                                        </div>
                                        <p className="mt-0.5 truncate text-sm text-gray-600">{application.visa}</p>
                                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-500">
                                            <VisaApplicationStatusBadge status={application.status} label={application.status_label} />
                                            <PaymentBadge paid={application.is_paid} />
                                            <span className="inline-flex items-center gap-1">
                                                <FileText className="size-3.5" /> {application.documents_count}{' '}
                                                {application.documents_count === 1 ? 'file' : 'files'}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Users className="size-3.5" /> {application.travelers}{' '}
                                                {application.travelers === 1 ? 'traveler' : 'travelers'}
                                            </span>
                                            {application.total > 0 && (
                                                <span className="font-semibold text-ink">{formatPrice(application.total)}</span>
                                            )}
                                            {application.travel_date && (
                                                <span className="inline-flex items-center gap-1">
                                                    <CalendarDays className="size-3.5" /> {application.travel_date}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <ChevronRight className="mt-3 size-4 shrink-0 text-gray-300 transition-colors group-hover:text-gray-500" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}

                {applications.total > 0 && (
                    <div className="border-t border-gray-100 px-5 py-4 sm:px-6">
                        <Pagination paginator={applications} label="applications" />
                    </div>
                )}
            </section>
        </>
    );
}

VisaApplications.layout = (page) => <AdminLayout>{page}</AdminLayout>;
