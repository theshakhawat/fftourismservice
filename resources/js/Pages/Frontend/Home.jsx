import { Head, usePage } from '@inertiajs/react';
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

/**
 * Everything on this page is managed from Admin → Website → Home Page; the
 * server leaves hidden sections empty.
 */
export default function Home({ home, destinations, packages, services, testimonials, testimonialSection, posts, tourTypes }) {
    const { site } = usePage().props;

    return (
        <>
            {/* The home page uses the SEO title and description from Admin → General Settings. */}
            <Head title={site.meta_title || home.hero.title} />

            <HeroSection hero={home.hero} />
            {home.search.is_visible && <SearchBar destinations={destinations} tourTypes={tourTypes} />}
            {home.highlights.is_visible && <FeatureHighlights items={home.highlights.items} />}
            {home.destinations.is_visible && (
                <PopularDestinations destinations={destinations.slice(0, home.destinations.count)} section={home.destinations} />
            )}
            <TourPackages packages={packages} section={home.packages} />
            <TravelServices services={services} section={home.services} />
            <TestimonialsSection testimonials={testimonials} section={testimonialSection} />
            <BlogSection posts={posts} section={home.blog} />
            {home.cta.is_visible && <CallToAction {...home.cta} />}
        </>
    );
}

Home.layout = (page) => <FrontendLayout>{page}</FrontendLayout>;
