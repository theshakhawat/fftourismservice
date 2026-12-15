import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CalendarDays, CheckCircle2, ExternalLink, FileText, Users } from 'lucide-react';
import VisaApplicationStatusBadge from '@/Components/Admin/VisaApplicationStatusBadge';
import PaymentBadge from '@/Components/Payment/PaymentBadge';
import PaymentHistory from '@/Components/Payment/PaymentHistory';
import PaymentResultBanner from '@/Components/Payment/PaymentResultBanner';
import PayNowButton from '@/Components/Payment/PayNowButton';
import PanelCard from '@/Components/Panel/PanelCard';
import UserLayout from '@/Layouts/UserLayout';
import { formatPrice } from '@/Utils/format';

export default function VisaApplicationDetails({ application, documents, payments, paymentResult }) {
    const paid = application.paid_at !== null;

    return (
        <>
            <Head title={`Visa application ${application.reference}`} />

            <Link
                href="/dashboard/visa-applications"
                className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 transition-colors hover:text-ink"
            >
                <ArrowLeft className="size-4" /> My visa applications
            </Link>

            <div className="space-y-5">
                <PaymentResultBanner result={paymentResult} paid={paid} />

                <div className="grid gap-5 xl:grid-cols-3">
                    <PanelCard className="xl:col-span-2">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className="font-mono text-xs text-gray-400">{application.reference}</p>
                                <h1 className="mt-1 font-display text-xl font-bold text-ink">{application.visa}</h1>
                                <p className="mt-1 text-sm text-gray-500">Applied {application.applied_at}</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <VisaApplicationStatusBadge status={application.status} label={application.status_label} />
                                <PaymentBadge paid={paid} />
                            </div>
                        </div>

                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                            <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-4">
                                <Users className="size-5 shrink-0 text-brand-600" />
                                <div>
                                    <p className="text-xs text-gray-500">Travelers</p>
                                    <p className="font-semibold text-ink">{application.travelers}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-4">
                                <CalendarDays className="size-5 shrink-0 text-brand-600" />
                                <div>
                                    <p className="text-xs text-gray-500">Planned travel date</p>
                                    <p className="font-semibold text-ink">{application.travel_date ?? 'Not given'}</p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-5 rounded-xl bg-gray-50 p-4 text-sm">
                            <p className="flex justify-between gap-3 text-gray-600">
                                <span>
                                    {application.travelers} {application.travelers === 1 ? 'traveler' : 'travelers'} ×{' '}
                                    {formatPrice(application.unit_price)}
                                </span>
                                <span>{formatPrice(application.total)}</span>
                            </p>
                            <p className="mt-2 flex items-baseline justify-between gap-3 border-t border-gray-200 pt-2">
                                <span className="font-semibold text-ink">Total</span>
                                <span className="font-display text-xl font-bold text-ink">{formatPrice(application.total)}</span>
                            </p>
                        </div>

                        <div className="mt-5">
                            <p className="mb-2 text-xs font-semibold tracking-wide text-gray-500 uppercase">Documents you sent</p>
                            {documents.length === 0 ? (
                                <p className="text-sm text-gray-500">No documents were uploaded.</p>
                            ) : (
                                <ul className="space-y-2.5">
                                    {documents.map((document) => (
                                        <li key={document.title} className="rounded-xl border border-gray-200 p-3">
                                            <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                                                <CheckCircle2 className="size-4 text-brand-600" /> {document.title}
                                            </p>
                                            <ul className="mt-1.5 space-y-1 pl-6">
                                                {document.files.map((file, index) => (
                                                    <li key={index} className="flex items-center gap-1.5 truncate text-xs text-gray-500">
                                                        <FileText className="size-3.5 shrink-0" /> {file}
                                                    </li>
                                                ))}
                                            </ul>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        {application.visa_url && (
                            <a
                                href={application.visa_url}
                                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
                            >
                                <ExternalLink className="size-4" /> View the visa page
                            </a>
                        )}
                    </PanelCard>

                    <PanelCard title="Payment">
                        {paid ? (
                            <p className="text-sm text-gray-600">
                                <span className="font-semibold text-brand-700">{formatPrice(application.total)} paid</span> on{' '}
                                {application.paid_at}.
                            </p>
                        ) : application.can_pay ? (
                            <div className="space-y-3">
                                <p className="text-sm text-gray-600">
                                    Pay securely with SSLCommerz: cards, bKash, Nagad, Rocket or internet banking.
                                </p>
                                <PayNowButton url={application.pay_url} amount={application.total} className="w-full" />
                            </div>
                        ) : (
                            <p className="text-sm text-gray-600">Our visa team will contact you about payment.</p>
                        )}
                        <div className="mt-5 border-t border-gray-100 pt-4">
                            <p className="mb-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">Payment history</p>
                            <PaymentHistory payments={payments} />
                        </div>
                    </PanelCard>
                </div>
            </div>
        </>
    );
}

VisaApplicationDetails.layout = (page) => <UserLayout>{page}</UserLayout>;
