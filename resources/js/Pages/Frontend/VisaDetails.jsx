import { useRef, useState } from "react";
import { Form, Head, Link, usePage } from "@inertiajs/react";
import {
    CalendarClock,
    CheckCircle2,
    ChevronRight,
    Clock,
    CreditCard,
    FileText,
    LogIn,
    PencilLine,
    Phone,
    PhoneCall,
    Repeat,
    Send,
    ShieldCheck,
    Upload,
    Users,
    X,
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
import { cn, formatPrice, todayIso } from "@/Utils/format";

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
                        <h3 className="flex flex-wrap items-center gap-2.5 font-semibold text-ink">
                            <CheckCircle2 className="size-5 shrink-0 text-brand-600" />
                            {group.title}
                            {group.optional && (
                                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-500">
                                    Optional
                                </span>
                            )}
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

function formatFileSize(bytes) {
    if (bytes < 1024 * 1024) {
        return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** File picker for one required document; files are sent as documents[index][]. */
function DocumentUpload({ index, document, limits, error, onFilesChange }) {
    const input = useRef(null);
    const [files, setFiles] = useState([]);
    const inputId = `visa-document-${index}`;
    const tooMany = files.length > limits.files;
    const tooLarge = files.some((file) => file.size > limits.size_mb * 1024 * 1024);

    function select(selected) {
        setFiles(selected);
        onFilesChange();
    }

    function clear() {
        input.current.value = "";
        select([]);
    }

    return (
        <div
            className={cn(
                "rounded-xl border p-4 transition-colors",
                error ? "border-red-300 bg-red-50/40" : "border-gray-200",
                files.length > 0 && !error && "border-brand-200 bg-brand-50/40",
            )}
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                    {files.length > 0 ? (
                        <CheckCircle2 className="size-4 shrink-0 text-brand-600" />
                    ) : (
                        <FileText className="size-4 shrink-0 text-gray-400" />
                    )}
                    {document.title}
                    {document.optional ? (
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-500">
                            Optional
                        </span>
                    ) : (
                        <span className="text-red-500" aria-label="required">
                            *
                        </span>
                    )}
                </p>
                <label
                    htmlFor={inputId}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 shadow-xs transition-colors hover:border-brand-300 hover:bg-brand-50 focus-within:ring-4 focus-within:ring-brand-500/15"
                >
                    <Upload className="size-3.5" />
                    {files.length > 0 ? "Change files" : "Choose files"}
                    <input
                        ref={input}
                        id={inputId}
                        type="file"
                        name={`documents[${index}][]`}
                        multiple
                        accept={limits.accept}
                        onChange={(e) => select([...e.target.files])}
                        className="sr-only"
                    />
                </label>
            </div>

            {files.length > 0 ? (
                <ul className="mt-3 space-y-1.5">
                    {files.map((file, fileIndex) => (
                        <li
                            key={`${file.name}-${fileIndex}`}
                            className="flex items-center justify-between gap-3 text-sm"
                        >
                            <span className="min-w-0 truncate text-gray-700">
                                {file.name}
                            </span>
                            <span className="shrink-0 text-xs text-gray-400 tabular-nums">
                                {formatFileSize(file.size)}
                            </span>
                        </li>
                    ))}
                    <li>
                        <button
                            type="button"
                            onClick={clear}
                            className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-red-600"
                        >
                            <X className="size-3.5" /> Remove files
                        </button>
                    </li>
                </ul>
            ) : (
                <p className="mt-1.5 text-xs text-gray-500">
                    PDF, JPG or PNG · up to {limits.files} files ·{" "}
                    {limits.size_mb} MB each
                </p>
            )}

            {(error || tooMany || tooLarge) && (
                <p className="mt-2 text-xs font-medium text-red-500">
                    {error ||
                        (tooMany
                            ? `Choose up to ${limits.files} files.`
                            : `Each file must be smaller than ${limits.size_mb} MB.`)}
                </p>
            )}
        </div>
    );
}

function documentError(errors, index) {
    const key = Object.keys(errors).find(
        (name) =>
            name === `documents.${index}` ||
            name.startsWith(`documents.${index}.`),
    );

    return key ? errors[key] : null;
}

function ApplicationForm({ visa, uploadLimits }) {
    const { auth, site } = usePage().props;
    const user = auth.user;
    const isAdmin = user?.role === "admin";
    const traveler = user && !isAdmin ? user : null;
    const payOnline = Boolean(site.online_payments) && visa.price > 0;
    const [travelers, setTravelers] = useState("1");
    const documents = visa.requirements;
    const travelerCount = Math.min(20, Math.max(1, Number.parseInt(travelers, 10) || 1));
    const total = visa.price * travelerCount;

    return (
        <section
            id="apply"
            className="scroll-mt-28 rounded-2xl bg-white p-6 shadow-card ring-1 ring-black/5 sm:p-8"
        >
            <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Apply for this visa
            </h2>
            <p className="mt-1 text-sm text-gray-500">
                {documents.length > 0
                    ? "Send your details and upload the documents below. Our visa team will check them and call you."
                    : "Send your details and our visa team will call you to start the application."}
            </p>
            {isAdmin ? (
                <p className="mt-6 rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                    You are signed in as an admin. Log in with a traveler
                    account to apply.
                </p>
            ) : (

            <Form
                action={`/visa/${visa.slug}/applications`}
                method="post"
                options={{ preserveScroll: true }}
                className="mt-6 space-y-5"
            >
                {({ errors, processing, progress, clearErrors }) => (
                    <>
                        {traveler ? (
                            <p className="text-sm text-gray-600">
                                Applying as{" "}
                                <span className="font-semibold text-ink">
                                    {traveler.name}
                                </span>
                                . You can follow the application in your
                                dashboard.
                            </p>
                        ) : (
                            <p className="rounded-xl bg-brand-50/60 p-4 text-sm text-gray-600">
                                We create your account with these details and
                                sign you in, so you can follow your application.
                                Already have an account?{" "}
                                <Link
                                    href="/login"
                                    className="font-semibold text-brand-700 hover:underline"
                                >
                                    Log in
                                </Link>{" "}
                                first.
                            </p>
                        )}
                        {errors.account && (
                            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                                {errors.account}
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
                                    defaultValue={traveler?.name ?? ""}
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
                                    defaultValue={traveler?.phone ?? ""}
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
                                    defaultValue={traveler?.email ?? ""}
                                    maxLength={255}
                                    error={errors.email}
                                />
                                {errors.email?.includes("already has an account") && (
                                    <Link
                                        href="/login"
                                        className="mt-1 inline-block text-xs font-semibold text-brand-700 hover:underline"
                                    >
                                        Log in to apply
                                    </Link>
                                )}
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
                                        value={travelers}
                                        onChange={(e) =>
                                            setTravelers(e.target.value)
                                        }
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
                        {documents.length > 0 && (
                            <fieldset>
                                <legend className="text-sm font-semibold text-ink">
                                    Documents
                                </legend>
                                <p className="mt-0.5 text-xs text-gray-500">
                                    Upload a clear scan or photo of each
                                    document marked{" "}
                                    <span className="text-red-500">*</span>.
                                    Optional ones can be skipped.
                                </p>
                                <div className="mt-3 space-y-3">
                                    {documents.map((document, index) => (
                                        <DocumentUpload
                                            key={index}
                                            index={index}
                                            document={document}
                                            limits={uploadLimits}
                                            error={documentError(errors, index)}
                                            onFilesChange={() =>
                                                clearErrors(
                                                    ...Object.keys(errors).filter(
                                                        (name) =>
                                                            name === `documents.${index}` ||
                                                            name.startsWith(`documents.${index}.`),
                                                    ),
                                                )
                                            }
                                        />
                                    ))}
                                </div>
                            </fieldset>
                        )}
                        <input
                            type="text"
                            name="website"
                            tabIndex={-1}
                            autoComplete="off"
                            className="hidden"
                            aria-hidden="true"
                        />
                        {visa.price > 0 && (
                            <div className="rounded-xl bg-gray-50 p-4 text-sm">
                                <p className="flex justify-between gap-3 text-gray-600">
                                    <span>
                                        {travelerCount}{" "}
                                        {travelerCount === 1
                                            ? "traveler"
                                            : "travelers"}{" "}
                                        × {formatPrice(visa.price)}
                                    </span>
                                    <span className="tabular-nums">
                                        {formatPrice(total)}
                                    </span>
                                </p>
                                <p className="mt-2 flex items-baseline justify-between gap-3 border-t border-gray-200 pt-2">
                                    <span className="font-semibold text-ink">
                                        Total to pay
                                    </span>
                                    <span className="font-display text-xl font-bold text-brand-700 tabular-nums">
                                        {formatPrice(total)}
                                    </span>
                                </p>
                            </div>
                        )}
                        <div className="flex flex-wrap items-center gap-3">
                            <SubmitButton
                                processing={processing}
                                processingLabel={
                                    progress && progress.percentage < 100
                                        ? `Uploading... ${Math.round(progress.percentage ?? 0)}%`
                                        : payOnline
                                          ? "Opening payment..."
                                          : "Sending..."
                                }
                                icon={payOnline ? CreditCard : Send}
                                className="sm:w-auto"
                            >
                                {payOnline
                                    ? `Apply and pay ${formatPrice(total)}`
                                    : "Send application"}
                            </SubmitButton>
                            {payOnline && (
                                <span className="flex items-center gap-1.5 text-xs text-gray-500">
                                    <ShieldCheck className="size-3.5 text-brand-600" />
                                    You pay on the secure SSLCommerz page.
                                </span>
                            )}
                        </div>
                    </>
                )}
            </Form>
            )}
        </section>
    );
}

export default function VisaDetails({
    visa,
    contacts,
    related,
    editUrl,
    uploadLimits,
}) {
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

                            <ApplicationForm
                                visa={visa}
                                uploadLimits={uploadLimits}
                            />
                        </div>

                        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
                            <div className="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-black/5">
                                <div className="bg-gradient-to-br from-brand-50 to-white px-6 py-6">
                                    <h2 className="text-center text-2xl font-bold text-ink">
                                        Cost Summary
                                    </h2>
                                    <p className="mt-1 text-center text-xs text-gray-500">
                                        Per person
                                    </p>
                                    <dl className="mt-5 space-y-2.5 text-sm">
                                        {visa.fees.map((fee, index) => (
                                            <div
                                                key={index}
                                                className="flex items-baseline justify-between gap-4"
                                            >
                                                <dt className="text-gray-600">
                                                    {fee.label}
                                                </dt>
                                                <dd className="shrink-0 font-medium text-ink tabular-nums">
                                                    {formatPrice(fee.amount)}
                                                </dd>
                                            </div>
                                        ))}
                                        <div className="flex items-baseline justify-between gap-4 border-t border-dashed border-gray-300 pt-3">
                                            <dt className="font-semibold text-ink">
                                                Total
                                            </dt>
                                            <dd className="shrink-0 font-display text-2xl font-bold text-brand-700 tabular-nums">
                                                {formatPrice(visa.price)}
                                            </dd>
                                        </div>
                                    </dl>
                                    {visa.price_note && (
                                        <p className="mt-3 text-center text-xs text-gray-500">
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
