/**
 * Settings-style form block: title + description on the left, fields on the right.
 */
export default function FormSection({ title, description, footer, children }) {
    return (
        <section className="rounded-2xl border border-gray-200/80 bg-white shadow-xs">
            <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-3 lg:gap-10">
                <div>
                    <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
                    {description && <p className="mt-1 text-sm leading-relaxed text-gray-500">{description}</p>}
                </div>
                <div className="space-y-5 lg:col-span-2">{children}</div>
            </div>
            {footer && (
                <div className="flex flex-col-reverse gap-3 rounded-b-2xl border-t border-gray-100 bg-gray-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
                    {footer}
                </div>
            )}
        </section>
    );
}
