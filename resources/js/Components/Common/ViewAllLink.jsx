import SmartLink from '@/Components/Common/SmartLink';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/Utils/format';

export default function ViewAllLink({ href = '#', children, className }) {
    return (
        <SmartLink
            href={href}
            className={cn(
                'group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-ink transition-colors hover:text-brand-600',
                className,
            )}
        >
            {children}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </SmartLink>
    );
}
