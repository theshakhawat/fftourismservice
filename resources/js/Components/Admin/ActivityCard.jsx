import { useState } from 'react';
import { BarChart3, Table2 } from 'lucide-react';
import ActivityChart, { activitySeries } from '@/Components/Admin/ActivityChart';
import PanelCard from '@/Components/Panel/PanelCard';
import { cn } from '@/Utils/format';

function ViewToggle({ view, onChange }) {
    const options = [
        { value: 'chart', label: 'Chart', icon: BarChart3 },
        { value: 'table', label: 'Table', icon: Table2 },
    ];

    return (
        <div className="inline-flex rounded-lg bg-gray-100 p-0.5" role="radiogroup" aria-label="View">
            {options.map(({ value, label, icon: Icon }) => (
                <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={view === value}
                    onClick={() => onChange(value)}
                    className={cn(
                        'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                        view === value ? 'bg-white text-ink shadow-xs' : 'text-gray-500 hover:text-ink',
                    )}
                >
                    <Icon className="size-3.5" /> {label}
                </button>
            ))}
        </div>
    );
}

export default function ActivityCard({ data, range, className }) {
    const [view, setView] = useState('chart');
    const totals = Object.fromEntries(
        activitySeries.map((series) => [series.key, data.reduce((sum, day) => sum + day[series.key], 0)]),
    );

    return (
        <PanelCard
            title="Activity"
            description={`New traveler sign-ups and contact enquiries per day, last ${range} days`}
            action={<ViewToggle view={view} onChange={setView} />}
            className={className}
        >
            <ul className="mb-5 flex flex-wrap gap-x-8 gap-y-3">
                {activitySeries.map((series) => (
                    <li key={series.key}>
                        <p className="flex items-center gap-2 text-xs text-gray-500">
                            <span className="h-0.5 w-3.5 rounded-full" style={{ backgroundColor: series.color }} />
                            {series.label}
                        </p>
                        <p className="mt-1 font-display text-2xl font-bold text-ink tabular-nums">{totals[series.key]}</p>
                    </li>
                ))}
            </ul>

            {view === 'chart' ? (
                <ActivityChart data={data} />
            ) : (
                <div className="h-[260px] overflow-y-auto rounded-lg border border-gray-100">
                    <table className="w-full text-sm">
                        <thead className="sticky top-0 bg-gray-50 text-xs text-gray-500">
                            <tr>
                                <th className="px-4 py-2 text-left font-medium">Date</th>
                                {activitySeries.map((series) => (
                                    <th key={series.key} className="px-4 py-2 text-right font-medium">
                                        {series.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {[...data].reverse().map((day) => (
                                <tr key={day.date}>
                                    <td className="px-4 py-2 text-gray-600">{day.label}</td>
                                    {activitySeries.map((series) => (
                                        <td key={series.key} className="px-4 py-2 text-right font-medium text-ink tabular-nums">
                                            {day[series.key]}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </PanelCard>
    );
}
