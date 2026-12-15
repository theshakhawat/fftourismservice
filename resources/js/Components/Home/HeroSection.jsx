import { ArrowRight, Play } from 'lucide-react';
import Button from '@/Components/Common/Button';
import Container from '@/Components/Common/Container';

/**
 * The home page banner; its text, buttons and photo come from Admin → Website → Home Page.
 */
export default function HeroSection({ hero }) {
    const { badge, title, description, image_url: image, primary_label, primary_url, secondary_label, secondary_url } = hero;

    return (
        <section className="relative isolate overflow-hidden">
            <img src={image} alt="" fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/65 via-black/30 to-black/0" />
            <div className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-black/25 to-transparent" />

            <Container className="pt-14 pb-28 sm:pt-16 sm:pb-32 lg:pt-14 lg:pb-28">
                <div className="max-w-xl animate-fade-in">
                    {badge && (
                    <span className="inline-flex rounded-full bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm">
                        {badge}
                    </span>
                    )}
                    <h1 className="mt-4 text-4xl leading-[1.08] font-bold tracking-tight text-white sm:text-5xl lg:text-[3.25rem]">
                        {title}
                    </h1>
                    {description && <p className="mt-4 max-w-md text-base leading-relaxed text-white/90 sm:text-lg">{description}</p>}

                    {(primary_url || secondary_url) && (
                        <div className="mt-7 flex flex-wrap items-center gap-3">
                            {primary_url && (
                                <Button href={primary_url} size="lg" rounded="full">
                                    {primary_label} <ArrowRight className="size-4" />
                                </Button>
                            )}
                            {secondary_url && (
                                <Button href={secondary_url} variant="outline" size="lg" rounded="full">
                                    <span className="grid size-5 place-items-center rounded-full bg-white text-ink">
                                        <Play className="ml-px size-2.5 fill-current" />
                                    </span>
                                    {secondary_label}
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </Container>
        </section>
    );
}
