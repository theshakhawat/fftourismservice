import { Link } from "@inertiajs/react";
import { ArrowUpRight, Globe2 } from "lucide-react";
import { formatPrice } from "@/Utils/format";

/** Card for a visa service: photo, title, country and type, starting price and an Apply button. */
export default function VisaCard({ visa }) {
    const href = `/visa/${visa.slug}`;

    return (
        <article className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-black/5 transition-shadow hover:shadow-float">
            <Link
                href={href}
                className="relative block aspect-[16/10] overflow-hidden bg-brand-900"
                tabIndex={-1}
                aria-hidden="true"
            >
                {visa.image ? (
                    <img
                        src={visa.image}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex size-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-brand-600 to-brand-900 text-white">
                        <Globe2
                            className="size-12 opacity-80"
                            strokeWidth={1.5}
                        />
                        <span className="font-display text-2xl font-bold tracking-tight">
                            {visa.country}
                        </span>
                    </div>
                )}
                <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-brand-700 shadow-sm">
                    {visa.visa_type}
                </span>
            </Link>

            <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="text-lg leading-snug font-bold text-ink">
                    <Link
                        href={href}
                        className="line-clamp-2 transition-colors hover:text-brand-700"
                    >
                        {visa.title}
                    </Link>
                </h3>
                <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                    <div className="flex gap-1.5">
                        <dt className="font-semibold text-ink">Country:</dt>
                        <dd className="text-gray-500">{visa.country}</dd>
                    </div>
                    <div className="flex gap-1.5">
                        <dt className="font-semibold text-ink">Visa Type:</dt>
                        <dd className="text-gray-500">{visa.visa_type}</dd>
                    </div>
                </dl>
            </div>

            <div className="flex items-end justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:px-6">
                <div>
                    <p className="text-xs font-semibold text-gray-500">
                        Starting from
                    </p>
                    <p className="mt-0.5">
                        <span className="font-display text-xl font-bold text-brand-700">
                            {formatPrice(visa.price)}
                        </span>
                        <span className="ml-1 text-xs text-gray-500">
                            per person
                        </span>
                    </p>
                </div>
                <Link
                    href={href}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
                >
                    Apply Now <ArrowUpRight className="size-4" />
                </Link>
            </div>
        </article>
    );
}
