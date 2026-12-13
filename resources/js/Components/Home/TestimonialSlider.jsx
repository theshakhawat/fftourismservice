import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import TestimonialCard from '@/Components/Cards/TestimonialCard';
import { cn } from '@/Utils/format';

function ArrowButton({ direction, onClick }) {
    const Icon = direction === 'prev' ? ChevronLeft : ChevronRight;

    return (
        <button
            type="button"
            onClick={onClick}
            className="grid size-8 shrink-0 place-items-center rounded-full border border-gray-200 bg-white text-ink shadow-sm transition-colors hover:border-brand-500 hover:text-brand-600"
            aria-label={direction === 'prev' ? 'Previous testimonial' : 'Next testimonial'}
        >
            <Icon className="size-4" />
        </button>
    );
}

/**
 * One testimonial at a time with arrows, dots and auto-play (paused on hover).
 */
export default function TestimonialSlider({ testimonials = [], interval = 7000 }) {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const count = testimonials.length;

    const go = (step) => setIndex((current) => (current + step + count) % count);

    useEffect(() => {
        if (count < 2 || paused) {
            return undefined;
        }

        const timer = setTimeout(() => go(1), interval);

        return () => clearTimeout(timer);
    }, [index, paused, count, interval]);

    if (count === 0) {
        return null;
    }

    return (
        <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            <div className="flex items-center gap-3 sm:gap-4">
                {count > 1 && <ArrowButton direction="prev" onClick={() => go(-1)} />}
                <div className="min-w-0 flex-1" aria-live="polite">
                    <TestimonialCard key={testimonials[index].id} testimonial={testimonials[index]} className="animate-fade-in" />
                </div>
                {count > 1 && <ArrowButton direction="next" onClick={() => go(1)} />}
            </div>

            {count > 1 && (
                <div className="mt-6 flex justify-center gap-2">
                    {testimonials.map((testimonial, i) => (
                        <button
                            key={testimonial.id}
                            type="button"
                            onClick={() => setIndex(i)}
                            className={cn(
                                'size-2 rounded-full transition-all',
                                i === index ? 'w-5 bg-brand-600' : 'bg-gray-300 hover:bg-gray-400',
                            )}
                            aria-label={`Show testimonial ${i + 1}`}
                            aria-current={i === index}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
