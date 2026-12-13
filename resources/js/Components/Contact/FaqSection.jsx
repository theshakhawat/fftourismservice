import Accordion from '@/Components/Common/Accordion';
import Container from '@/Components/Common/Container';
import SectionHeader from '@/Components/Common/SectionHeader';

export default function FaqSection({ items = [] }) {
    if (items.length === 0) {
        return null;
    }

    return (
        <section id="faq" className="bg-brand-50/60 py-14 lg:py-16">
            <Container>
                <SectionHeader
                    align="center"
                    tag="FAQ"
                    title="Frequently Asked Questions"
                    description="Quick answers to the questions travelers ask us most."
                />
                <Accordion items={items} className="mx-auto mt-8 max-w-3xl" />
            </Container>
        </section>
    );
}
