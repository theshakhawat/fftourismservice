import { useState } from 'react';
import { BedDouble, Bus, Heart, Utensils } from 'lucide-react';
import Button from '@/Components/Common/Button';
import SmartLink from '@/Components/Common/SmartLink';
import { cn, formatPrice } from '@/Utils/format';

const inclusionMeta = {
    hotel: { label: 'Hotel', icon: BedDouble },
    transport: { label: 'Transport', icon: Bus },
    meals: { label: 'Meals', icon: Utensils },
};

export default function PackageCard({ tourPackage, className }) {
    const [liked, setLiked] = useState(false);
    const href = `/packages/${tourPackage.slug}`;

    return (
        <article
            className={cn(
                'group flex flex-col overflow-hidden rounded-xl bg-white shadow-card ring-1 ring-black/5 transition-shadow hover:shadow-float',
                className,
            )}
        >
            <div className="relative aspect-[16/9] overflow-hidden bg-gray-200">
                {tourPackage.image && (
                    <img
                        src={tourPackage.image}
                        alt={tourPackage.title}
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                )}
                <span className="absolute top-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                    {tourPackage.duration}
                </span>
            </div>

            <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[17px] leading-snug font-semibold text-ink">
                        <SmartLink href={href} className="transition-colors hover:text-brand-700">
                            {tourPackage.title}
                        </SmartLink>
                    </h3>
                    <button
                        type="button"
                        onClick={() => setLiked(!liked)}
                        className={cn('mt-0.5 transition-colors', liked ? 'text-red-500' : 'text-gray-300 hover:text-gray-400')}
                        aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
                        aria-pressed={liked}
                    >
                        <Heart className={cn('size-4', liked && 'fill-current')} />
                    </button>
                </div>

                <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500">
                    {tourPackage.inclusions.map((key) => {
                        const meta = inclusionMeta[key];

                        if (!meta) {
                            return null;
                        }

                        const Icon = meta.icon;

                        return (
                            <li key={key} className="flex items-center gap-1">
                                <Icon className="size-3.5" />
                                {meta.label}
                            </li>
                        );
                    })}
                </ul>

                <div className="mt-auto flex items-center justify-between gap-2 pt-5">
                    <p className="text-ink">
                        <span className="font-display text-lg font-bold">{formatPrice(tourPackage.price)}</span>
                        <span className="text-xs text-gray-500"> / person</span>
                    </p>
                    <Button href={href} size="sm">
                        Book Now
                    </Button>
                </div>
            </div>
        </article>
    );
}
