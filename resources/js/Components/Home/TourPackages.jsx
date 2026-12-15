import PackageCard from '@/Components/Cards/PackageCard';
import Container from '@/Components/Common/Container';
import SectionHeader from '@/Components/Common/SectionHeader';

export default function TourPackages({ packages = [], section }) {
    if (packages.length === 0) {
        return null;
    }

    return (
        <section id="packages" className="py-6">
            <Container>
                <SectionHeader
                    tag={section.tag}
                    title={section.title}
                    description={section.description}
                    action={{ label: 'View All Packages', href: '/packages' }}
                />

                <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {packages.map((tourPackage) => (
                        <PackageCard key={tourPackage.id} tourPackage={tourPackage} />
                    ))}
                </div>
            </Container>
        </section>
    );
}
