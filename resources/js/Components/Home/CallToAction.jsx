import { ArrowRight, Plane } from 'lucide-react';
import Button from '@/Components/Common/Button';
import Container from '@/Components/Common/Container';

function Hills() {
    return (
        <svg
            className="absolute inset-0 -z-10 size-full"
            viewBox="0 0 1440 240"
            preserveAspectRatio="none"
            aria-hidden="true"
        >
            <path d="M0 58c160-40 300-6 470-26s290 20 450-8 330-30 520 12v204H0Z" fill="#4cb877" />
            <path d="M0 84c200-34 350 10 560-8s340-36 520-6 250 14 360-6v176H0Z" fill="#23944f" />
            <path d="M0 116c220-24 430 12 660-2s420-26 620-4c80 8 130 4 160 0v130H0Z" fill="#167a40" />
            <path d="M0 176c260-22 560 10 860-4s420-14 580 0v68H0Z" fill="#0f6434" />
        </svg>
    );
}

function PineTrees() {
    const trees = [
        [18, 70, 1],
        [48, 46, 1.35],
        [86, 62, 1.1],
        [120, 84, 0.85],
        [150, 74, 0.95],
    ];

    return (
        <svg
            className="absolute bottom-0 left-0 -z-10 hidden h-36 w-64 lg:block"
            viewBox="0 0 200 140"
            aria-hidden="true"
        >
            {trees.map(([x, y, s]) => (
                <g key={x} transform={`translate(${x} ${y}) scale(${s})`} fill="#0b4a26">
                    <path d="M12 0 24 22h-6l9 16h-7l10 18H-4l10-18h-7l9-16H2Z" />
                    <rect x="10" y="56" width="4" height="12" />
                </g>
            ))}
        </svg>
    );
}

export default function CallToAction({
    title = 'Ready for Your Next Adventure?',
    description = 'Book your dream trip today and create unforgettable memories.',
    actionLabel = 'Book a Tour Now',
    actionHref = '/#packages',
}) {
    return (
        <section className="relative isolate overflow-hidden">
            <Hills />
            <PineTrees />

            <svg
                className="absolute top-[38%] right-[7%] -z-10 hidden h-16 w-48 text-white/70 lg:block"
                viewBox="0 0 190 60"
                fill="none"
                aria-hidden="true"
            >
                <path d="M2 50c30-22 60 8 92-4s40-34 70-30" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 5" />
            </svg>
            <Plane className="absolute top-[30%] right-[6%] -z-10 hidden size-7 rotate-12 text-white lg:block" />

            <Container className="flex flex-col items-center gap-5 pt-24 pb-10 text-center sm:pt-28 md:flex-row md:justify-center md:gap-16 md:text-left lg:pt-24">
                <div>
                    <h2 className="text-2xl font-bold text-white sm:text-[28px]">{title}</h2>
                    <p className="mt-1.5 text-sm text-white/85">{description}</p>
                </div>
                <Button href={actionHref} variant="white" size="lg" rounded="full" className="shrink-0">
                    {actionLabel} <ArrowRight className="size-4" />
                </Button>
            </Container>
        </section>
    );
}
