import ServiceCard from '@/Components/Cards/ServiceCard';
import Container from '@/Components/Common/Container';
import SectionHeader from '@/Components/Common/SectionHeader';

export default function TravelServices({ services = [] }) {
    if (services.length === 0) {
        return null;
    }

    return (
        <section id="services" className="py-6">
            <Container>
                <SectionHeader
                    tag="Our Services"
                    title="Complete Travel Solutions"
                    description="Everything you need for a smooth and memorable journey."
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
