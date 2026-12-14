import { cn } from '@/Utils/format';

export default function PanelCard({ title, description, action, className, bodyClassName, children }) {
    return (
        <section className={cn('flex min-w-0 flex-col rounded-2xl border border-gray-200/80 bg-white shadow-xs', className)}>
            {title && (
                <header className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6">
                    <div>
                        <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
                        {description && <p className="mt-0.5 text-xs text-gray-500">{description}</p>}
                    </div>
                    {action}
                </header>
            )}
            <div className={cn('flex-1 p-5 sm:p-6', bodyClassName)}>{children}</div>
        </section>
    );
}
