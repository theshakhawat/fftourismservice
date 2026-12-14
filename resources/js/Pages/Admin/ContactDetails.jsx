import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, ChevronLeft, ChevronRight, Clock, Globe, Mail, MailOpen, Phone, Reply, Tag, Trash2 } from 'lucide-react';
import Avatar from '@/Components/Panel/Avatar';
import ConfirmModal from '@/Components/Panel/ConfirmModal';
import PanelCard from '@/Components/Panel/PanelCard';
import AdminLayout from '@/Layouts/AdminLayout';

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

function NavArrow({ id, label, icon: Icon }) {
    const classes = 'grid size-9 place-items-center rounded-lg ring-1 transition-colors';

    return id ? (
        <Link
            href={`/admin/contacts/${id}`}
            className={`${classes} text-gray-600 ring-gray-200 hover:bg-gray-50 hover:text-ink`}
            aria-label={label}
            title={label}
        >
            <Icon className="size-4" />
        </Link>
    ) : (
        <span className={`${classes} text-gray-300 ring-gray-100`} aria-hidden="true">
            <Icon className="size-4" />
        </span>
    );
}

export default function ContactDetails({ message, newerId, olderId }) {
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const replyHref = `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`;

    function markUnread() {
        router.patch(`/admin/contacts/${message.id}`, { is_read: false });
    }

    function destroy() {
        router.delete(`/admin/contacts/${message.id}`, {
            onStart: () => setDeleting(true),
            onFinish: () => setDeleting(false),
        });
    }

    return (
        <>
            <Head title={`Message from ${message.name}`} />

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <Link
                    href="/admin/contacts"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 transition-colors hover:text-ink"
                >
                    <ArrowLeft className="size-4" /> Back to contacts
                </Link>
                <div className="flex items-center gap-2">
                    <NavArrow id={newerId} label="Newer message" icon={ChevronLeft} />
                    <NavArrow id={olderId} label="Older message" icon={ChevronRight} />
                </div>
            </div>

            <div className="grid gap-5 xl:grid-cols-3">
                <PanelCard className="xl:col-span-2" bodyClassName="p-0 sm:p-0">
                    <div className="flex flex-wrap items-start gap-4 border-b border-gray-100 p-5 sm:p-6">
                        <Avatar name={message.name} className="size-12 text-sm" />
                        <div className="min-w-0 flex-1">
                            <h1 className="font-display text-xl font-bold text-ink">{message.name}</h1>
                            <p className="text-sm text-gray-500">
                                {message.email}
                                {message.phone && <span> · {message.phone}</span>}
                            </p>
                        </div>
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700">
                            {message.subject}
                        </span>
                    </div>

                    <div className="p-5 sm:p-6">
                        <p className="mb-3 text-xs text-gray-400">{message.received_at}</p>
                        <p className="text-[15px] leading-relaxed whitespace-pre-line text-gray-700">{message.body}</p>
                    </div>

                    <div className="flex flex-wrap gap-2.5 rounded-b-2xl border-t border-gray-100 bg-gray-50/60 p-4 sm:px-6">
                        <a
                            href={replyHref}
                            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
                        >
                            <Reply className="size-4" /> Reply by email
                        </a>
                        {message.phone && (
                            <a
                                href={`tel:${message.phone.replace(/[^\d+]/g, '')}`}
                                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50"
                            >
                                <Phone className="size-4" /> Call
                            </a>
                        )}
                        <button
                            type="button"
                            onClick={markUnread}
                            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50"
                        >
                            <MailOpen className="size-4" /> Mark as unread
                        </button>
                        <button
                            type="button"
                            onClick={() => setConfirmDelete(true)}
                            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 sm:ml-auto"
                        >
                            <Trash2 className="size-4" /> Delete
                        </button>
                    </div>
                </PanelCard>

                <PanelCard title="Details">
                    <dl className="-my-3 divide-y divide-gray-100">
                        <Detail icon={Mail} label="Email">
                            <a href={replyHref} className="text-brand-700 hover:underline">
                                {message.email}
                            </a>
                        </Detail>
                        <Detail icon={Phone} label="Phone">
                            {message.phone || <span className="text-gray-400">Not given</span>}
                        </Detail>
                        <Detail icon={Tag} label="Subject">
                            {message.subject}
                        </Detail>
                        <Detail icon={Clock} label="Received">
                            {message.received_at} <span className="text-gray-400">({message.received})</span>
                        </Detail>
                        {message.ip_address && (
                            <Detail icon={Globe} label="Sent from IP">
                                <span className="font-mono text-xs">{message.ip_address}</span>
                            </Detail>
                        )}
                    </dl>
                </PanelCard>
            </div>

            <ConfirmModal
                open={confirmDelete}
                onClose={() => setConfirmDelete(false)}
                onConfirm={destroy}
                processing={deleting}
                title="Delete this message?"
                confirmLabel="Delete message"
            >
                The message from <span className="font-semibold text-ink">{message.name}</span> will be removed permanently.
            </ConfirmModal>
        </>
    );
}

ContactDetails.layout = (page) => <AdminLayout>{page}</AdminLayout>;
