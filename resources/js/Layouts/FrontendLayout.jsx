import { Head, usePage } from '@inertiajs/react';
import Footer from '@/Components/Layout/Footer';
import Navbar from '@/Components/Layout/Navbar';

export default function FrontendLayout({ children }) {
    const { site } = usePage().props;

    return (
        <div className="flex min-h-screen flex-col bg-white">
            {/* Site-wide defaults from Admin → General Settings; a page's own description replaces this one. */}
            <Head>
                {site.meta_description && <meta head-key="description" name="description" content={site.meta_description} />}
                {site.custom_css && <style head-key="custom-css" dangerouslySetInnerHTML={{ __html: site.custom_css }} />}
            </Head>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
        </div>
    );
}
