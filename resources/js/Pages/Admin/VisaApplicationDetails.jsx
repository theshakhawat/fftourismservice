import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    Clock,
    Download,
    ExternalLink,
    Eye,
    FileText,
    Globe,
    Loader,
    Mail,
    Pencil,
    Phone,
    RotateCcw,
    Stamp,
    Trash2,
    UserRound,
    Users,
    XCircle,
} from 'lucide-react';
import VisaApplicationStatusBadge from '@/Components/Admin/VisaApplicationStatusBadge';
import PaymentBadge from '@/Components/Payment/PaymentBadge';
import PaymentHistory from '@/Components/Payment/PaymentHistory';
import Avatar from '@/Components/Panel/Avatar';
import ConfirmModal from '@/Components/Panel/ConfirmModal';
import PanelCard from '@/Components/Panel/PanelCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { cn, formatPrice } from '@/Utils/format';

function Detail({ icon: Icon, label, children }) {
    return (
        <div className="flex gap-3 py-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-gray-50 text-gray-500 ring-1 ring-gray-200/70">
                <Icon className="size-4" />
            </span>
            <div className="min-w-0">
                <dt className="text-xs text-gray-500">{label}</dt>
                <dd className="mt-0.5 text-sm font-medium break-words text-ink">{children}</dd>
            </div>
        </div>
    );
}

function formatFileSize(bytes) {
    if (bytes < 1024 * 1024) {
        return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** One document the visa asks for, with the files the traveler uploaded for it. */
function DocumentGroup({ document }) {
    const uploaded = document.files.length > 0;

    return (
        <li className="py-4 first:pt-0 last:pb-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 font-semibold text-ink">
                    {uploaded ? (
                        <CheckCircle2 className="size-5 shrink-0 text-brand-600" />
                    ) : document.optional ? (
                        <FileText className="size-5 shrink-0 text-gray-300" />
                    ) : (
                        <AlertCircle className="size-5 shrink-0 text-red-500" />
                    )}
                    {document.title}
                    {document.optional && (
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-500">Optional</span>
                    )}
                </p>
                <span
                    className={cn(
                        'text-xs font-medium',
                        uploaded ? 'text-brand-700' : document.optional ? 'text-gray-400' : 'text-red-600',
                    )}
                >
                    {uploaded
                        ? `${document.files.length} ${document.files.length === 1 ? 'file' : 'files'} uploaded`
                        : document.optional
                          ? 'Skipped'
                          : 'Missing'}
                </span>
            </div>

            {uploaded && (
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {document.files.map((file) => (
                        <li key={file.id} className="flex items-center gap-3 rounded-xl border border-gray-200 p-2.5">
                            <a
                                href={file.url}
                                target="_blank"
                                rel="noreferrer"
                                className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-gray-50 ring-1 ring-gray-200/70"
                                aria-label={`Open ${file.name}`}
                            >
                                {file.is_image ? (
                                    <img src={file.url} alt="" className="size-full object-cover" loading="lazy" />
                                ) : (
                                    <FileText className="size-5 text-gray-400" />
                                )}
                            </a>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-ink" title={file.name}>
                                    {file.name}
                                </p>
                                <p className="text-xs text-gray-400">{formatFileSize(file.size)}</p>
                            </div>
                            <a
                                href={file.url}
                                target="_blank"
                                rel="noreferrer"
                                className="grid size-8 shrink-0 place-items-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-ink"
                                aria-label={`View ${file.name}`}
                                title="View"
                            >
                                <Eye className="size-4" />
                            </a>
                            <a
                                href={`${file.url}?download=1`}
                                className="grid size-8 shrink-0 place-items-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-ink"
                                aria-label={`Download ${file.name}`}
                                title="Download"
                            >
                                <Download className="size-4" />
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </li>
    );
}

export default function VisaApplicationDetails({ application, documents, payments }) {
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [updating, setUpdating] = useState(null);

    const fileCount = documents.reduce((total, document) => total + document.files.length, 0);
    const missing = documents.filter((document) => !document.optional && document.files.length === 0).length;
    const mailHref = `mailto:${application.email}?subject=${encodeURIComponent(`Your visa application ${application.reference}: ${application.visa}`)}`;
    const phoneHref = `tel:${application.phone.replace(/[^\d+]/g, '')}`;

    function setStatus(status) {
        router.patch(
            `/admin/visa-applications/${application.id}`,
            { status },
            {
                preserveScroll: true,
                onStart: () => setUpdating(status),
                onFinish: () => setUpdating(null),
            },
        );
    }

    function destroy() {
        router.delete(`/admin/visa-applications/${application.id}`, {
            onStart: () => setDeleting(true),
            onFinish: () => setDeleting(false),
        });
    }

    const secondaryButton =
        'inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50 disabled:opacity-60';
    const primaryButton =
        'inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 disabled:opacity-60';

    return (
        <>
            <Head title={`Visa application ${application.reference}`} />

            <Link
                href="/admin/visa-applications"
                className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 transition-colors hover:text-ink"
            >
                <ArrowLeft className="size-4" /> Back to visa applications
            </Link>

            <div className="grid gap-5 xl:grid-cols-3">
                <PanelCard className="xl:col-span-2" bodyClassName="p-0 sm:p-0">
                    <div className="flex flex-wrap items-start gap-4 border-b border-gray-100 p-5 sm:p-6">
                        <div className="min-w-0 flex-1">
                            <p className="font-mono text-xs text-gray-400">{application.reference}</p>
                            <h1 className="mt-1 font-display text-xl font-bold text-ink">{application.visa}</h1>
                            <p className="mt-1 text-sm text-gray-500">Applied {application.received_at}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <VisaApplicationStatusBadge status={application.status} label={application.status_label} className="text-sm" />
                            <PaymentBadge paid={application.paid_at !== null} className="text-sm" />
                        </div>
                    </div>

                    <div className="space-y-5 p-5 sm:p-6">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-4">
                                <CalendarDays className="size-5 shrink-0 text-brand-600" />
                                <div>
                                    <p className="text-xs text-gray-500">Planned travel date</p>
                                    <p className="font-semibold text-ink">{application.travel_date ?? 'Not given'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-4">
                                <Users className="size-5 shrink-0 text-brand-600" />
                                <div>
                                    <p className="text-xs text-gray-500">Travelers</p>
                                    <p className="font-semibold text-ink">{application.travelers}</p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                                <h2 className="font-display text-lg font-bold text-ink">Documents</h2>
                                <p className="text-sm text-gray-500">
                                    {fileCount} {fileCount === 1 ? 'file' : 'files'}
                                    {missing > 0 && (
                                        <span className="ml-2 font-semibold text-red-600">· {missing} required missing</span>
                                    )}
                                </p>
                            </div>
                            {documents.length === 0 ? (
                                <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
                                    This visa did not ask for any documents when the traveler applied.
                                </p>
                            ) : (
                                <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200 p-4">
                                    {documents.map((document) => (
                                        <DocumentGroup key={document.title} document={document} />
                                    ))}
                                </ul>
                            )}
                        </div>

                        {application.message && (
                            <div>
                                <p className="mb-1.5 text-xs font-semibold tracking-wide text-gray-500 uppercase">Message from the traveler</p>
                                <p className="rounded-xl bg-gray-50 p-4 text-[15px] leading-relaxed whitespace-pre-line text-gray-700">
                                    {application.message}
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-2.5 rounded-b-2xl border-t border-gray-100 bg-gray-50/60 p-4 sm:px-6">
                        {application.status === 'pending' && (
                            <button type="button" onClick={() => setStatus('processing')} disabled={updating !== null} className={primaryButton}>
                                <Loader className="size-4" /> {updating === 'processing' ? 'Saving...' : 'Start processing'}
                            </button>
                        )}
                        {application.status !== 'approved' && (
                            <button
                                type="button"
                                onClick={() => setStatus('approved')}
                                disabled={updating !== null}
                                className={application.status === 'pending' ? secondaryButton : primaryButton}
                            >
                                <CheckCircle2 className="size-4" /> {updating === 'approved' ? 'Saving...' : 'Mark approved'}
                            </button>
                        )}
                        {application.status !== 'rejected' && (
                            <button type="button" onClick={() => setStatus('rejected')} disabled={updating !== null} className={secondaryButton}>
                                <XCircle className="size-4" /> {updating === 'rejected' ? 'Saving...' : 'Mark rejected'}
                            </button>
                        )}
                        {application.status !== 'pending' && (
                            <button type="button" onClick={() => setStatus('pending')} disabled={updating !== null} className={secondaryButton}>
                                <RotateCcw className="size-4" /> Back to new
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => setConfirmDelete(true)}
                            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 sm:ml-auto"
                        >
                            <Trash2 className="size-4" /> Delete
                        </button>
                    </div>
                </PanelCard>

                <div className="space-y-5">
                    <PanelCard title="Applicant">
                        <div className="mb-3 flex items-center gap-3">
                            <Avatar name={application.name} className="size-11 text-xs" />
                            <div className="min-w-0">
                                <p className="truncate font-semibold text-ink">{application.name}</p>
                                <p className="text-xs text-gray-500">
                                    {application.has_account ? 'Has an account on the website' : 'Applied as a guest'}
                                </p>
                            </div>
                        </div>
                        <dl className="divide-y divide-gray-100">
                            <Detail icon={Phone} label="Phone">
                                <a href={phoneHref} className="text-brand-700 hover:underline">
                                    {application.phone}
                                </a>
                            </Detail>
                            <Detail icon={Mail} label="Email">
                                <a href={mailHref} className="text-brand-700 hover:underline">
                                    {application.email}
                                </a>
                            </Detail>
                            <Detail icon={Clock} label="Received">
                                {application.received}
                            </Detail>
                            {application.ip_address && (
                                <Detail icon={Globe} label="Sent from IP">
                                    <span className="font-mono text-xs">{application.ip_address}</span>
                                </Detail>
                            )}
                        </dl>
                        <div className="mt-4 grid grid-cols-2 gap-2.5">
                            <a href={phoneHref} className={`${secondaryButton} justify-center`}>
                                <Phone className="size-4" /> Call
                            </a>
                            <a href={mailHref} className={`${secondaryButton} justify-center`}>
                                <Mail className="size-4" /> Email
                            </a>
                        </div>
                        {application.traveler_url && (
                            <Link href={application.traveler_url} className={`${secondaryButton} mt-2.5 w-full justify-center`}>
                                <UserRound className="size-4" /> View traveler profile
                            </Link>
                        )}
                    </PanelCard>

                    <PanelCard title="Online payment">
                        <p className="mb-4 flex justify-between gap-3 text-sm text-gray-600">
                            <span>
                                {application.travelers} × {formatPrice(application.unit_price)}
                            </span>
                            <span className="font-semibold text-ink">{formatPrice(application.total)}</span>
                        </p>
                        {application.paid_at && (
                            <p className="mb-4 text-sm text-gray-600">
                                <span className="font-semibold text-brand-700">Paid</span> on {application.paid_at}.
                            </p>
                        )}
                        <PaymentHistory payments={payments} showDetails />
                    </PanelCard>

                    <PanelCard title="Visa">
                        <p className="flex items-start gap-2 font-semibold text-ink">
                            <Stamp className="mt-0.5 size-4 shrink-0 text-gray-400" /> {application.visa}
                        </p>
                        {application.visa_url ? (
                            <div className="mt-4 flex flex-wrap gap-2.5">
                                <a href={application.visa_url} target="_blank" rel="noreferrer" className={secondaryButton}>
                                    <ExternalLink className="size-4" /> View page
                                </a>
                                <Link href={application.visa_edit_url} className={secondaryButton}>
                                    <Pencil className="size-4" /> Edit visa
                                </Link>
                            </div>
                        ) : (
                            <p className="mt-2 text-sm text-gray-500">This visa has since been deleted.</p>
                        )}
                    </PanelCard>
                </div>
            </div>

            <ConfirmModal
                open={confirmDelete}
                onClose={() => setConfirmDelete(false)}
                onConfirm={destroy}
                processing={deleting}
                title="Delete visa application?"
                confirmLabel="Delete application"
            >
                <p>
                    Application <span className="font-mono font-semibold text-ink">{application.reference}</span> from{' '}
                    <span className="font-semibold text-ink">{application.name}</span> and all {fileCount} uploaded{' '}
                    {fileCount === 1 ? 'file' : 'files'} will be removed permanently.
                </p>
            </ConfirmModal>
        </>
    );
}

VisaApplicationDetails.layout = (page) => <AdminLayout>{page}</AdminLayout>;
