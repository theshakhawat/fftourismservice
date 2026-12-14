import { Head } from '@inertiajs/react';
import { ArrowLeft, Compass, MessageCircle } from 'lucide-react';
import TourPackageTile from '@/Components/Cards/TourPackageTile';
import Container from '@/Components/Common/Container';
import PageHeader from '@/Components/Common/PageHeader';
import SmartLink from '@/Components/Common/SmartLink';
import FrontendLayout from '@/Layouts/FrontendLayout';

export default function DestinationDetails({ destination, packages }) {
    const count = packages.length;

    return (
        <>
            <Head title={`${destination.name} Tour Packages`}>
                <meta
                    name="description"
                    content={`Browse ${count} tour package${count === 1 ? '' : 's'} to ${destination.name} with prices, durations and booking support.`}
                />
            </Head>

            <PageHeader
                title={`${destination.name} Tour Packages`}
                description={
                    count > 0
                        ? `${count} hand-picked tour${count === 1 ? '' : 's'} to ${destination.name}. Pick one and our team will plan the rest.`
                        : `Tours to ${destination.name} are being prepared.`
                }
                breadcrumbs={[{ label: 'Destinations', href: '/destinations' }, { label: destination.name }]}
                image={destination.image ?? undefined}
            />

            <section className="relative -mt-16 pb-16 lg:-mt-20 lg:pb-20">
                <Container>
                    {count === 0 ? (
                        <div className="flex flex-col items-center rounded-2xl bg-white px-6 py-16 text-center shadow-card ring-1 ring-black/5">
                            <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                                <Compass className="size-7" />
                            </span>
                            <h2 className="mt-4 text-lg font-semibold text-ink">No tours to {destination.name} yet</h2>
                            <p className="mt-1 max-w-md text-sm text-gray-500">
                                We can still plan a custom trip for you. Send us a message and our team will get back to you.
                            </p>
                            <div className="mt-6 flex flex-wrap justify-center gap-3">
                                <SmartLink
                                    href="/contact"
                                    className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                                >
                                    <MessageCircle className="size-4" /> Plan a custom trip
                                </SmartLink>
                                <SmartLink
                                    href="/destinations"
                                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-ink hover:bg-gray-50"
                                >
                                    <ArrowLeft className="size-4" /> All destinations
                                </SmartLink>
                            </div>
                        </div>
                    ) : (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {packages.map((tourPackage) => (
                                <TourPackageTile key={tourPackage.id} tourPackage={tourPackage} />
                            ))}
                        </div>
                    )}
                </Container>
            </section>
        </>
    );
}

DestinationDetails.layout = (page) => <FrontendLayout>{page}</FrontendLayout>;
