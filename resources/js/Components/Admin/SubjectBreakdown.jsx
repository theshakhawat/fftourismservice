import { MessagesSquare } from 'lucide-react';
import PanelCard from '@/Components/Panel/PanelCard';

function share(count, total) {
    return Math.round((count / total) * 100);
}

/** Enquiries per contact-form subject: horizontal bars with the count at the tip. */
export default function SubjectBreakdown({ items, range }) {
    const total = items.reduce((sum, item) => sum + item.count, 0);
    const max = Math.max(1, ...items.map((item) => item.count));

    return (
        <PanelCard title="Enquiries by Subject" description={`What visitors asked about, last ${range} days`}>
            {total === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                    <MessagesSquare className="size-8 text-gray-300" />
                    <p className="mt-2 text-sm font-medium text-ink">No enquiries in this period</p>
                    <p className="text-xs text-gray-500">Try a longer period.</p>
                </div>
            ) : (
                <ul className="space-y-4">
                    {items.map((item) => (
                        <li key={item.subject} title={`${item.label}: ${item.count} of ${total} (${share(item.count, total)}%)`}>
                            <p className="mb-1.5 text-[13px] text-gray-600">{item.label}</p>
                            <div className="flex items-center gap-3">
                                <div className="h-2 flex-1">
                                    <div
                                        className="h-full rounded-r-[4px] bg-brand-600 transition-[width] duration-500"
                                        style={{ width: `${(item.count / max) * 100}%`, minWidth: item.count > 0 ? 4 : 0 }}
                                    />
                                </div>
                                <span className="w-7 text-right text-[13px] font-semibold text-ink tabular-nums">
                                    {item.count}
                                </span>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </PanelCard>
    );
}
