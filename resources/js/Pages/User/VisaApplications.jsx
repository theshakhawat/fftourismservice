import { Head, Link } from '@inertiajs/react';
import { ChevronRight, FileCheck2, FileText, Stamp, Users } from 'lucide-react';
import VisaApplicationStatusBadge from '@/Components/Admin/VisaApplicationStatusBadge';
import PaymentBadge from '@/Components/Payment/PaymentBadge';
import PageTitle from '@/Components/Panel/PageTitle';
import Pagination from '@/Components/Panel/Pagination';
import UserLayout from '@/Layouts/UserLayout';
import { formatPrice } from '@/Utils/format';

export default function VisaApplications({ applications }) {
    return (
        <>
            <Head title="My Visa Applications" />

            <PageTitle title="My Visa Applications" description="Your visa applications, documents and payments." />

            <section className="rounded-2xl border border-gray-200/80 bg-white shadow-xs">
                {applications.data.length === 0 ? (
                    <div className="flex flex-col items-center px-6 py-16 text-center">
                        <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                            <FileCheck2 className="size-7" />
                        </span>
                        <h3 className="mt-4 font-semibold text-ink">No visa applications yet</h3>
                        <p className="mt-1 max-w-sm text-sm text-gray-500">When you apply for a visa, it will appear here.</p>
                        <Link
                            href="/visa"
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                        >
                            <Stamp className="size-4" /> See visa services
                        </Link>
                    </div>
                ) : (
                    <ul className="divide-y divide-gray-100">
                        {applications.data.map((application) => (
                            <li key={application.reference}>
                                <Link
                                    href={`/dashboard/visa-applications/${application.reference}`}
                                    className="group flex items-start gap-3.5 px-5 py-4 transition-colors hover:bg-gray-50 sm:px-6"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                                            <p className="min-w-0 truncate text-sm font-semibold text-ink">{application.visa}</p>
                                            <span className="font-semibold text-ink">{formatPrice(application.total)}</span>
                                        </div>
                                        <p className="mt-0.5 font-mono text-xs text-gray-400">
                                            {application.reference} · applied {application.applied_at}
                                        </p>
                                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-500">
                                            <VisaApplicationStatusBadge status={application.status} label={application.status_label} />
                                            <PaymentBadge paid={application.is_paid} />
                                            <span className="inline-flex items-center gap-1">
                                                <Users className="size-3.5" /> {application.travelers}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <FileText className="size-3.5" /> {application.documents_count}{' '}
                                                {application.documents_count === 1 ? 'file' : 'files'}
                                            </span>
                                            {application.can_pay && <span className="font-semibold text-brand-700">Payment due</span>}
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

VisaApplications.layout = (page) => <UserLayout>{page}</UserLayout>;
