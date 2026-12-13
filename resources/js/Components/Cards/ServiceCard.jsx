import SmartLink from '@/Components/Common/SmartLink';
import { BedDouble, Building2, Car, Compass, IdCard, Plane, Users } from 'lucide-react';
import { cn } from '@/Utils/format';

const icons = {
    plane: Plane,
    hotel: BedDouble,
    car: Car,
    visa: IdCard,
    group: Users,
    corporate: Building2,
};

export default function ServiceCard({ service, href = '/contact', className }) {
    const Icon = icons[service.icon] ?? Compass;

    return (
        <SmartLink
            href={href}
            title={service.description ?? undefined}
            className={cn(
                'group flex flex-col items-center justify-center gap-3 rounded-lg border border-gray-200 bg-white px-3 py-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-card',
                className,
            )}
        >
            <Icon className="size-8 text-brand-600 transition-transform group-hover:scale-110" strokeWidth={1.6} />
            <span className="text-sm font-semibold text-ink">{service.title}</span>
        </SmartLink>
    );
}
