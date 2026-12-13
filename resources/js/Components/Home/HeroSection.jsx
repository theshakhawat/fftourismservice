import { ArrowRight, Play } from 'lucide-react';
import Button from '@/Components/Common/Button';
import Container from '@/Components/Common/Container';

export default function HeroSection({
    badge = 'Explore the World with Us',
    title = 'Discover Amazing Destinations',
    description = 'Plan your next adventure with our best tour packages, expert guidance and hassle-free travel support.',
    image = '/images/hero.jpg',
    videoHref = '#',
}) {
    return (
        <section className="relative isolate overflow-hidden">
            <img src={image} alt="" fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/65 via-black/30 to-black/0" />
            <div className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-black/25 to-transparent" />

            <Container className="pt-14 pb-28 sm:pt-16 sm:pb-32 lg:pt-14 lg:pb-28">
                <div className="max-w-xl animate-fade-in">
                    <span className="inline-flex rounded-full bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm">
                        {badge}
                    </span>
                    <h1 className="mt-4 text-4xl leading-[1.08] font-bold tracking-tight text-white sm:text-5xl lg:text-[3.25rem]">
                        {title}
                    </h1>
                    <p className="mt-4 max-w-md text-base leading-relaxed text-white/90 sm:text-lg">{description}</p>

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                        <Button href="/#packages" size="lg" rounded="full">
                            Explore Packages <ArrowRight className="size-4" />
                        </Button>
                        <Button href={videoHref} variant="outline" size="lg" rounded="full">
                            <span className="grid size-5 place-items-center rounded-full bg-white text-ink">
                                <Play className="ml-px size-2.5 fill-current" />
                            </span>
                            Watch Video
                        </Button>
                    </div>
                </div>
            </Container>
        </section>
    );
}
