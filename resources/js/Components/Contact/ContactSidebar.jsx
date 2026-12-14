import { usePage } from "@inertiajs/react";
import { MessageCircle, Phone } from "lucide-react";
import { SocialIcon } from "@/Components/Icons/SocialIcons";

export default function ContactSidebar() {
    const { site } = usePage().props;
    const tel = site.phone.replace(/[^+\d]/g, "");
    const whatsappDigits = site.whatsapp ? site.whatsapp.replace(/\D/g, "") : null;
    // wa.me needs the country code: 01712345678 → 8801712345678.
    const whatsapp = whatsappDigits?.startsWith("0") ? `88${whatsappDigits}` : whatsappDigits;

    const socials = site.socials ?? [];

    return (
        <div className="flex flex-col gap-6">
            <div className="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-black/5">
                {site.map_embed_url && (
                    <iframe
                        title={`${site.name} office location`}
                        src={site.map_embed_url}
                        className="h-64 w-full border-0 lg:h-72"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        allowFullScreen
                    />
                )}
                <div className="px-5 py-4">
                    <p className="font-display font-semibold text-ink">
                        {site.name}
                    </p>
                    <p className="mt-0.5 text-sm text-gray-500">
                        {site.address.join(", ")}
                    </p>
                </div>
            </div>

            <div className="relative isolate overflow-hidden rounded-2xl bg-brand-700 p-6 text-white shadow-card">
                <svg
                    className="absolute -right-10 -bottom-10 -z-10 size-48 text-white/10"
                    viewBox="0 0 200 200"
                    aria-hidden="true"
                >
                    <circle cx="100" cy="100" r="100" fill="currentColor" />
                </svg>
                <svg
                    className="absolute -top-8 -left-8 -z-10 size-28 text-white/5"
                    viewBox="0 0 200 200"
                    aria-hidden="true"
                >
                    <circle cx="100" cy="100" r="100" fill="currentColor" />
                </svg>

                <h3 className="text-xl font-bold">Need help right now?</h3>
                <p className="mt-1.5 text-sm text-white/85">
                    Our travel experts are ready to answer your questions.
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                    {whatsapp && (
                        <a
                            href={`https://wa.me/${whatsapp}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
                        >
                            <MessageCircle className="size-4" /> WhatsApp
                        </a>
                    )}
                    <a
                        href={`tel:${tel}`}
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-white/60 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                    >
                        <Phone className="size-4" /> Call Now
                    </a>
                </div>
            </div>

            {socials.length > 0 && (
                <div className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-black/5">
                    <h3 className="font-semibold text-ink">Follow Us</h3>
                    <p className="mt-1 text-sm text-gray-500">
                        Travel deals, tips and stories every week.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                        {socials.map((social, index) => (
                            <a
                                key={index}
                                href={social.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={social.name}
                                title={social.name}
                                className="grid size-10 place-items-center rounded-xl bg-gray-100 text-gray-600 transition-colors hover:bg-brand-600 hover:text-white"
                            >
                                <SocialIcon icon={social.icon} />
                            </a>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
