import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, CalendarDays, Clock, Hash, Newspaper, Search, X } from 'lucide-react';
import BlogCard from '@/Components/Cards/BlogCard';
import Container from '@/Components/Common/Container';
import PageHeader from '@/Components/Common/PageHeader';
import Pagination from '@/Components/Panel/Pagination';
import FrontendLayout from '@/Layouts/FrontendLayout';
import { cn } from '@/Utils/format';

/** Query string for the blog, leaving out empty filters. */
function query(filters) {
    return Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
}

function FeaturedPost({ post }) {
    return (
        <Link
            href={`/blog/${post.slug}`}
            className="group mt-8 grid overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-black/5 transition-shadow hover:shadow-float lg:grid-cols-2"
        >
            <div className="relative aspect-[16/10] overflow-hidden bg-gray-200 lg:aspect-auto lg:min-h-80">
                {post.image && (
                    <img
                        src={post.image}
                        alt={post.title}
                        className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                )}
                <span className="absolute top-4 left-4 rounded-full bg-white px-3 py-1 text-xs font-bold tracking-wide text-brand-700 uppercase shadow-sm">
                    Featured
                </span>
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
                {post.category && <p className="text-sm font-semibold text-brand-700">{post.category.name}</p>}
                <h2 className="mt-2 text-2xl leading-tight font-bold text-ink transition-colors group-hover:text-brand-700 sm:text-3xl">
                    {post.title}
                </h2>
                {post.excerpt && <p className="mt-3 leading-relaxed text-gray-600">{post.excerpt}</p>}
                <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1.5">
                        <CalendarDays className="size-4" /> {post.published_at_formatted}
                    </span>
                    <span className="flex items-center gap-1.5">
                        <Clock className="size-4" /> {post.reading_minutes} min read
                    </span>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                    Read article <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
            </div>
        </Link>
    );
}

export default function Blog({ posts, featured, categories, tags, filters }) {
    const [search, setSearch] = useState(filters.search);
    const filtered = Boolean(filters.search || filters.category || filters.tag);

    function visit(next) {
        router.get('/blog', query({ ...filters, ...next }), { preserveState: true, preserveScroll: true });
    }

    function submit(event) {
        event.preventDefault();
        visit({ search: search.trim() });
    }

    function clear() {
        setSearch('');
        router.get('/blog', {}, { preserveScroll: true });
    }

    const chip = (active) =>
        cn(
            'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors',
            active ? 'bg-brand-600 text-white shadow-sm' : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-brand-50 hover:text-brand-700',
        );

    return (
        <>
            <Head title="Travel Blog">
                <meta head-key="description" name="description" content="Travel tips, destination guides and stories to inspire your next trip." />
            </Head>

            <PageHeader
                title="Travel Blog"
                description="Tips, destination guides and stories to inspire your next journey."
                breadcrumbs={[{ label: 'Blog' }]}
            />

            <section className="relative -mt-16 pb-16 lg:-mt-20 lg:pb-20">
                <Container>
                    <div className="rounded-2xl bg-white p-4 shadow-card ring-1 ring-black/5 sm:p-5">
                        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row" role="search">
                            <div className="relative flex-1">
                                <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search articles..."
                                    aria-label="Search articles"
                                    maxLength={100}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pr-4 pl-11 text-sm text-ink placeholder:text-gray-400 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
                                />
                            </div>
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
                            >
                                <Search className="size-4" /> Search
                            </button>
                        </form>

                        {(categories.length > 0 || filtered) && (
                            <div className="mt-4 flex flex-wrap items-center gap-2">
                                <button type="button" onClick={() => visit({ category: '' })} className={chip(!filters.category)}>
                                    All articles
                                </button>
                                {categories.map((category) => (
                                    <button
                                        key={category.slug}
                                        type="button"
                                        onClick={() => visit({ category: category.slug })}
                                        className={chip(filters.category === category.slug)}
                                        aria-pressed={filters.category === category.slug}
                                    >
                                        {category.name}
                                        <span className="text-xs opacity-70">{category.count}</span>
                                    </button>
                                ))}
                                {filters.tag && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 py-2 pr-2 pl-3 text-sm font-semibold text-brand-700 ring-1 ring-brand-200">
                                        <Hash className="size-3.5" /> {filters.tag}
                                        <button
                                            type="button"
                                            onClick={() => visit({ tag: '' })}
                                            className="grid size-5 place-items-center rounded-full hover:bg-brand-100"
                                            aria-label="Remove tag filter"
                                        >
                                            <X className="size-3.5" />
                                        </button>
                                    </span>
                                )}
                                {filtered && (
                                    <button
                                        type="button"
                                        onClick={clear}
                                        className="ml-auto inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-gray-500 hover:text-ink"
                                    >
                                        <X className="size-4" /> Clear filters
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    {featured && <FeaturedPost post={featured} />}

                    {posts.data.length === 0 && !featured ? (
                        <div className="mt-8 flex flex-col items-center rounded-2xl bg-white px-6 py-16 text-center shadow-card ring-1 ring-black/5">
                            <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                                <Newspaper className="size-7" />
                            </span>
                            <h2 className="mt-4 text-lg font-semibold text-ink">
                                {filtered ? 'No articles match your search' : 'Articles are coming soon'}
                            </h2>
                            <p className="mt-1 max-w-sm text-sm text-gray-500">
                                {filtered ? 'Try other words or another category.' : "We're writing new travel stories. Please check back soon."}
                            </p>
                            {filtered && (
                                <button
                                    type="button"
                                    onClick={clear}
                                    className="mt-5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                                >
                                    Show all articles
                                </button>
                            )}
                        </div>
                    ) : (
                        posts.data.length > 0 && (
                            <>
                                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                    {posts.data.map((post) => (
                                        <BlogCard key={post.id} post={post} showExcerpt />
                                    ))}
                                </div>
                                <div className="mt-10">
                                    <Pagination paginator={posts} label="articles" tone="brand" preserveScroll={false} />
                                </div>
                            </>
                        )
                    )}

                    {tags.length > 0 && (
                        <div className="mt-12 rounded-2xl bg-brand-50/60 p-6 ring-1 ring-brand-100">
                            <h2 className="font-semibold text-ink">Popular topics</h2>
                            <div className="mt-3 flex flex-wrap gap-2">
                                {tags.map((tag) => (
                                    <button
                                        key={tag}
                                        type="button"
                                        onClick={() => visit({ tag })}
                                        className={cn(
                                            'inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                                            filters.tag === tag
                                                ? 'bg-brand-600 text-white'
                                                : 'bg-white text-gray-700 ring-1 ring-gray-200 hover:text-brand-700 hover:ring-brand-300',
                                        )}
                                    >
                                        <Hash className="size-3.5" /> {tag}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </Container>
            </section>
        </>
    );
}

Blog.layout = (page) => <FrontendLayout>{page}</FrontendLayout>;
