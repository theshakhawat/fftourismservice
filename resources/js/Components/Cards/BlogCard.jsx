import SmartLink from '@/Components/Common/SmartLink';
import { CalendarDays } from 'lucide-react';
import { cn } from '@/Utils/format';

export default function BlogCard({ post, href = '/#blog', className }) {
    return (
        <SmartLink
            href={href}
            className={cn(
                'group flex flex-col overflow-hidden rounded-xl bg-white shadow-card ring-1 ring-black/5 transition-shadow hover:shadow-float',
                className,
            )}
        >
            <div className="aspect-[16/7] overflow-hidden bg-gray-200">
                {post.image && (
                    <img
                        src={post.image}
                        alt={post.title}
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                )}
            </div>
            <div className="flex flex-1 flex-col p-4">
                <h3 className="line-clamp-2 text-[15px] leading-snug font-semibold text-ink transition-colors group-hover:text-brand-700">
                    {post.title}
                </h3>
                {post.published_at && (
                    <p className="mt-auto flex items-center gap-1.5 pt-3 text-xs text-gray-500">
                        <CalendarDays className="size-3.5" />
                        <time dateTime={post.published_at}>{post.published_at_formatted}</time>
                    </p>
                )}
            </div>
        </SmartLink>
    );
}
