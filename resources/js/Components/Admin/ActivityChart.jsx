import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/Utils/format';

const HEIGHT = 260;
const MARGIN = { top: 12, right: 12, bottom: 28, left: 34 };

/** Validated pair on the white surface: brand green + blue (CVD ΔE 23.7). */
export const activitySeries = [
    { key: 'travelers', label: 'New travelers', color: '#16904a' },
    { key: 'messages', label: 'Enquiries', color: '#257de0' },
];

/** Clean integer axis: 0 .. max in 4 even steps. */
function niceScale(maxValue) {
    const rawStep = Math.max(1, Math.ceil(maxValue / 4));
    const magnitude = 10 ** Math.floor(Math.log10(rawStep));
    const step = [1, 2, 5, 10].map((m) => m * magnitude).find((s) => s >= rawStep);

    return { max: step * 4, ticks: [0, 1, 2, 3, 4].map((i) => i * step) };
}

function useWidth() {
    const ref = useRef(null);
    const [width, setWidth] = useState(0);

    useLayoutEffect(() => {
        const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        observer.observe(ref.current);

        return () => observer.disconnect();
    }, []);

    return [ref, width];
}

/** Indexes of the x-axis dates to print: evenly spread, at least MIN_LABEL_GAP px apart, always ending on today. */
const MIN_LABEL_GAP = 64;

function labelIndexes(count, plotWidth) {
    if (count < 2) {
        return count ? [0] : [];
    }

    const stepWidth = plotWidth / (count - 1);
    const every = Math.max(1, Math.ceil(MIN_LABEL_GAP / stepWidth));
    const indexes = [];

    for (let i = 0; i < count - 1; i += every) {
        if ((count - 1 - i) * stepWidth >= MIN_LABEL_GAP) {
            indexes.push(i);
        }
    }

    return [...indexes, count - 1];
}

export default function ActivityChart({ data }) {
    const [containerRef, width] = useWidth();
    const [active, setActive] = useState(null);

    const plotWidth = Math.max(0, width - MARGIN.left - MARGIN.right);
    const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
    const last = data.length - 1;

    const { max, ticks } = useMemo(
        () => niceScale(Math.max(0, ...data.flatMap((day) => activitySeries.map((series) => day[series.key])))),
        [data],
    );

    const x = (index) => (data.length < 2 ? plotWidth / 2 : (index / last) * plotWidth);
    const y = (value) => plotHeight - (value / max) * plotHeight;

    const pathFor = (key) =>
        data.map((day, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(day[key]).toFixed(1)}`).join(' ');

    function onPointerMove(event) {
        const rect = event.currentTarget.getBoundingClientRect();
        const step = data.length < 2 ? plotWidth : plotWidth / last;
        setActive(Math.min(last, Math.max(0, Math.round((event.clientX - rect.left) / step))));
    }

    function onKeyDown(event) {
        const moves = {
            ArrowLeft: (i) => Math.max(0, i - 1),
            ArrowRight: (i) => Math.min(last, i + 1),
            Home: () => 0,
            End: () => last,
        };

        if (!moves[event.key]) {
            return;
        }

        event.preventDefault();
        setActive(moves[event.key](active ?? last));
    }

    const markerIndex = active ?? last;
    const activeDay = active !== null ? data[active] : null;
    const tooltipLeft = MARGIN.left + x(markerIndex);
    const flipTooltip = tooltipLeft > width - 190;

    return (
        <div ref={containerRef} className="relative w-full" style={{ height: HEIGHT }}>
            {width > 0 && data.length > 0 && (
                <svg
                    width={width}
                    height={HEIGHT}
                    role="img"
                    aria-label="Daily new travelers and enquiries. Focus and use the arrow keys to read each day."
                    tabIndex={0}
                    onKeyDown={onKeyDown}
                    onBlur={() => setActive(null)}
                    className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                    <g transform={`translate(${MARGIN.left},${MARGIN.top})`}>
                        {ticks.map((tick) => (
                            <g key={tick}>
                                <line x1={0} x2={plotWidth} y1={y(tick)} y2={y(tick)} stroke="#eef0f3" strokeWidth={1} />
                                <text
                                    x={-10}
                                    y={y(tick)}
                                    dy="0.32em"
                                    textAnchor="end"
                                    className="fill-gray-400 text-[11px] tabular-nums"
                                >
                                    {tick}
                                </text>
                            </g>
                        ))}

                        {labelIndexes(data.length, plotWidth).map((i) => (
                            <text
                                key={data[i].date}
                                x={x(i)}
                                y={plotHeight + 20}
                                textAnchor={i === 0 ? 'start' : i === last ? 'end' : 'middle'}
                                className="fill-gray-400 text-[11px]"
                            >
                                {data[i].label}
                            </text>
                        ))}

                        <path
                            d={`${pathFor(activitySeries[0].key)} L${x(last)},${plotHeight} L${x(0)},${plotHeight} Z`}
                            fill={activitySeries[0].color}
                            fillOpacity={0.08}
                        />

                        {activitySeries.map((series) => (
                            <path
                                key={series.key}
                                d={pathFor(series.key)}
                                fill="none"
                                stroke={series.color}
                                strokeWidth={2}
                                strokeLinejoin="round"
                                strokeLinecap="round"
                            />
                        ))}

                        {activeDay && (
                            <line
                                x1={x(active)}
                                x2={x(active)}
                                y1={0}
                                y2={plotHeight}
                                stroke="#9ca3af"
                                strokeWidth={1}
                            />
                        )}

                        {activitySeries.map((series) => (
                            <circle
                                key={series.key}
                                cx={x(markerIndex)}
                                cy={y(data[markerIndex][series.key])}
                                r={4}
                                fill={series.color}
                                stroke="#fff"
                                strokeWidth={2}
                            />
                        ))}

                        <rect
                            x={-8}
                            width={plotWidth + 16}
                            height={plotHeight}
                            fill="transparent"
                            onPointerMove={onPointerMove}
                            onPointerLeave={() => setActive(null)}
                        />
                    </g>
                </svg>
            )}

            {activeDay && (
                <div
                    className={cn(
                        'pointer-events-none absolute top-2 z-10 w-44 rounded-lg bg-white px-3 py-2.5 text-xs shadow-float ring-1 ring-black/5',
                        flipTooltip ? '-translate-x-[calc(100%+12px)]' : 'translate-x-3',
                    )}
                    style={{ left: tooltipLeft }}
                    role="status"
                >
                    <p className="mb-1.5 font-medium text-gray-500">{activeDay.label}</p>
                    {activitySeries.map((series) => (
                        <p key={series.key} className="flex items-center gap-2 py-0.5">
                            <span className="h-0.5 w-3 rounded-full" style={{ backgroundColor: series.color }} />
                            <span className="font-semibold text-ink tabular-nums">{activeDay[series.key]}</span>
                            <span className="text-gray-500">{series.label}</span>
                        </p>
                    ))}
                </div>
            )}
        </div>
    );
}
