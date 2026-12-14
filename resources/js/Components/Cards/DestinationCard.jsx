import SmartLink from '@/Components/Common/SmartLink';
import { ArrowRight, MapPin } from 'lucide-react';
import { cn } from '@/Utils/format';

export default function DestinationCard({ destination, href = '/#packages', className }) {
    return (
        <SmartLink
            href={href}
            className={cn(
                'group relative block aspect-[4/3] overflow-hidden rounded-xl bg-gray-200 shadow-card',
                className,
            )}
        >
            {destination.image && (
                <img
                    src={destination.image}
                    alt={destination.name}
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3.5">
                <div className="min-w-0">
                    <h3 className="truncate text-lg font-semibold text-white">{destination.name}</h3>
                    {destination.location && (
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-white/90">
                            <MapPin className="size-3 shrink-0" />
                            {destination.location}
                        </p>
                    )}
                </div>
                <span className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-white/90 text-white transition-colors group-hover:border-white group-hover:bg-white group-hover:text-brand-700">
                    <ArrowRight className="size-4" />
                </span>
            </div>
        </SmartLink>
    );
}
