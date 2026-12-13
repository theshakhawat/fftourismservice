import SmartLink from '@/Components/Common/SmartLink';
import { cn } from '@/Utils/format';

const variants = {
    primary: 'bg-brand-600 text-white shadow-sm hover:bg-brand-700 focus-visible:outline-brand-600',
    white: 'bg-white text-ink shadow-sm hover:bg-brand-50 focus-visible:outline-white',
    outline: 'border border-white/80 text-white hover:bg-white/10 focus-visible:outline-white',
};

const sizes = {
    sm: 'px-3.5 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-sm',
};

/**
 * Renders an <a> when `href` is given, otherwise a <button>.
 */
export default function Button({ href, variant = 'primary', size = 'md', rounded = 'md', className, children, ...props }) {
    const classes = cn(
        'inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60',
        rounded === 'full' ? 'rounded-full' : 'rounded-md',
        variants[variant],
        sizes[size],
        className,
    );

    if (href) {
        return (
            <SmartLink href={href} className={classes} {...props}>
                {children}
            </SmartLink>
        );
    }

    return (
        <button type="button" className={classes} {...props}>
            {children}
        </button>
    );
}
