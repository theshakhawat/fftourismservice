import { cn } from '@/Utils/format';
import SectionTag from './SectionTag';
import ViewAllLink from './ViewAllLink';

export default function SectionHeader({ tag, title, description, action, align = 'left', className }) {
    if (align === 'center') {
        return (
            <div className={cn('mx-auto max-w-xl text-center', className)}>
                {tag && <SectionTag>{tag}</SectionTag>}
                <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-ink sm:text-[28px]">{title}</h2>
                {description && <p className="mt-2 text-sm leading-relaxed text-gray-500">{description}</p>}
                {action && (
                    <ViewAllLink href={action.href} className="mt-4">
                        {action.label}
                    </ViewAllLink>
                )}
            </div>
        );
    }

    return (
        <div className={cn('flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
            <div>
                {tag && <SectionTag>{tag}</SectionTag>}
                <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-ink sm:text-[28px]">{title}</h2>
                {description && (
                    <p className="mt-2 max-w-[19rem] text-sm leading-relaxed text-gray-500">{description}</p>
                )}
            </div>

            {action && (
                <ViewAllLink href={action.href} className="sm:mb-1">
                    {action.label}
                </ViewAllLink>
            )}
        </div>
    );
}
