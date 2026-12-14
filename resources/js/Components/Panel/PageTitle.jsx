export default function PageTitle({ eyebrow, title, description, actions }) {
    return (
        <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
                {eyebrow && <p className="mb-1 text-xs font-medium text-gray-500">{eyebrow}</p>}
                <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-[28px]">{title}</h1>
                {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
            </div>
            {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
        </div>
    );
}
