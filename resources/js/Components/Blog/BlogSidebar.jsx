import { useState } from "react";
import { Link, router } from "@inertiajs/react";
import { ChevronRight, Hash, ImageOff, Search } from "lucide-react";

function Widget({ title, children }) {
    return (
        <section className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-black/5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-ink">
                <span
                    className="h-5 w-1 rounded-full bg-brand-600"
                    aria-hidden="true"
                />
                {title}
            </h2>
            {children}
        </section>
    );
}

/** Search, categories, recent articles and tags beside a blog post. */
export default function BlogSidebar({
    categories,
    recentPosts,
    popularTags,
    currentCategory,
}) {
    const [search, setSearch] = useState("");

    function submit(event) {
        event.preventDefault();

        if (search.trim()) {
            router.get("/blog", { search: search.trim() });
        }
    }

    return (
        <div className="space-y-6 lg:sticky lg:top-24">
            <Widget title="Search">
                <form onSubmit={submit} role="search" className="relative">
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search articles..."
                        aria-label="Search articles"
                        maxLength={100}
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pr-12 pl-4 text-sm text-ink placeholder:text-gray-400 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
                    />
                    <button
                        type="submit"
                        className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 place-items-center rounded-lg bg-brand-600 text-white hover:bg-brand-700"
                        aria-label="Search"
                    >
                        <Search className="size-4" />
                    </button>
                </form>
            </Widget>

            {categories.length > 0 && (
                <Widget title="Categories">
                    <ul className="space-y-1">
                        {categories.map((category) => (
                            <li key={category.slug}>
                                <Link
                                    href={`/blog?category=${category.slug}`}
                                    className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                                        currentCategory === category.slug
                                            ? "bg-brand-50 text-brand-700"
                                            : "text-gray-700 hover:bg-gray-50 hover:text-brand-700"
                                    }`}
                                >
                                    <span className="flex items-center gap-2">
                                        <ChevronRight className="size-4 text-brand-500 transition-transform group-hover:translate-x-0.5" />
                                        {category.name}
                                    </span>
                                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500 tabular-nums">
                                        {category.count}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </Widget>
            )}

            {recentPosts.length > 0 && (
                <Widget title="Recent articles">
                    <ul className="space-y-4">
                        {recentPosts.map((recent) => (
                            <li key={recent.slug}>
                                <Link
                                    href={`/blog/${recent.slug}`}
                                    className="group flex items-center gap-3"
                                >
                                    <span className="size-16 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                                        {recent.image ? (
                                            <img
                                                src={recent.image}
                                                alt=""
                                                loading="lazy"
                                                className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                        ) : (
                                            <span className="grid size-full place-items-center text-gray-300">
                                                <ImageOff className="size-5" />
                                            </span>
                                        )}
                                    </span>
                                    <span className="min-w-0">
                                        <span className="line-clamp-2 text-sm leading-snug font-semibold text-ink transition-colors group-hover:text-brand-700">
                                            {recent.title}
                                        </span>
                                        {recent.date && (
                                            <span className="mt-1 block text-xs text-gray-500">
                                                {recent.date}
                                            </span>
                                        )}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </Widget>
            )}

            {popularTags.length > 0 && (
                <Widget title="Popular tags">
                    <div className="flex flex-wrap gap-2">
                        {popularTags.map((tag) => (
                            <Link
                                key={tag}
                                href={`/blog?tag=${encodeURIComponent(tag)}`}
                                className="inline-flex items-center gap-1 rounded-full bg-gray-50 px-3 py-1.5 text-sm font-medium text-gray-700 ring-1 ring-gray-200 transition-colors hover:bg-brand-600 hover:text-white hover:ring-brand-600"
                            >
                                <Hash className="size-3.5" /> {tag}
                            </Link>
                        ))}
                    </div>
                </Widget>
            )}
        </div>
    );
}
