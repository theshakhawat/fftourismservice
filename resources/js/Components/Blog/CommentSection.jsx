import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { BadgeCheck, Loader2, MessageCircle, MessageSquareOff, Reply, Send } from 'lucide-react';
import Alert from '@/Components/Common/Alert';
import FormField from '@/Components/Form/FormField';
import TextArea from '@/Components/Form/TextArea';
import TextInput from '@/Components/Form/TextInput';
import { cn } from '@/Utils/format';

const emptyComment = { name: '', email: '', body: '', website: '', parent_id: null };

/** Comment form; with a parentId it posts a reply instead. */
function CommentForm({ slug, parentId = null, onCancel, onPosted }) {
    const form = useForm({ ...emptyComment, parent_id: parentId });
    const [posted, setPosted] = useState(false);
    const idPrefix = parentId ? `reply-${parentId}` : 'comment';

    function submit(event) {
        event.preventDefault();
        setPosted(false);

        form.post(`/blog/${slug}/comments`, {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                form.clearErrors();
                setPosted(true);
                onPosted?.();
            },
        });
    }

    return (
        <form onSubmit={submit} className="space-y-4" noValidate>
            {posted && !parentId && <Alert>Thanks! Your comment was posted.</Alert>}

            <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Name" htmlFor={`${idPrefix}-name`} required error={form.errors.name}>
                    <TextInput
                        id={`${idPrefix}-name`}
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        autoComplete="name"
                        placeholder="Your name"
                        maxLength={100}
                        error={form.errors.name}
                    />
                </FormField>
                <FormField
                    label="Email"
                    htmlFor={`${idPrefix}-email`}
                    error={form.errors.email}
                    hint="Optional. It is never shown publicly."
                >
                    <TextInput
                        id={`${idPrefix}-email`}
                        type="email"
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                        autoComplete="email"
                        placeholder="you@example.com"
                        maxLength={255}
                        error={form.errors.email}
                    />
                </FormField>
            </div>

            <FormField label={parentId ? 'Reply' : 'Comment'} htmlFor={`${idPrefix}-body`} required error={form.errors.body || form.errors.parent_id}>
                <TextArea
                    id={`${idPrefix}-body`}
                    rows={parentId ? 3 : 5}
                    value={form.data.body}
                    onChange={(e) => form.setData('body', e.target.value)}
                    placeholder={parentId ? 'Write your reply...' : 'Share your thoughts or ask a question...'}
                    maxLength={2000}
                    error={form.errors.body}
                />
            </FormField>

            {/* Honeypot: people never see or fill this field. */}
            <div className="hidden" aria-hidden="true">
                <label htmlFor={`${idPrefix}-website`}>Website</label>
                <input
                    id={`${idPrefix}-website`}
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.data.website}
                    onChange={(e) => form.setData('website', e.target.value)}
                />
            </div>

            <div className="flex flex-wrap items-center gap-3">
                <button
                    type="submit"
                    disabled={form.processing}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 disabled:opacity-60"
                >
                    {form.processing ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                    {parentId ? 'Post reply' : 'Post comment'}
                </button>
                {onCancel && (
                    <button type="button" onClick={onCancel} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-500 hover:text-ink">
                        Cancel
                    </button>
                )}
            </div>
        </form>
    );
}

function Comment({ comment, isReply = false, onReply }) {
    return (
        <div className="flex gap-3 sm:gap-4">
            <span
                className={cn(
                    'grid shrink-0 place-items-center rounded-full font-bold uppercase',
                    isReply ? 'size-9 text-sm' : 'size-11',
                    comment.is_admin_reply ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-700',
                )}
                aria-hidden="true"
            >
                {comment.name.charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-semibold text-ink">{comment.name}</span>
                    {comment.is_admin_reply && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700 ring-1 ring-brand-200">
                            <BadgeCheck className="size-3.5" /> Team
                        </span>
                    )}
                    <time dateTime={comment.date_iso} className="text-xs text-gray-400">
                        {comment.date}
                    </time>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed break-words whitespace-pre-line text-gray-700">{comment.body}</p>
                {onReply && (
                    <button
                        type="button"
                        onClick={onReply}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800"
                    >
                        <Reply className="size-3.5" /> Reply
                    </button>
                )}
            </div>
        </div>
    );
}

/** Comments with one level of replies, and the form to join in. */
export default function CommentSection({ slug, comments, count, allowComments }) {
    const [replyingTo, setReplyingTo] = useState(null);

    return (
        <section id="comments" className="scroll-mt-28 rounded-2xl bg-white p-6 shadow-card ring-1 ring-black/5 sm:p-8">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
                <MessageCircle className="size-5 text-brand-600" />
                {count} {count === 1 ? 'Comment' : 'Comments'}
            </h2>

            {comments.length > 0 ? (
                <ul className="mt-6 divide-y divide-gray-100">
                    {comments.map((comment) => (
                        <li key={comment.id} className="py-5 first:pt-0">
                            <Comment
                                comment={comment}
                                onReply={allowComments ? () => setReplyingTo(replyingTo === comment.id ? null : comment.id) : null}
                            />

                            {(comment.replies.length > 0 || replyingTo === comment.id) && (
                                <div className="mt-4 ml-7 space-y-4 border-l-2 border-brand-100 pl-4 sm:ml-14 sm:pl-6">
                                    {comment.replies.map((reply) => (
                                        <Comment key={reply.id} comment={reply} isReply />
                                    ))}
                                    {replyingTo === comment.id && (
                                        <div className="rounded-xl bg-gray-50 p-4">
                                            <p className="mb-3 text-sm font-semibold text-ink">Reply to {comment.name}</p>
                                            <CommentForm
                                                slug={slug}
                                                parentId={comment.id}
                                                onCancel={() => setReplyingTo(null)}
                                                onPosted={() => setReplyingTo(null)}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            ) : (
                allowComments && <p className="mt-3 text-sm text-gray-500">No comments yet. Be the first to share your thoughts!</p>
            )}

            {allowComments ? (
                <div className="mt-8 border-t border-gray-100 pt-8">
                    <h3 className="text-lg font-bold text-ink">Leave a comment</h3>
                    <p className="mt-1 mb-5 text-sm text-gray-500">Required fields are marked *</p>
                    <CommentForm slug={slug} />
                </div>
            ) : (
                <div className="mt-6 flex items-center gap-3 rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
                    <MessageSquareOff className="size-5 shrink-0 text-gray-400" />
                    Comments are turned off for this article.
                </div>
            )}
        </section>
    );
}
