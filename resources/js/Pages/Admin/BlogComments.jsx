import { useEffect, useRef, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { BadgeCheck, ExternalLink, Eye, EyeOff, Mail, MessagesSquare, Reply, Search, Send, Trash2, X } from 'lucide-react';
import FormField from '@/Components/Form/FormField';
import SubmitButton from '@/Components/Form/SubmitButton';
import TextArea from '@/Components/Form/TextArea';
import ConfirmModal from '@/Components/Panel/ConfirmModal';
import FilterTabs from '@/Components/Panel/FilterTabs';
import Modal from '@/Components/Panel/Modal';
import PageTitle from '@/Components/Panel/PageTitle';
import Pagination from '@/Components/Panel/Pagination';
import AdminLayout from '@/Layouts/AdminLayout';
import { cn } from '@/Utils/format';

/** Query string for the list, leaving out the defaults. */
function query(filters) {
    return Object.fromEntries(Object.entries(filters).filter(([key, value]) => value && !(key === 'show' && value === 'all')));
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
            router.get('/admin/comments', query({ ...filters, search: value }), {
                only: ['comments', 'filters'],
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 300);

        return () => clearTimeout(timer);
        // Only the typed text should trigger a search.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value]);

    return (
        <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gray-400" />
            <input
                type="search"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Search name, email or text..."
                aria-label="Search comments"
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

function ReplyModal({ comment, onClose }) {
    const form = useForm({ body: '' });

    function close() {
        if (!form.processing) {
            form.reset();
            form.clearErrors();
            onClose();
        }
    }

    function submit(event) {
        event.preventDefault();

        form.post(`/admin/comments/${comment.id}/reply`, {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                onClose();
            },
        });
    }

    return (
        <Modal
            open={Boolean(comment)}
            onClose={close}
            title={comment ? `Reply to ${comment.name}` : 'Reply'}
            description="Your reply is shown under the comment with a Team badge."
            footer={
                <>
                    <button
                        type="button"
                        onClick={close}
                        className="rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-100"
                    >
                        Cancel
                    </button>
                    <SubmitButton form="comment-reply-form" processing={form.processing} processingLabel="Posting..." icon={Send} className="w-auto px-5 py-2.5">
                        Post reply
                    </SubmitButton>
                </>
            }
        >
            {comment && (
                <form id="comment-reply-form" onSubmit={submit} className="space-y-4" noValidate>
                    <blockquote className="rounded-xl bg-gray-50 p-3 text-sm whitespace-pre-line text-gray-600">{comment.body}</blockquote>
                    <FormField label="Your reply" htmlFor="reply-body" required error={form.errors.body}>
                        <TextArea
                            id="reply-body"
                            rows={4}
                            value={form.data.body}
                            onChange={(e) => {
                                form.setData('body', e.target.value);
                                form.clearErrors('body');
                            }}
                            maxLength={2000}
                            autoFocus
                            error={form.errors.body}
                        />
                    </FormField>
                </form>
            )}
        </Modal>
    );
}

function CommentRow({ comment, onReply, onDelete }) {
    function toggleVisibility() {
        router.patch(`/admin/comments/${comment.id}`, { is_visible: !comment.is_visible }, { preserveScroll: true });
    }

    const iconButton = 'grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-ink';

    return (
        <li className={cn('flex gap-4 p-4 sm:px-5', !comment.is_visible && 'bg-gray-50/80')}>
            <span
                className={cn(
                    'grid size-10 shrink-0 place-items-center rounded-full font-bold uppercase',
                    comment.is_admin_reply ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-700',
                )}
                aria-hidden="true"
            >
                {comment.name.charAt(0)}
            </span>

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                    <span className="font-semibold text-ink">{comment.name}</span>
                    {comment.is_admin_reply && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-200">
                            <BadgeCheck className="size-3" /> Team
                        </span>
                    )}
                    {!comment.is_visible && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-gray-200 px-2 py-0.5 text-[11px] font-semibold text-gray-600">
                            <EyeOff className="size-3" /> Hidden
                        </span>
                    )}
                    {comment.email && (
                        <a href={`mailto:${comment.email}`} className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-brand-700">
                            <Mail className="size-3" /> {comment.email}
                        </a>
                    )}
                    <span className="text-xs text-gray-400" title={comment.date_full}>
                        {comment.date}
                    </span>
                </div>

                <p className="mt-1 text-xs text-gray-500">
                    {comment.reply_to ? `Replied to ${comment.reply_to} on ` : 'On '}
                    {comment.post ? (
                        <a href={comment.post.url} target="_blank" rel="noreferrer" className="font-medium text-brand-700 hover:underline">
                            {comment.post.title}
                        </a>
                    ) : (
                        'a deleted article'
                    )}
                </p>

                <p className="mt-2 text-sm leading-relaxed break-words whitespace-pre-line text-gray-700">{comment.body}</p>
            </div>

            <div className="flex shrink-0 flex-col gap-1 sm:flex-row sm:items-start">
                {!comment.is_admin_reply && (
                    <button type="button" onClick={() => onReply(comment)} className={iconButton} aria-label={`Reply to ${comment.name}`} title="Reply">
                        <Reply className="size-4" />
                    </button>
                )}
                <button
                    type="button"
                    onClick={toggleVisibility}
                    className={iconButton}
                    aria-label={comment.is_visible ? 'Hide from website' : 'Show on website'}
                    title={comment.is_visible ? 'Hide from website' : 'Show on website'}
                >
                    {comment.is_visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
                {comment.post && (
                    <a
                        href={`${comment.post.url}#comments`}
                        target="_blank"
                        rel="noreferrer"
                        className={cn(iconButton, 'hidden sm:grid')}
                        aria-label="View on website"
                        title="View on website"
                    >
                        <ExternalLink className="size-4" />
                    </a>
                )}
                <button
                    type="button"
                    onClick={() => onDelete(comment)}
                    className="grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
                    aria-label={`Delete comment by ${comment.name}`}
                    title="Delete"
                >
                    <Trash2 className="size-4" />
                </button>
            </div>
        </li>
    );
}

export default function BlogComments({ comments, filters, counts }) {
    const [replying, setReplying] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [deleteProcessing, setDeleteProcessing] = useState(false);

    function confirmDelete() {
        router.delete(`/admin/comments/${deleting.id}`, {
            preserveScroll: true,
            onStart: () => setDeleteProcessing(true),
            onFinish: () => {
                setDeleteProcessing(false);
                setDeleting(null);
            },
        });
    }

    const tabs = [
        { value: 'all', label: 'All' },
        { value: 'visible', label: 'Shown' },
        { value: 'hidden', label: 'Hidden' },
    ].map((tab) => ({
        ...tab,
        count: counts[tab.value],
        href: `/admin/comments?${new URLSearchParams(query({ ...filters, show: tab.value }))}`,
    }));

    const filtered = Boolean(filters.search) || filters.show !== 'all';

    return (
        <>
            <Head title="Comments" />

            <PageTitle title="Comments" description="Reply to readers, hide unwanted comments or delete spam." />

            <div className="mb-5 flex flex-col gap-3 border-b border-gray-200 sm:flex-row sm:items-end sm:justify-between">
                <FilterTabs tabs={tabs} active={filters.show} label="Filter comments" />
                <div className="pb-3">
                    <SearchBox filters={filters} />
                </div>
            </div>

            {comments.data.length === 0 ? (
                <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                    <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                        <MessagesSquare className="size-7" />
                    </span>
                    <h3 className="mt-4 font-semibold text-ink">{filtered ? 'No comments found' : 'No comments yet'}</h3>
                    <p className="mt-1 max-w-sm text-sm text-gray-500">
                        {filtered ? 'Try other words or another tab.' : 'Comments from readers will show up here.'}
                    </p>
                </div>
            ) : (
                <>
                    <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs">
                        {comments.data.map((comment) => (
                            <CommentRow key={comment.id} comment={comment} onReply={setReplying} onDelete={setDeleting} />
                        ))}
                    </ul>
                    <div className="mt-6">
                        <Pagination paginator={comments} label="comments" />
                    </div>
                </>
            )}

            <ReplyModal comment={replying} onClose={() => setReplying(null)} />

            <ConfirmModal
                open={Boolean(deleting)}
                onClose={() => setDeleting(null)}
                onConfirm={confirmDelete}
                processing={deleteProcessing}
                title="Delete comment?"
                confirmLabel="Delete comment"
            >
                {deleting && (
                    <p>
                        The comment by <span className="font-semibold text-ink">{deleting.name}</span>
                        {deleting.reply_to ? '' : ' and all replies to it'} will be removed permanently. To keep it but take it off the
                        website, hide it instead.
                    </p>
                )}
            </ConfirmModal>
        </>
    );
}

BlogComments.layout = (page) => <AdminLayout>{page}</AdminLayout>;
