import { Form, Head, Link } from "@inertiajs/react";
import {
    CalendarClock,
    CheckCircle2,
    ChevronRight,
    Clock,
    FileText,
    LogIn,
    PencilLine,
    Phone,
    PhoneCall,
    Repeat,
    Send,
    Users,
} from "lucide-react";
import VisaCard from "@/Components/Cards/VisaCard";
import Container from "@/Components/Common/Container";
import PageHeader from "@/Components/Common/PageHeader";
import FormField from "@/Components/Form/FormField";
import SubmitButton from "@/Components/Form/SubmitButton";
import TextArea from "@/Components/Form/TextArea";
import TextInput from "@/Components/Form/TextInput";
import PhoneInput from "@/Components/Form/PhoneInput";
import FrontendLayout from "@/Layouts/FrontendLayout";
import { formatPrice, todayIso } from "@/Utils/format";

function Fact({ icon: Icon, label, value }) {
    return (
        <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="size-5" />
            </span>
            <div className="min-w-0">
                <p className="text-xs font-semibold tracking-wide text-brand-700 uppercase">
                    {label}
                </p>
                <p className="mt-0.5 text-sm font-medium text-ink">{value}</p>
            </div>
        </div>
    );
}

function Requirements({ visa }) {
    return (
        <section className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-black/5 sm:p-8">
            <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                {visa.country} Visa Apply for Bangladeshi – Required Documents
            </h2>
            <ol className="mt-6 space-y-6">
                {visa.requirements.map((group, index) => (
                    <li key={index}>
                        <h3 className="flex items-center gap-2.5 font-semibold text-ink">
                            <CheckCircle2 className="size-5 shrink-0 text-brand-600" />
                            {group.title}
                        </h3>
                        {group.points.length > 0 && (
                            <ul className="mt-2.5 space-y-2 pl-7">
                                {group.points.map((point, pointIndex) => (
                                    <li
                                        key={pointIndex}
                                        className="flex gap-2 text-[15px] leading-relaxed text-gray-600"
                                    >
                                        <ChevronRight className="mt-1 size-4 shrink-0 text-brand-500" />
                                        {point}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </li>
                ))}
            </ol>
        </section>
    );
}

function ApplicationForm({ visa }) {
    return (
        <section
            id="apply"
            className="scroll-mt-28 rounded-2xl bg-white p-6 shadow-card ring-1 ring-black/5 sm:p-8"
        >
            <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Apply for this visa
            </h2>
            <p className="mt-1 text-sm text-gray-500">
                Send your details and our visa team will call you to start the
                application.
            </p>

            <Form
                action={`/visa/${visa.slug}/applications`}
                method="post"
                options={{ preserveScroll: true }}
                resetOnSuccess
                className="mt-6 space-y-5"
            >
                {({ errors, processing, wasSuccessful }) => (
                    <>
                        {wasSuccessful && (
                            <p
                                role="status"
                                className="flex items-start gap-2 rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-800"
                            >
                                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand-600" />
                                <span>
                                    <span className="font-semibold">
                                        Thank you! Your request was sent.
                                    </span>{" "}
                                    Our visa team will call you soon.
                                </span>
                            </p>
                        )}
                        <div className="grid gap-5 sm:grid-cols-2">
                            <FormField
                                label="Full name"
                                htmlFor="visa-name"
                                required
                                error={errors.name}
                            >
                                <TextInput
                                    id="visa-name"
                                    name="name"
                                    autoComplete="name"
                                    placeholder="As written in your passport"
                                    maxLength={100}
                                    error={errors.name}
                                />
                            </FormField>
                            <FormField
                                label="Phone"
                                htmlFor="visa-phone"
                                required
                                error={errors.phone}
                            >
                                <PhoneInput
                                    id="visa-phone"
                                    name="phone"
                                    error={errors.phone}
                                />
                            </FormField>
                            <FormField
                                label="Email"
                                htmlFor="visa-email"
                                required
                                error={errors.email}
                            >
                                <TextInput
                                    id="visa-email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="you@example.com"
                                    maxLength={255}
                                    error={errors.email}
                                />
                            </FormField>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    label="Travelers"
                                    htmlFor="visa-travelers"
                                    required
                                    error={errors.travelers}
                                >
                                    <TextInput
                                        id="visa-travelers"
                                        name="travelers"
                                        type="number"
                                        min={1}
                                        max={20}
                                        placeholder="1"
                                        error={errors.travelers}
                                    />
                                </FormField>
                                <FormField
                                    label="Travel date"
                                    htmlFor="visa-date"
                                    error={errors.travel_date}
                                >
                                    <TextInput
                                        id="visa-date"
                                        name="travel_date"
                                        type="date"
                                        min={todayIso()}
                                        error={errors.travel_date}
                                    />
                                </FormField>
                            </div>
                        </div>
                        <FormField
                            label="Message"
                            htmlFor="visa-message"
                            error={errors.message}
                            hint="Optional"
                        >
                            <TextArea
                                id="visa-message"
                                name="message"
                                rows={4}
                                maxLength={2000}
                                placeholder="Anything we should know, e.g. a previous refusal or a fixed travel date"
                                error={errors.message}
                            />
                        </FormField>
                        <input
                            type="text"
                            name="website"
                            tabIndex={-1}
                            autoComplete="off"
                            className="hidden"
                            aria-hidden="true"
                        />
                        <SubmitButton
                            processing={processing}
                            processingLabel="Sending..."
                            icon={Send}
                            className="sm:w-auto"
                        >
                            Send application request
                        </SubmitButton>
                    </>
                )}
            </Form>
        </section>
    );
}

export default function VisaDetails({ visa, contacts, related, editUrl }) {
    const facts = [
        visa.processing_time && {
            icon: Clock,
            label: "Processing time",
            value: visa.processing_time,
        },
        visa.validity && {
            icon: CalendarClock,
            label: "Validity",
            value: visa.validity,
        },
        visa.entry_type && {
            icon: Repeat,
            label: "Entry",
            value: visa.entry_type,
        },
        { icon: FileText, label: "Visa type", value: visa.visa_type },
    ].filter(Boolean);

    return (
        <>
            <Head title={visa.title}>
                <meta
                    name="description"
                    content={
                        visa.overview ||
                        `${visa.country} ${visa.visa_type} requirements, fee and processing time for Bangladeshi travelers.`
                    }
                />
            </Head>

            <PageHeader
                title={`${visa.country} ${visa.visa_type}`}
                breadcrumbs={[
                    { label: "Visa Services", href: "/visa" },
                    { label: visa.country },
                ]}
                image={visa.image ?? undefined}
            />

            <section className="relative -mt-16 pb-16 lg:-mt-20 lg:pb-20">
                <Container>
                    {editUrl && (
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 text-sm shadow-card ring-1 ring-black/5">
                            <span className="text-gray-600">
                                {visa.is_published
                                    ? "You are viewing this visa as an admin."
                                    : "This visa is hidden. Only admins can see it."}
                            </span>
                            <Link
                                href={editUrl}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 font-semibold text-white hover:bg-brand-700"
                            >
                                <PencilLine className="size-4" /> Edit visa
                            </Link>
                        </div>
                    )}

                    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] xl:gap-10">
                        <div className="min-w-0 space-y-6">
                            <div className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-black/5 sm:p-8">
                                <h1 className="text-2xl leading-tight font-bold tracking-tight text-ink sm:text-3xl lg:text-4xl">
                                    {visa.title}
                                </h1>
                                <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-[15px]">
                                    <div className="flex gap-1.5">
                                        <dt className="font-semibold text-ink">
                                            Country:
                                        </dt>
                                        <dd className="text-gray-500">
                                            {visa.country}
                                        </dd>
                                    </div>
                                    <div className="flex gap-1.5">
                                        <dt className="font-semibold text-ink">
                                            Visa Type:
                                        </dt>
                                        <dd className="text-gray-500">
                                            {visa.visa_type}
                                        </dd>
                                    </div>
                                </dl>
                                {visa.overview && (
                                    <p className="mt-5 leading-relaxed whitespace-pre-line text-gray-600">
                                        {visa.overview}
                                    </p>
                                )}
                                <div className="mt-6 grid gap-5 border-t border-gray-100 pt-6 sm:grid-cols-2">
                                    {facts.map((fact) => (
                                        <Fact key={fact.label} {...fact} />
                                    ))}
                                </div>
                            </div>

                            {visa.requirements.length > 0 && (
                                <Requirements visa={visa} />
                            )}

                            {visa.notes_html && (
                                <section className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-black/5 sm:p-8">
                                    <div
                                        className="blog-content"
                                        dangerouslySetInnerHTML={{
                                            __html: visa.notes_html,
                                        }}
                                    />
                                </section>
                            )}

                            <ApplicationForm visa={visa} />
                        </div>

                        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
                            <div className="overflow-hidden rounded-2xl bg-white text-center shadow-card ring-1 ring-black/5">
                                <div className="bg-gradient-to-br from-brand-50 to-white px-6 py-7">
                                    <h2 className="text-2xl font-bold text-ink">
                                        Cost Summary
                                    </h2>
                                    <p className="mt-2">
                                        <span className="font-display text-3xl font-bold text-brand-700">
                                            {formatPrice(visa.price)}
                                        </span>
                                        <span className="ml-1 text-sm text-gray-500">
                                            per person
                                        </span>
                                    </p>
                                    {visa.price_note && (
                                        <p className="mt-2 text-sm text-gray-500">
                                            {visa.price_note}
                                        </p>
                                    )}
                                </div>
                                <div className="border-t border-gray-100 p-5">
                                    <a
                                        href="#apply"
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
                                    >
                                        <LogIn className="size-4" /> Apply Now
                                    </a>
                                </div>
                            </div>

                            {contacts.length > 0 && (
                                <div className="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-black/5">
                                    <h2 className="flex items-center justify-center gap-2 bg-brand-600 px-5 py-4 text-lg font-semibold text-white">
                                        <PhoneCall className="size-5" /> Call
                                        for Visa Information
                                    </h2>
                                    <ul className="divide-y divide-gray-100 px-5 py-2">
                                        {contacts.map((contact, index) => (
                                            <li key={index}>
                                                <a
                                                    href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}
                                                    className="group flex items-center justify-between gap-3 py-3 text-sm"
                                                >
                                                    <span className="font-semibold text-ink uppercase">
                                                        {contact.name}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1.5 font-medium text-gray-700 tabular-nums group-hover:text-brand-700">
                                                        <Phone className="size-3.5 text-brand-600" />{" "}
                                                        {contact.phone}
                                                    </span>
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <div className="flex gap-3 rounded-2xl bg-brand-50/70 p-5 ring-1 ring-brand-100">
                                <Users className="size-5 shrink-0 text-brand-600" />
                                <p className="text-sm text-gray-600">
                                    Fees can change when the embassy updates
                                    them. We confirm the final amount before you
                                    pay.
                                </p>
                            </div>
                        </aside>
                    </div>
                </Container>

                {related.length > 0 && (
                    <Container className="mt-14">
                        <div className="flex items-end justify-between gap-4">
                            <h2 className="text-2xl font-bold tracking-tight text-ink">
                                Other visa services
                            </h2>
                            <Link
                                href="/visa"
                                className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800"
                            >
                                All visas <ChevronRight className="size-4" />
                            </Link>
                        </div>
                        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {related.map((item) => (
                                <VisaCard key={item.id} visa={item} />
                            ))}
                        </div>
                    </Container>
                )}
            </section>
        </>
    );
}

VisaDetails.layout = (page) => <FrontendLayout>{page}</FrontendLayout>;
