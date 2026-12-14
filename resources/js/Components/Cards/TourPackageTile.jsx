import { ArrowRight, Image as ImageIcon, MapPin } from 'lucide-react';
import SmartLink from '@/Components/Common/SmartLink';
import { cn, formatPrice } from '@/Utils/format';

/**
 * Tour package card for the packages and destination pages: photo with duration, title, starting price and a link to its details page.
 */
export default function TourPackageTile({ tourPackage, actionHref, actionLabel = 'View Details', className }) {
    const href = actionHref ?? `/packages/${tourPackage.slug}`;

    return (
        <article
            className={cn(
                'group flex flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-float',
                className,
            )}
        >
            <div className="relative aspect-[16/10] overflow-hidden bg-gray-200">
                {tourPackage.image ? (
                    <img
                        src={tourPackage.image}
                        alt={tourPackage.title}
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    />
                ) : (
                    <div className="grid size-full place-items-center bg-gradient-to-br from-brand-700 to-brand-950">
                        <ImageIcon className="size-9 text-white/30" />
                    </div>
                )}
                <span className="absolute top-4 left-4 rounded-lg bg-gray-950/85 px-3 py-1.5 text-xs font-bold tracking-wide text-white uppercase backdrop-blur-sm">
                    {tourPackage.duration}
                </span>
            </div>

            <div className="flex flex-1 flex-col p-5 sm:p-6">
                {tourPackage.destination && (
                    <p className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-brand-700">
                        <MapPin className="size-4" /> {tourPackage.destination}
                    </p>
                )}
                <h3 className="text-lg leading-snug font-bold text-ink sm:text-xl">
                    <SmartLink href={href} className="transition-colors hover:text-brand-700">
                        {tourPackage.title}
                    </SmartLink>
                </h3>

                <div className="mt-auto flex items-end justify-between gap-3 pt-6">
                    <div>
                        <p className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase">Starting from</p>
                        <p className="mt-0.5 font-display text-2xl font-bold text-brand-700">{formatPrice(tourPackage.price)}</p>
                    </div>
                    <SmartLink
                        href={href}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
                    >
                        {actionLabel}
                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </SmartLink>
                </div>
            </div>
        </article>
    );
}
