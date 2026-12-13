import { router } from '@inertiajs/react';
import PackageCard from '@/Components/Cards/PackageCard';
import Container from '@/Components/Common/Container';
import SectionHeader from '@/Components/Common/SectionHeader';

export default function TourPackages({ packages = [], filtered = false }) {
    function clearFilters() {
        router.get('/', {}, { preserveScroll: true, only: ['packages', 'filters'] });
    }

    return (
        <section id="packages" className="py-6">
            <Container>
                <SectionHeader
                    tag={filtered ? 'Search Results' : 'Featured Packages'}
                    title="Our Tour Packages"
                    description="Handpicked tours for every kind of traveler."
                    action={{ label: 'View All Packages', href: '/#packages' }}
                />

                {packages.length > 0 ? (
                    <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {packages.map((tourPackage) => (
                            <PackageCard key={tourPackage.id} tourPackage={tourPackage} />
                        ))}
                    </div>
                ) : (
                    <div className="mt-5 rounded-xl border border-dashed border-gray-300 px-6 py-10 text-center">
                        <p className="text-sm text-gray-600">No tour packages matched your search.</p>
                        {filtered && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="mt-3 text-sm font-semibold text-brand-600 hover:text-brand-700"
                            >
                                Show featured packages
                            </button>
                        )}
                    </div>
                )}
            </Container>
        </section>
    );
}
