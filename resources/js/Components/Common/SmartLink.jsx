import { Link, usePage } from '@inertiajs/react';

/**
 * One link component for every kind of href:
 * - "/contact"        → Inertia <Link> (SPA navigation)
 * - "/#packages"      → plain in-page anchor when already on "/", full visit otherwise
 * - "https://…", "tel:…", "mailto:…", "#" → plain <a>
 */
export default function SmartLink({ href = '#', children, ...props }) {
    const { url } = usePage();
    const currentPath = url.split(/[?#]/)[0];

    if (href === '#' || /^(https?:|mailto:|tel:)/.test(href)) {
        return (
            <a href={href} {...props}>
                {children}
            </a>
        );
    }

    if (href.includes('#')) {
        const [path, hash] = href.split('#');
        const samePage = !path || path === currentPath;

        return (
            <a href={samePage ? `#${hash}` : href} {...props}>
                {children}
            </a>
        );
    }

    return (
        <Link href={href} {...props}>
            {children}
        </Link>
    );
}
