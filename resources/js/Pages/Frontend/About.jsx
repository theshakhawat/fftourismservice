import { Head } from '@inertiajs/react';
import { CircleCheck, Eye, Sparkles, Target } from 'lucide-react';
import Container from '@/Components/Common/Container';
import PageHeader from '@/Components/Common/PageHeader';
import SectionHeader from '@/Components/Common/SectionHeader';
import SectionTag from '@/Components/Common/SectionTag';
import CallToAction from '@/Components/Home/CallToAction';
import { aboutIcons } from '@/Data/aboutIcons';
import FrontendLayout from '@/Layouts/FrontendLayout';
import { cn } from '@/Utils/format';

/** Large-screen column counts, written out so Tailwind keeps the classes. */
const statColumns = { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4', 5: 'lg:grid-cols-5', 6: 'lg:grid-cols-6' };
const stepColumns = { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4', 5: 'lg:grid-cols-5', 6: 'lg:grid-cols-6' };

/** Text with blank lines between paragraphs, as separate paragraphs. */
function Paragraphs({ text, className }) {
    return text
        .split(/\n\s*\n/)
        .filter((paragraph) => paragraph.trim() !== '')
        .map((paragraph, index) => (
            <p key={index} className={cn('whitespace-pre-line', className)}>
                {paragraph.trim()}
            </p>
        ));
}

function Story({ story }) {
    return (
        <section className="py-16 lg:py-20">
            <Container className={cn('grid items-center gap-12', story.image ? 'lg:grid-cols-2' : 'max-w-3xl text-center')}>
                {story.image && (
                    <div className="relative isolate mx-auto w-full max-w-xl">
                        <div className="absolute -bottom-4 -left-4 -z-10 size-full rounded-3xl bg-brand-100" aria-hidden="true" />
                        <img src={story.image} alt="" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-card" />
                    </div>
                )}
                <div>
                    {story.tag && <SectionTag>{story.tag}</SectionTag>}
                    <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{story.heading}</h2>
                    <div className="mt-5 space-y-4 text-base leading-relaxed text-gray-600">
                        <Paragraphs text={story.body ?? ''} />
                    </div>
                </div>
            </Container>
        </section>
    );
}

function Stats({ items }) {
    return (
        <section className="py-8 lg:py-10">
            <Container>
                <dl
                    className={cn(
                        'grid grid-cols-2 gap-x-6 gap-y-8 rounded-3xl bg-brand-600 px-6 py-10 text-center text-white shadow-card sm:px-10',
                        statColumns[items.length],
                    )}
                >
                    {items.map((item, index) => (
                        <div key={index} className="flex flex-col-reverse gap-1">
                            <dt className="text-sm text-white/85">{item.label}</dt>
                            <dd className="font-display text-3xl font-bold sm:text-4xl">{item.value}</dd>
                        </div>
                    ))}
                </dl>
            </Container>
        </section>
    );
}

function Services({ services }) {
    return (
        <section className="bg-brand-50/60 py-16 lg:py-20">
            <Container>
                <SectionHeader align="center" tag="Our Services" title={services.heading} description={services.intro} />
                <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {services.items.map((item, index) => {
                        const Icon = aboutIcons[item.icon]?.icon ?? Sparkles;

                        return (
                            <div key={index} className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-black/5">
                                <span className="grid size-12 place-items-center rounded-xl bg-brand-50 text-brand-600">
                                    <Icon className="size-6" strokeWidth={1.75} />
                                </span>
                                <h3 className="mt-4 text-lg font-semibold text-ink">{item.title}</h3>
                                {item.description && <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{item.description}</p>}
                            </div>
                        );
                    })}
                </div>
            </Container>
        </section>
    );
}

function Steps({ steps }) {
    return (
        <section className="py-16 lg:py-20">
            <Container>
                <SectionHeader align="center" tag="Simple Process" title={steps.heading} description={steps.intro} />
                <ol className={cn('mt-12 grid gap-10 sm:grid-cols-2', stepColumns[steps.items.length])}>
                    {steps.items.map((step, index) => (
                        <li key={index} className="relative text-center">
                            {index < steps.items.length - 1 && (
                                <span
                                    className="absolute top-6 left-[calc(50%+2.5rem)] hidden w-[calc(100%-5rem)] border-t-2 border-dashed border-brand-200 lg:block"
                                    aria-hidden="true"
                                />
                            )}
                            <span className="relative mx-auto grid size-12 place-items-center rounded-full bg-brand-600 font-display text-lg font-bold text-white shadow-card ring-4 ring-brand-50">
                                {index + 1}
                            </span>
                            <h3 className="mt-4 text-lg font-semibold text-ink">{step.title}</h3>
                            {step.description && (
                                <p className="mx-auto mt-1.5 max-w-xs text-sm leading-relaxed text-gray-600">{step.description}</p>
                            )}
                        </li>
                    ))}
                </ol>
            </Container>
        </section>
    );
}

function Mission({ mission }) {
    return (
        <section className="py-8 lg:py-10">
            <Container className="grid gap-6 md:grid-cols-2">
                <div className="rounded-3xl bg-brand-600 p-8 text-white shadow-card sm:p-10">
                    <span className="grid size-12 place-items-center rounded-xl bg-white/15">
                        <Target className="size-6" />
                    </span>
                    <h2 className="mt-5 text-2xl font-bold">Our Mission</h2>
                    <p className="mt-3 leading-relaxed text-white/90">{mission.mission}</p>
                </div>
                <div className="rounded-3xl bg-white p-8 shadow-card ring-1 ring-black/5 sm:p-10">
                    <span className="grid size-12 place-items-center rounded-xl bg-brand-50 text-brand-600">
                        <Eye className="size-6" />
                    </span>
                    <h2 className="mt-5 text-2xl font-bold text-ink">Our Vision</h2>
                    <p className="mt-3 leading-relaxed text-gray-600">{mission.vision}</p>
                </div>
            </Container>
        </section>
    );
}

function WhyChooseUs({ why }) {
    return (
        <section className="bg-brand-50/60 py-16 lg:py-20">
            <Container className="grid gap-10 lg:grid-cols-3 lg:items-center">
                <div>
                    <SectionTag>Why Choose Us</SectionTag>
                    <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{why.heading}</h2>
                </div>
                <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
                    {why.items.map((item, index) => (
                        <li key={index} className="flex items-start gap-3 rounded-2xl bg-white p-5 shadow-card ring-1 ring-black/5">
                            <CircleCheck className="mt-0.5 size-5 shrink-0 text-brand-600" />
                            <span className="text-[15px] font-medium text-ink">{item}</span>
                        </li>
                    ))}
                </ul>
            </Container>
        </section>
    );
}

export default function About({ about }) {
    const { hero, story, stats, services, steps, mission, why, cta } = about;

    return (
        <>
            <Head title="About Us">{hero.subtitle && <meta head-key="description" name="description" content={hero.subtitle} />}</Head>

            <PageHeader
                title={hero.title}
                description={hero.subtitle}
                breadcrumbs={[{ label: 'About Us' }]}
                {...(hero.image ? { image: hero.image } : {})}
            />

            {story.enabled && <Story story={story} />}
            {stats.enabled && stats.items.length > 0 && <Stats items={stats.items} />}
            {services.enabled && services.items.length > 0 && <Services services={services} />}
            {steps.enabled && steps.items.length > 0 && <Steps steps={steps} />}
            {mission.enabled && <Mission mission={mission} />}
            {why.enabled && why.items.length > 0 && <WhyChooseUs why={why} />}
            {cta.enabled && (
                <CallToAction title={cta.heading} description={cta.text} actionLabel={cta.button_label} actionHref={cta.button_url} />
            )}
        </>
    );
}

About.layout = (page) => <FrontendLayout>{page}</FrontendLayout>;
