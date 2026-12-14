import { ArrowRight } from "lucide-react";
import SmartLink from "@/Components/Common/SmartLink";
import { serviceIcon } from "@/Data/serviceIcons";
import { cn } from "@/Utils/format";

/** A service on the home page: icon, title and short description; the whole card is a link. */
export default function ServiceCard({ service, className }) {
    const Icon = serviceIcon(service.icon);

    return (
        <SmartLink
            href={service.link || "/contact"}
            className={cn(
                "group flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-card",
                className,
            )}
        >
            <span className="grid size-12 place-items-center rounded-xl bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                <Icon className="size-6" strokeWidth={1.8} />
            </span>
            <h3 className="mt-4 font-semibold text-ink">{service.title}</h3>
            {service.description && (
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-gray-500">
                    {service.description}
                </p>
            )}
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
                Learn more{" "}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </span>
        </SmartLink>
    );
}
