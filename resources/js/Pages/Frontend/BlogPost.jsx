import { Head, Link } from "@inertiajs/react";
import {
    ArrowLeft,
    ArrowRight,
    CalendarDays,
    Clock,
    Eye,
    Hash,
    MessageCircle,
    PencilLine,
} from "lucide-react";
import BlogSidebar from "@/Components/Blog/BlogSidebar";
import CommentSection from "@/Components/Blog/CommentSection";
import LikeButton from "@/Components/Blog/LikeButton";
import ShareButtons from "@/Components/Blog/ShareButtons";
import BlogCard from "@/Components/Cards/BlogCard";
import Container from "@/Components/Common/Container";
import PageHeader from "@/Components/Common/PageHeader";
import FrontendLayout from "@/Layouts/FrontendLayout";

const statusNotes = {
    draft: "This article is a draft. Only admins can see it.",
    scheduled:
        "This article is scheduled and is not public yet. Only admins can see it.",
};

function AuthorAvatar({ author }) {
    if (author.avatar) {
        return (
            <img
                src={author.avatar}
                alt=""
                className="size-11 rounded-full object-cover ring-2 ring-white"
            />
        );
    }

    return (
        <span className="grid size-11 place-items-center rounded-full bg-brand-600 font-bold text-white uppercase ring-2 ring-white">
            {author.name.charAt(0)}
        </span>
    );
}

function NeighbourLink({ post, direction }) {
    const isNext = direction === "next";

    return (
        <Link
            href={`/blog/${post.slug}`}
            className={`group flex flex-col rounded-2xl bg-white p-5 shadow-card ring-1 ring-black/5 transition-shadow hover:shadow-float ${isNext ? "items-end text-right sm:col-start-2" : ""}`}
        >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-gray-400 uppercase">
                {!isNext && <ArrowLeft className="size-3.5" />}
                {isNext ? "Next article" : "Previous article"}
                {isNext && <ArrowRight className="size-3.5" />}
            </span>
            <span className="mt-1.5 line-clamp-2 font-semibold text-ink transition-colors group-hover:text-brand-700">
                {post.title}
            </span>
        </Link>
    );
}

export default function BlogPost({
    post,
    comments,
    commentsCount,
    related,
    previous,
    next,
    editUrl,
    categories,
    recentPosts,
    popularTags,
}) {
    const description =
        post.excerpt || `${post.title} – travel stories and tips.`;

    return (
        <>
            <Head title={post.title}>
                <meta head-key="description" name="description" content={description} />
                <meta property="og:type" content="article" />
                <meta property="og:title" content={post.title} />
                <meta property="og:description" content={description} />
                <meta property="og:url" content={post.url} />
                {post.image && (
                    <meta property="og:image" content={post.image} />
                )}
            </Head>

            <PageHeader
                title={post.category?.name ?? "Travel Blog"}
                breadcrumbs={[
                    { label: "Blog", href: "/blog" },
                    { label: post.title },
                ]}
                image={post.image ?? undefined}
            />

            <section className="relative -mt-16 pb-16 lg:-mt-20 lg:pb-20">
                <Container>
                    {editUrl && (
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 text-sm shadow-card ring-1 ring-black/5">
                            <span className="text-gray-600">
                                {statusNotes[post.status] ??
                                    "You are viewing this article as an admin."}
                            </span>
                            <Link
                                href={editUrl}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 font-semibold text-white hover:bg-brand-700"
                            >
                                <PencilLine className="size-4" /> Edit article
                            </Link>
                        </div>
                    )}

                    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-10">
                        <div className="min-w-0">
                            <article className="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-black/5">
                                {post.image && (
                                    <img
                                        src={post.image}
                                        alt={post.title}
                                        className="aspect-[16/8] w-full bg-gray-100 object-cover"
                                    />
                                )}

                                <div className="p-6 sm:p-10 lg:p-12">
                                    {post.category && (
                                        <Link
                                            href={`/blog?category=${post.category.slug}`}
                                            className="inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-200 hover:bg-brand-100"
                                        >
                                            {post.category.name}
                                        </Link>
                                    )}
                                    <h1 className="mt-3 text-3xl leading-tight font-bold tracking-tight text-ink sm:text-4xl lg:text-[44px]">
                                        {post.title}
                                    </h1>

                                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-gray-100 pb-6 text-sm text-gray-500">
                                        <span className="flex items-center gap-3">
                                            <AuthorAvatar
                                                author={post.author}
                                            />
                                            <span>
                                                <span className="block font-semibold text-ink">
                                                    {post.author.name}
                                                </span>
                                                <span className="text-xs">
                                                    Author
                                                </span>
                                            </span>
                                        </span>
                                        {post.published_at_formatted && (
                                            <span className="flex items-center gap-1.5">
                                                <CalendarDays className="size-4" />
                                                <time
                                                    dateTime={post.published_at}
                                                >
                                                    {
                                                        post.published_at_formatted
                                                    }
                                                </time>
                                            </span>
                                        )}
                                        <span className="flex items-center gap-1.5">
                                            <Clock className="size-4" />{" "}
                                            {post.reading_minutes} min read
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Eye className="size-4" />{" "}
                                            {post.views.toLocaleString()} views
                                        </span>
                                        <a
                                            href="#comments"
                                            className="flex items-center gap-1.5 hover:text-brand-700"
                                        >
                                            <MessageCircle className="size-4" />{" "}
                                            {commentsCount}
                                        </a>
                                    </div>

                                    {post.excerpt && (
                                        <p className="mt-6 text-lg leading-relaxed text-gray-600">
                                            {post.excerpt}
                                        </p>
                                    )}

                                    <div
                                        className="blog-content mt-6"
                                        dangerouslySetInnerHTML={{
                                            __html: post.body_html,
                                        }}
                                    />

                                    {post.tags.length > 0 && (
                                        <div className="mt-8 flex flex-wrap gap-2">
                                            {post.tags.map((tag) => (
                                                <Link
                                                    key={tag}
                                                    href={`/blog?tag=${encodeURIComponent(tag)}`}
                                                    className="inline-flex items-center gap-1 rounded-full bg-gray-50 px-3 py-1.5 text-sm font-medium text-gray-700 ring-1 ring-gray-200 hover:text-brand-700 hover:ring-brand-300"
                                                >
                                                    <Hash className="size-3.5" />{" "}
                                                    {tag}
                                                </Link>
                                            ))}
                                        </div>
                                    )}

                                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-6">
                                        <LikeButton
                                            slug={post.slug}
                                            liked={post.liked}
                                            count={post.likes_count}
                                        />
                                        <ShareButtons
                                            url={post.url}
                                            title={post.title}
                                        />
                                    </div>
                                </div>
                            </article>

                            {(previous || next) && (
                                <nav
                                    aria-label="More articles"
                                    className="mt-6 grid gap-4 sm:grid-cols-2"
                                >
                                    {previous && (
                                        <NeighbourLink
                                            post={previous}
                                            direction="previous"
                                        />
                                    )}
                                    {next && (
                                        <NeighbourLink
                                            post={next}
                                            direction="next"
                                        />
                                    )}
                                </nav>
                            )}

                            <div className="mt-6">
                                <CommentSection
                                    slug={post.slug}
                                    comments={comments}
                                    count={commentsCount}
                                    allowComments={
                                        post.allow_comments &&
                                        post.status === "published"
                                    }
                                />
                            </div>
                        </div>

                        <aside aria-label="More from the blog">
                            <BlogSidebar
                                categories={categories}
                                recentPosts={recentPosts}
                                popularTags={popularTags}
                                currentCategory={post.category?.slug}
                            />
                        </aside>
                    </div>
                </Container>

                {related.length > 0 && (
                    <Container className="mt-14">
                        <div className="flex items-end justify-between gap-4">
                            <h2 className="text-2xl font-bold tracking-tight text-ink">
                                You may also like
                            </h2>
                            <Link
                                href="/blog"
                                className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800"
                            >
                                All articles <ArrowRight className="size-4" />
                            </Link>
                        </div>
                        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {related.map((item) => (
                                <BlogCard
                                    key={item.id}
                                    post={item}
                                    showExcerpt
                                />
                            ))}
                        </div>
                    </Container>
                )}
            </section>
        </>
    );
}

BlogPost.layout = (page) => <FrontendLayout>{page}</FrontendLayout>;
