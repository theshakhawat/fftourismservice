import { Head } from '@inertiajs/react';
import { MapPinned } from 'lucide-react';
import DestinationTile from '@/Components/Cards/DestinationTile';
import Container from '@/Components/Common/Container';
import PageHeader from '@/Components/Common/PageHeader';
import FrontendLayout from '@/Layouts/FrontendLayout';

export default function Destinations({ destinations }) {
    return (
        <>
            <Head title="Destinations">
                <meta
                    name="description"
                    content="Explore tour packages to top destinations in Bangladesh and around the world."
                />
            </Head>

            <PageHeader
                title="Top Destinations"
                description="Explore tour packages to the most loved places in Bangladesh and around the world."
                breadcrumbs={[{ label: 'Destinations' }]}
            />

            <section className="relative -mt-16 pb-16 lg:-mt-20 lg:pb-20">
                <Container>
                    {destinations.length === 0 ? (
                        <div className="flex flex-col items-center rounded-2xl bg-white px-6 py-16 text-center shadow-card ring-1 ring-black/5">
                            <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                                <MapPinned className="size-7" />
                            </span>
                            <h2 className="mt-4 text-lg font-semibold text-ink">Destinations are coming soon</h2>
                            <p className="mt-1 max-w-sm text-sm text-gray-500">
                                We're adding new places to travel. Please check back shortly.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {destinations.map((destination) => (
                                <DestinationTile key={destination.id} destination={destination} />
                            ))}
                        </div>
                    )}
                </Container>
            </section>
        </>
    );
}

Destinations.layout = (page) => <FrontendLayout>{page}</FrontendLayout>;
