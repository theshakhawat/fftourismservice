import { useState } from 'react';
import { cn } from '@/Utils/format';

function initials(name = '') {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('');
}

/** Profile photo when `src` is given (and loads), otherwise the person's initials. */
export default function Avatar({ name, src, className }) {
    const [failedSrc, setFailedSrc] = useState(null);
    const showImage = src && failedSrc !== src;

    return (
        <span
            className={cn(
                'grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-600 text-xs font-bold text-white',
                className,
            )}
            aria-hidden="true"
        >
            {showImage ? (
                <img src={src} alt="" className="size-full object-cover" onError={() => setFailedSrc(src)} />
            ) : (
                initials(name)
            )}
        </span>
    );
}
