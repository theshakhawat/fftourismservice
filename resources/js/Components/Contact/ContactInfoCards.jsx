import { usePage } from '@inertiajs/react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import Container from '@/Components/Common/Container';

function InfoCard({ icon: Icon, title, children }) {
    return (
        <div className="group rounded-2xl bg-white p-6 shadow-card ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-float">
            <span className="grid size-12 place-items-center rounded-xl bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                <Icon className="size-6" strokeWidth={1.75} />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-ink">{title}</h3>
            <div className="mt-1.5 space-y-0.5 text-sm leading-relaxed text-gray-600">{children}</div>
        </div>
    );
}

export default function ContactInfoCards() {
    const { site } = usePage().props;
    const tel = site.phone.replace(/[^+\d]/g, '');

    return (
        <Container className="relative z-10 -mt-16 lg:-mt-20">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <InfoCard icon={Phone} title="Call Us">
                    <a href={`tel:${tel}`} className="block font-semibold text-ink hover:text-brand-600">
                        {site.phone}
                    </a>
                    <p>Talk to our travel experts</p>
                </InfoCard>

                <InfoCard icon={Mail} title="Email Us">
                    <a href={`mailto:${site.email}`} className="block font-semibold break-all text-ink hover:text-brand-600">
                        {site.email}
                    </a>
                    <p>We reply within 24 hours</p>
                </InfoCard>

                <InfoCard icon={MapPin} title="Visit Our Office">
                    <address className="not-italic">
                        {site.address.map((line) => (
                            <span key={line} className="block">
                                {line}
                            </span>
                        ))}
                    </address>
                </InfoCard>

                <InfoCard icon={Clock} title="Office Hours">
                    <dl className="space-y-1.5">
                        {site.office_hours.map((slot) => (
                            <div key={slot.days}>
                                <dt>{slot.days}</dt>
                                <dd className={slot.hours === 'Closed' ? 'font-semibold text-red-500' : 'font-semibold text-ink'}>
                                    {slot.hours}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </InfoCard>
            </div>
        </Container>
    );
}
