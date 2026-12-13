import { ChevronRight, Home } from 'lucide-react';
import Container from './Container';
import SmartLink from './SmartLink';

/**
 * Banner at the top of inner pages, with breadcrumbs.
 *
 * breadcrumbs: [{ label, href? }] – the last item is the current page.
 */
export default function PageHeader({ title, description, breadcrumbs = [], image = '/images/hero.jpg' }) {
    return (
        <section className="relative isolate overflow-hidden">
            <img src={image} alt="" className="absolute inset-0 -z-20 size-full object-cover object-[50%_65%]" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/85 via-black/55 to-black/30" />

            <Container className="pt-14 pb-28 sm:pt-16 lg:pt-20 lg:pb-32">
                <nav aria-label="Breadcrumb" className="animate-fade-in">
                    <ol className="flex flex-wrap items-center gap-1.5 text-sm text-white/80">
                        <li>
                            <SmartLink href="/" className="inline-flex items-center gap-1.5 hover:text-white">
                                <Home className="size-3.5" /> Home
                            </SmartLink>
                        </li>
                        {breadcrumbs.map((crumb, index) => (
                            <li key={crumb.label} className="inline-flex items-center gap-1.5">
                                <ChevronRight className="size-3.5 text-white/50" />
                                {crumb.href && index < breadcrumbs.length - 1 ? (
                                    <SmartLink href={crumb.href} className="hover:text-white">
                                        {crumb.label}
                                    </SmartLink>
                                ) : (
                                    <span className="font-semibold text-brand-300" aria-current="page">
                                        {crumb.label}
                                    </span>
                                )}
                            </li>
                        ))}
                    </ol>
                </nav>

                <h1 className="mt-4 animate-fade-in text-4xl font-bold tracking-tight text-white sm:text-5xl">{title}</h1>
                {description && (
                    <p className="mt-3 max-w-xl animate-fade-in text-base leading-relaxed text-white/85 sm:text-lg">
                        {description}
                    </p>
                )}
            </Container>
        </section>
    );
}
