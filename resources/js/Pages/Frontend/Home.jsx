import { Head } from '@inertiajs/react';
import BlogSection from '@/Components/Home/BlogSection';
import CallToAction from '@/Components/Home/CallToAction';
import FeatureHighlights from '@/Components/Home/FeatureHighlights';
import HeroSection from '@/Components/Home/HeroSection';
import PopularDestinations from '@/Components/Home/PopularDestinations';
import SearchBar from '@/Components/Home/SearchBar';
import TestimonialsSection from '@/Components/Home/TestimonialsSection';
import TourPackages from '@/Components/Home/TourPackages';
import TravelServices from '@/Components/Home/TravelServices';
import FrontendLayout from '@/Layouts/FrontendLayout';

export default function Home({ destinations, packages, services, testimonials, testimonialSection, posts, filters, tourTypes }) {
    const filtered = Boolean(filters.destination || filters.tour_type);

    return (
        <>
            <Head title="Discover Amazing Destinations">
                <meta
                    name="description"
                    content="Plan your next adventure with our best tour packages across Bangladesh and around the world."
                />
            </Head>

            <HeroSection />
            <SearchBar filters={filters} destinations={destinations} tourTypes={tourTypes} />
            <FeatureHighlights />
            <PopularDestinations destinations={destinations} />
            <TourPackages packages={packages} filtered={filtered} />
            <TravelServices services={services} />
            <TestimonialsSection testimonials={testimonials} section={testimonialSection} />
            <BlogSection posts={posts} />
            <CallToAction />
        </>
    );
}

Home.layout = (page) => <FrontendLayout>{page}</FrontendLayout>;
