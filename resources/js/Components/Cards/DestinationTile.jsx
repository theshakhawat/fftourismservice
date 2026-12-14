import { ArrowRight, MapPin } from 'lucide-react';
import SmartLink from '@/Components/Common/SmartLink';
import { cn } from '@/Utils/format';

/**
 * Large photo card for the destinations page: tour count badge, "Travel To" and the name.
 */
export default function DestinationTile({ destination, className }) {
    const tours = destination.tours_count ?? 0;
    const href = `/destinations/${destination.slug}`;

    return (
        <SmartLink
            href={href}
            className={cn(
                'group relative block aspect-[3/2] overflow-hidden rounded-2xl bg-gray-200 shadow-card ring-1 ring-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
                className,
            )}
        >
            {destination.image ? (
                <img
                    src={destination.image}
                    alt={destination.name}
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
            ) : (
                <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-brand-700 to-brand-950">
                    <MapPin className="size-10 text-white/30" />
                </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/5 transition-colors duration-300 group-hover:from-black/85" />

            <span className="absolute top-4 right-4 rounded-md bg-brand-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
                {tours} {tours === 1 ? 'Tour' : 'Tours'}
            </span>

            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 sm:p-6">
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-brand-300">Travel To</p>
                    <h2 className="mt-0.5 line-clamp-2 text-2xl leading-tight font-bold tracking-tight text-white sm:text-[1.75rem]">
                        {destination.name}
                    </h2>
                </div>
                <span className="grid size-10 shrink-0 translate-y-2 place-items-center rounded-full bg-white text-brand-700 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                    <ArrowRight className="size-4" />
                </span>
            </div>
        </SmartLink>
    );
}
