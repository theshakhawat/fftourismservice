import { useState } from "react";
import { Head, router } from "@inertiajs/react";
import {
    FileCheck2,
    Headphones,
    Search,
    ShieldCheck,
    Stamp,
    X,
} from "lucide-react";
import VisaCard from "@/Components/Cards/VisaCard";
import Container from "@/Components/Common/Container";
import PageHeader from "@/Components/Common/PageHeader";
import Pagination from "@/Components/Panel/Pagination";
import FrontendLayout from "@/Layouts/FrontendLayout";
import { cn } from "@/Utils/format";

const highlights = [
    {
        icon: FileCheck2,
        title: "Document check",
        text: "We review every paper before it goes to the embassy.",
    },
    {
        icon: Stamp,
        title: "Full application",
        text: "Forms, appointments and submission handled for you.",
    },
    {
        icon: Headphones,
        title: "Updates on call",
        text: "Our visa desk keeps you posted until the visa is ready.",
    },
];

/** Query string for the list, leaving out empty filters. */
function query(filters) {
    return Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value),
    );
}

export default function Visas({ visas, types, filters }) {
    const [search, setSearch] = useState(filters.search);
    const filtered = Boolean(filters.search || filters.type);

    function visit(next) {
        router.get("/visa", query({ ...filters, ...next }), {
            preserveState: true,
            preserveScroll: true,
        });
    }

    function submit(event) {
        event.preventDefault();
        visit({ search: search.trim() });
    }

    function clear() {
        setSearch("");
        router.get("/visa", {}, { preserveScroll: true });
    }

    const chip = (active) =>
        cn(
            "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
            active
                ? "bg-brand-600 text-white shadow-sm"
                : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-brand-50 hover:text-brand-700",
        );

    return (
        <>
            <Head title="Visa Services">
                <meta
                    name="description"
                    content="Visa application help for Bangladeshi travelers: required documents, fees and processing times."
                />
            </Head>

            <PageHeader
                title="Visa Services"
                description="Required documents, fees and processing times – and a team that handles the application for you."
                breadcrumbs={[{ label: "Visa Services" }]}
            />

            <section className="relative -mt-16 pb-16 lg:-mt-20 lg:pb-20">
                <Container>
                    <div className="rounded-2xl bg-white p-4 shadow-card ring-1 ring-black/5 sm:p-5">
                        <form
                            onSubmit={submit}
                            className="flex flex-col gap-3 sm:flex-row"
                            role="search"
                        >
                            <div className="relative flex-1">
                                <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search a country, e.g. Thailand"
                                    aria-label="Search visas by country"
                                    maxLength={100}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pr-4 pl-11 text-sm text-ink placeholder:text-gray-400 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
                                />
                            </div>
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
                            >
                                <Search className="size-4" /> Search
                            </button>
                        </form>

                        {(types.length > 1 || filtered) && (
                            <div className="mt-4 flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => visit({ type: "" })}
                                    className={chip(!filters.type)}
                                >
                                    All visas
                                </button>
                                {types.map((type) => (
                                    <button
                                        key={type}
                                        type="button"
                                        onClick={() => visit({ type })}
                                        className={chip(filters.type === type)}
                                        aria-pressed={filters.type === type}
                                    >
                                        {type}
                                    </button>
                                ))}
                                {filtered && (
                                    <button
                                        type="button"
                                        onClick={clear}
                                        className="ml-auto inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-gray-500 hover:text-ink"
                                    >
                                        <X className="size-4" /> Clear filters
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    {visas.data.length === 0 ? (
                        <div className="mt-8 flex flex-col items-center rounded-2xl bg-white px-6 py-16 text-center shadow-card ring-1 ring-black/5">
                            <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                                <ShieldCheck className="size-7" />
                            </span>
                            <h2 className="mt-4 text-lg font-semibold text-ink">
                                {filtered
                                    ? "No visas match your search"
                                    : "Visa services are coming soon"}
                            </h2>
                            <p className="mt-1 max-w-sm text-sm text-gray-500">
                                {filtered
                                    ? "Try another country or visa type."
                                    : "Please contact us for help with your visa."}
                            </p>
                            {filtered && (
                                <button
                                    type="button"
                                    onClick={clear}
                                    className="mt-5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                                >
                                    Show all visas
                                </button>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {visas.data.map((visa) => (
                                    <VisaCard key={visa.id} visa={visa} />
                                ))}
                            </div>
                            <div className="mt-10">
                                <Pagination
                                    paginator={visas}
                                    label="visas"
                                    tone="brand"
                                    preserveScroll={false}
                                />
                            </div>
                        </>
                    )}

                    <div className="mt-14 grid gap-4 rounded-2xl bg-brand-50/60 p-6 ring-1 ring-brand-100 sm:grid-cols-3 sm:p-8">
                        {highlights.map(({ icon: Icon, title, text }) => (
                            <div key={title} className="flex gap-4">
                                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white text-brand-600 shadow-sm">
                                    <Icon className="size-6" />
                                </span>
                                <div>
                                    <h2 className="font-semibold text-ink">
                                        {title}
                                    </h2>
                                    <p className="mt-1 text-sm text-gray-600">
                                        {text}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </Container>
            </section>
        </>
    );
}

Visas.layout = (page) => <FrontendLayout>{page}</FrontendLayout>;
