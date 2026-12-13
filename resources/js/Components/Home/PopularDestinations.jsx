import DestinationCard from '@/Components/Cards/DestinationCard';
import Container from '@/Components/Common/Container';
import SectionHeader from '@/Components/Common/SectionHeader';

export default function PopularDestinations({ destinations = [] }) {
    if (destinations.length === 0) {
        return null;
    }

    return (
        <section id="destinations" className="pt-8 pb-6 lg:pt-6">
            <Container>
                <SectionHeader
                    tag="Top Destinations"
                    title="Popular Destinations"
                    description="Explore our most loved travel spots in Bangladesh and around the world."
                    action={{ label: 'View All Destinations', href: '/#destinations' }}
                />
            </Container>

            {/* Swipeable row on mobile, 5-column grid on desktop */}
            <Container className="mt-5">
                <div className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
                    {destinations.map((destination) => (
                        <DestinationCard
                            key={destination.id}
                            destination={destination}
                            className="w-[68%] shrink-0 snap-start sm:w-[42%] md:w-[31%] lg:w-auto"
                        />
                    ))}
                </div>
            </Container>
        </section>
    );
}
