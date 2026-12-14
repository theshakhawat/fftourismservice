import Container from '@/Components/Common/Container';
import SectionHeader from '@/Components/Common/SectionHeader';
import TestimonialSlider from './TestimonialSlider';

export default function TestimonialsSection({ testimonials = [], section }) {
    if (testimonials.length === 0 || section?.is_visible === false) {
        return null;
    }

    return (
        <section id="testimonials" className="mt-6 bg-brand-50/60 py-12 lg:py-14">
            <Container>
                <SectionHeader
                    align="center"
                    tag={section?.tag || undefined}
                    title={section?.title ?? 'What Our Travelers Say'}
                    description={section?.description || undefined}
                />
                <div className="mx-auto mt-8 max-w-3xl rounded-2xl bg-white p-5 shadow-card ring-1 ring-black/5 sm:p-8">
                    <TestimonialSlider testimonials={testimonials} />
                </div>
            </Container>
        </section>
    );
}
