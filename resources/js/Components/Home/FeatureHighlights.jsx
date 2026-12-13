import Container from '@/Components/Common/Container';
import { highlights as defaultHighlights } from '@/Data/highlights';

export default function FeatureHighlights({ items = defaultHighlights }) {
    return (
        <Container as="section" id="about" aria-label="Why travel with us">
            <ul className="grid grid-cols-2 gap-y-2 border-b border-gray-200 py-6 lg:grid-cols-4 lg:py-8">
                {items.map(({ icon: Icon, title, subtitle }, index) => (
                    <li
                        key={title}
                        className={
                            'flex items-center justify-center gap-3 px-2 py-3 lg:py-1 ' +
                            (index > 0 ? 'lg:border-l lg:border-gray-200' : '')
                        }
                    >
                        <Icon className="size-9 shrink-0 text-brand-600" strokeWidth={1.75} />
                        <p className="text-sm leading-tight font-semibold text-ink">
                            {title}
                            <br />
                            {subtitle}
                        </p>
                    </li>
                ))}
            </ul>
        </Container>
    );
}
