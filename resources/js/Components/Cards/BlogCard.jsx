import { CalendarDays, Clock, Heart, Image as ImageIcon, MessageCircle } from 'lucide-react';
import SmartLink from '@/Components/Common/SmartLink';
import { cn } from '@/Utils/format';

/**
 * Blog post card: photo with its category, title, date and reading time.
 * `showExcerpt` adds the summary and the like/comment counts (used on the blog page).
 */
export default function BlogCard({ post, showExcerpt = false, className }) {
    return (
        <SmartLink
            href={`/blog/${post.slug}`}
            className={cn(
                'group flex flex-col overflow-hidden rounded-xl bg-white shadow-card ring-1 ring-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-float',
                className,
            )}
        >
            <div className={cn('relative overflow-hidden bg-gray-200', showExcerpt ? 'aspect-[16/10]' : 'aspect-[16/7]')}>
                {post.image ? (
                    <img
                        src={post.image}
                        alt={post.title}
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="grid size-full place-items-center bg-gradient-to-br from-brand-600 to-brand-900">
                        <ImageIcon className="size-8 text-white/30" />
                    </div>
                )}
                {post.category && (
                    <span className="absolute top-3 left-3 rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
                        {post.category.name}
                    </span>
                )}
            </div>
            <div className="flex flex-1 flex-col p-4 sm:p-5">
                <h3 className="line-clamp-2 text-[15px] leading-snug font-semibold text-ink transition-colors group-hover:text-brand-700 sm:text-base">
                    {post.title}
                </h3>
                {showExcerpt && post.excerpt && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-gray-600">{post.excerpt}</p>}
                <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-4 text-xs text-gray-500">
                    {post.published_at && (
                        <span className="flex items-center gap-1.5">
                            <CalendarDays className="size-3.5" />
                            <time dateTime={post.published_at}>{post.published_at_formatted}</time>
                        </span>
                    )}
                    {post.reading_minutes && (
                        <span className="flex items-center gap-1.5">
                            <Clock className="size-3.5" /> {post.reading_minutes} min read
                        </span>
                    )}
                    {showExcerpt && (
                        <span className="ml-auto flex items-center gap-3">
                            <span className="flex items-center gap-1" title="Likes">
                                <Heart className="size-3.5" /> {post.likes_count ?? 0}
                            </span>
                            <span className="flex items-center gap-1" title="Comments">
                                <MessageCircle className="size-3.5" /> {post.comments_count ?? 0}
                            </span>
                        </span>
                    )}
                </div>
            </div>
        </SmartLink>
    );
}
