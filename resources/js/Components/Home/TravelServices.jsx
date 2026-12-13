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
                <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6 lg:px-5">
                    {services.map((service) => (
                        <ServiceCard key={service.id} service={service} />
                    ))}
                </div>
            </Container>
        </section>
    );
}
