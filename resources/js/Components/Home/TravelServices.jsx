import ServiceCard from '@/Components/Cards/ServiceCard';
import Container from '@/Components/Common/Container';
import SectionHeader from '@/Components/Common/SectionHeader';

export default function TravelServices({ services = [], section }) {
    if (services.length === 0) {
        return null;
    }

    return (
        <section id="services" className="py-6">
            <Container>
                <SectionHeader
                    tag={section.tag}
                    title={section.title}
                    description={section.description}
                />
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-5">
                    {services.map((service) => (
                        <ServiceCard key={service.id} service={service} />
                    ))}
                </div>
            </Container>
        </section>
    );
}
