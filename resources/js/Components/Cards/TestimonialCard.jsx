import { Star } from 'lucide-react';
import { QuoteIcon } from '@/Components/Icons/SocialIcons';
import { cn } from '@/Utils/format';

function initials(name) {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('');
}

export default function TestimonialCard({ testimonial, className }) {
    return (
        <figure className={cn('flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6', className)}>
            {testimonial.avatar ? (
                <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="size-[72px] shrink-0 rounded-full object-cover ring-4 ring-brand-50"
                />
            ) : (
                <span className="grid size-[72px] shrink-0 place-items-center rounded-full bg-brand-100 font-display text-xl font-bold text-brand-700 ring-4 ring-brand-50">
                    {initials(testimonial.name)}
                </span>
            )}

            <div className="flex-1">
                <blockquote className="text-sm leading-relaxed text-gray-700">
                    <QuoteIcon className="mr-1.5 inline-block -translate-y-0.5 text-brand-600" />
                    &ldquo;{testimonial.message}&rdquo;
                </blockquote>

                <figcaption className="mt-4 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <p className="font-display font-semibold text-ink">{testimonial.name}</p>
                        {testimonial.location && <p className="text-xs text-gray-500">{testimonial.location}</p>}
                    </div>
                    <div className="flex gap-0.5" aria-label={`${testimonial.rating} out of 5 stars`}>
                        {Array.from({ length: 5 }, (_, i) => (
                            <Star
                                key={i}
                                className={cn(
                                    'size-4',
                                    i < testimonial.rating ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200',
                                )}
                            />
                        ))}
                    </div>
                </figcaption>
            </div>
        </figure>
    );
}
