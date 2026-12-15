import Container from '@/Components/Common/Container';
import { homeIcon } from '@/Data/homeIcons';

export default function FeatureHighlights({ items = [] }) {
    if (items.length === 0) {
        return null;
    }

    const columns = { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3' }[items.length] ?? 'lg:grid-cols-4';

    return (
        <Container as="section" id="about" aria-label="Why travel with us">
            <ul className={'grid grid-cols-2 gap-y-2 border-b border-gray-200 py-6 lg:py-8 ' + columns}>
                {items.map(({ icon, title, subtitle }, index) => {
                    const Icon = homeIcon(icon);

                    return (
                        <li
                            key={index}
                            className={
                                'flex items-center justify-center gap-3 px-2 py-3 lg:py-1 ' +
                                (index > 0 ? 'lg:border-l lg:border-gray-200' : '')
                            }
                        >
                            <Icon className="size-9 shrink-0 text-brand-600" strokeWidth={1.75} />
                            <p className="text-sm leading-tight font-semibold text-ink">
                                {title}
                                {subtitle && (
                                    <>
                                        <br />
                                        {subtitle}
                                    </>
                                )}
                            </p>
                        </li>
                    );
                })}
            </ul>
        </Container>
    );
}
