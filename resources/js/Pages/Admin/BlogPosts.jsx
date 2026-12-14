import { useEffect, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ExternalLink, Eye, Heart, ImageOff, MessageCircle, Newspaper, Pencil, Plus, Search, Star, Trash2, X } from 'lucide-react';
import ConfirmModal from '@/Components/Panel/ConfirmModal';
import FilterTabs from '@/Components/Panel/FilterTabs';
import PageTitle from '@/Components/Panel/PageTitle';
import Pagination from '@/Components/Panel/Pagination';
import AdminLayout from '@/Layouts/AdminLayout';
import { cn } from '@/Utils/format';

const statusStyles = {
    published: { label: 'Published', classes: 'bg-brand-50 text-brand-700 ring-brand-200' },
    scheduled: { label: 'Scheduled', classes: 'bg-sky-50 text-sky-700 ring-sky-200' },
    draft: { label: 'Draft', classes: 'bg-gray-100 text-gray-600 ring-gray-200' },
};

/** Query string for the list, leaving out the defaults. */
function query(filters) {
    return Object.fromEntries(
        Object.entries(filters).filter(([key, value]) => value && !(key === 'status' && value === 'all')),
    );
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
            router.get('/admin/posts', query({ ...filters, search: value }), {
                only: ['posts', 'filters'],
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
                placeholder="Search by title..."
                aria-label="Search articles"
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

function PostRow({ post, onDelete }) {
    const editHref = `/admin/posts/${post.id}/edit`;
    const status = statusStyles[post.status];

    return (
        <li className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:px-5">
            <Link href={editHref} className="block aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:w-36" tabIndex={-1} aria-hidden="true">
                {post.image ? (
                    <img src={post.image} alt="" loading="lazy" className="size-full object-cover" />
                ) : (
                    <div className="grid size-full place-items-center text-gray-300">
                        <ImageOff className="size-6" />
                    </div>
                )}
            </Link>

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1', status.classes)}>{status.label}</span>
                    {post.is_featured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                            <Star className="size-3 fill-current" /> Featured
                        </span>
                    )}
                    {post.category && <span className="text-xs font-medium text-gray-500">{post.category}</span>}
                </div>
                <h3 className="mt-1.5 font-semibold text-ink">
                    <Link href={editHref} className="line-clamp-2 transition-colors hover:text-brand-700">
                        {post.title}
                    </Link>
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                    {post.status === 'draft' ? 'Not published yet' : post.status === 'scheduled' ? `Goes live ${post.date}` : post.date}
                </p>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
                <dl className="flex gap-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1" title="Views">
                        <dt>
                            <Eye className="size-3.5" />
                            <span className="sr-only">Views</span>
                        </dt>
                        <dd className="tabular-nums">{post.views}</dd>
                    </div>
                    <div className="flex items-center gap-1" title="Likes">
                        <dt>
                            <Heart className="size-3.5" />
                            <span className="sr-only">Likes</span>
                        </dt>
                        <dd className="tabular-nums">{post.likes_count}</dd>
                    </div>
                    <div className="flex items-center gap-1" title="Comments">
                        <dt>
                            <MessageCircle className="size-3.5" />
                            <span className="sr-only">Comments</span>
                        </dt>
                        <dd className="tabular-nums">{post.comments_count}</dd>
                    </div>
                </dl>

                <div className="flex shrink-0 gap-1">
                    <a
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-ink"
                        aria-label={`View ${post.title} on the website`}
                        title={post.status === 'published' ? 'View on website' : 'Preview on website'}
                    >
                        <ExternalLink className="size-4" />
                    </a>
                    <Link
                        href={editHref}
                        className="grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-ink"
                        aria-label={`Edit ${post.title}`}
                        title="Edit"
                    >
                        <Pencil className="size-4" />
                    </Link>
                    <button
                        type="button"
                        onClick={() => onDelete(post)}
                        className="grid size-8 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete ${post.title}`}
                        title="Delete"
                    >
                        <Trash2 className="size-4" />
                    </button>
                </div>
            </div>
        </li>
    );
}

export default function BlogPosts({ posts, filters, counts }) {
    const [deleting, setDeleting] = useState(null);
    const [deleteProcessing, setDeleteProcessing] = useState(false);

    function confirmDelete() {
        router.delete(`/admin/posts/${deleting.id}`, {
            preserveScroll: true,
            onStart: () => setDeleteProcessing(true),
            onFinish: () => {
                setDeleteProcessing(false);
                setDeleting(null);
            },
        });
    }

    const tabs = ['all', 'published', 'scheduled', 'draft'].map((value) => ({
        value,
        label: value === 'all' ? 'All' : statusStyles[value].label,
        count: counts[value],
        href: `/admin/posts?${new URLSearchParams(query({ ...filters, status: value }))}`,
    }));

    const addButton = (
        <Link
            href="/admin/posts/create"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        >
            <Plus className="size-4" /> Write article
        </Link>
    );

    const filtered = Boolean(filters.search) || filters.status !== 'all';

    return (
        <>
            <Head title="Blog Posts" />

            <PageTitle title="Blog Posts" description="Write, schedule and manage the articles on your blog." actions={addButton} />

            <div className="mb-5 flex flex-col gap-3 border-b border-gray-200 sm:flex-row sm:items-end sm:justify-between">
                <FilterTabs tabs={tabs} active={filters.status} label="Filter articles by status" />
                <div className="pb-3">
                    <SearchBox filters={filters} />
                </div>
            </div>

            {posts.data.length === 0 ? (
                <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                    <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                        <Newspaper className="size-7" />
                    </span>
                    <h3 className="mt-4 font-semibold text-ink">{filtered ? 'No articles found' : 'No articles yet'}</h3>
                    <p className="mt-1 max-w-sm text-sm text-gray-500">
                        {filtered ? 'Try another title or status.' : 'Write your first travel story.'}
                    </p>
                    {!filtered && <div className="mt-5">{addButton}</div>}
                </div>
            ) : (
                <>
                    <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs">
                        {posts.data.map((post) => (
                            <PostRow key={post.id} post={post} onDelete={setDeleting} />
                        ))}
                    </ul>

                    <div className="mt-6">
                        <Pagination paginator={posts} label="articles" />
                    </div>
                </>
            )}

            <ConfirmModal
                open={Boolean(deleting)}
                onClose={() => setDeleting(null)}
                onConfirm={confirmDelete}
                processing={deleteProcessing}
                title="Delete article?"
                confirmLabel="Delete article"
            >
                {deleting && (
                    <p>
                        <span className="font-semibold text-ink">{deleting.title}</span>, its cover photo, comments and likes will be
                        removed permanently.
                    </p>
                )}
            </ConfirmModal>
        </>
    );
}

BlogPosts.layout = (page) => <AdminLayout>{page}</AdminLayout>;
