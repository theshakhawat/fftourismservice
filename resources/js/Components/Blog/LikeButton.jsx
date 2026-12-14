import { useState } from 'react';
import { useHttp } from '@inertiajs/react';
import { Heart } from 'lucide-react';
import { cn } from '@/Utils/format';

/** Like / unlike a post without reloading the page. */
export default function LikeButton({ slug, liked: initialLiked, count: initialCount }) {
    const [liked, setLiked] = useState(initialLiked);
    const [count, setCount] = useState(initialCount);
    const http = useHttp({});

    function toggle() {
        if (http.processing) {
            return;
        }

        const rollback = () => {
            setLiked(liked);
            setCount(count);
        };

        setLiked(!liked);
        setCount(count + (liked ? -1 : 1));

        http.post(`/blog/${slug}/like`, {
            onSuccess: (data) => {
                setLiked(data.liked);
                setCount(data.likes_count);
            },
            onError: rollback,
            onHttpException: rollback,
            onNetworkError: rollback,
        });
    }

    return (
        <button
            type="button"
            onClick={toggle}
            aria-pressed={liked}
            aria-label={liked ? 'Unlike this article' : 'Like this article'}
            className={cn(
                'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition-colors',
                liked ? 'bg-brand-600 text-white ring-brand-600 hover:bg-brand-700' : 'bg-white text-gray-700 ring-gray-200 hover:text-brand-700 hover:ring-brand-300',
            )}
        >
            <Heart className={cn('size-4 transition-transform', liked && 'scale-110 fill-current')} />
            {count} {count === 1 ? 'Like' : 'Likes'}
        </button>
    );
}
