import { Head } from '@inertiajs/react';
import Container from '@/Components/Common/Container';
import PageHeader from '@/Components/Common/PageHeader';
import ContactForm from '@/Components/Contact/ContactForm';
import ContactInfoCards from '@/Components/Contact/ContactInfoCards';
import ContactSidebar from '@/Components/Contact/ContactSidebar';
import FaqSection from '@/Components/Contact/FaqSection';
import { contactFaqs } from '@/Data/faqs';
import FrontendLayout from '@/Layouts/FrontendLayout';

export default function Contact({ subjects }) {
    return (
        <>
            <Head title="Contact Us">
                <meta
                    name="description"
                    content="Get in touch with our travel experts for tour packages, hotel booking, visa assistance and more."
                />
            </Head>

            <PageHeader
                title="Contact Us"
                description="We'd love to help you plan your next journey. Reach out by phone, email or the form below."
                breadcrumbs={[{ label: 'Contact Us' }]}
            />

            <ContactInfoCards />

            <section className="py-14 lg:py-16">
                <Container className="grid gap-8 lg:grid-cols-5">
                    <div className="lg:col-span-3">
                        <ContactForm subjects={subjects} />
                    </div>
                    <div className="lg:col-span-2">
                        <ContactSidebar />
                    </div>
                </Container>
            </section>

            <FaqSection items={contactFaqs} />
        </>
    );
}

Contact.layout = (page) => <FrontendLayout>{page}</FrontendLayout>;
