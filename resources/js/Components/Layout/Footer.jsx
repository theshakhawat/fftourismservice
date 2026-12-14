import { usePage } from '@inertiajs/react';
import { Mail, MapPin, Phone } from 'lucide-react';
import Container from '@/Components/Common/Container';
import Logo from '@/Components/Common/Logo';
import SmartLink from '@/Components/Common/SmartLink';
import { SocialIcon } from '@/Components/Icons/SocialIcons';
import NewsletterForm from './NewsletterForm';

function FooterHeading({ children }) {
    return <h3 className="mb-4 text-base font-semibold text-white">{children}</h3>;
}

const linkClass = 'text-sm text-gray-300 transition-colors hover:text-white';

/** Fills {year} and {site} in the admin's copyright line. */
function copyrightText(template, siteName) {
    return template.replaceAll('{year}', String(new Date().getFullYear())).replaceAll('{site}', siteName);
}

function FooterLinks({ links }) {
    return (
        <ul className="space-y-2">
            {links.map((link, index) => (
                <li key={index}>
                    {link.new_tab ? (
                        <a href={link.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                            {link.label}
                        </a>
                    ) : (
                        <SmartLink href={link.url} className={linkClass}>
                            {link.label}
                        </SmartLink>
                    )}
                </li>
            ))}
        </ul>
    );
}

export default function Footer() {
    const { site, footer } = usePage().props;

    const socials = footer.show_socials ? (site.socials ?? []) : [];
    const contact = footer.contact;
    const hasContactLines = contact && (contact.show_phone || contact.show_email || (contact.show_address && site.address.length > 0));

    // Desktop column widths: brand block, each link column, contact, newsletter.
    const columnWidths = [
        '1.35fr',
        ...footer.columns.map(() => '0.85fr'),
        ...(hasContactLines ? ['1.25fr'] : []),
        ...(footer.newsletter ? ['1.25fr'] : []),
    ];

    return (
        <footer className="bg-footer text-gray-300">
            <Container
                className="grid grid-cols-2 gap-x-6 gap-y-10 pt-12 pb-10 md:grid-cols-3 lg:grid-cols-(--footer-columns) lg:gap-8"
                style={{ '--footer-columns': columnWidths.map((width) => `minmax(0,${width})`).join(' ') }}
            >
                <div className="col-span-2 md:col-span-3 lg:col-span-1">
                    <Logo variant="light" />
                    {footer.description && (
                        <p className="mt-4 max-w-xs text-sm leading-relaxed text-gray-300">{footer.description}</p>
                    )}
                    {socials.length > 0 && (
                        <div className="mt-5 flex flex-wrap gap-2">
                            {socials.map((social, index) => (
                                <a
                                    key={index}
                                    href={social.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={social.name}
                                    title={social.name}
                                    className="grid size-8 place-items-center rounded bg-white/10 text-white transition-colors hover:bg-brand-600"
                                >
                                    <SocialIcon icon={social.icon} />
                                </a>
                            ))}
                        </div>
                    )}
                </div>

                {footer.columns.map((column, index) => (
                    <div key={index}>
                        <FooterHeading>{column.title}</FooterHeading>
                        <FooterLinks links={column.links} />
                    </div>
                ))}

                {hasContactLines && (
                    <div className="col-span-2 md:col-span-1">
                        <FooterHeading>{contact.title}</FooterHeading>
                        <ul className="space-y-3 text-sm">
                            {contact.show_phone && (
                                <li>
                                    <a href={`tel:${site.phone.replace(/[^+\d]/g, '')}`} className="flex gap-3 hover:text-white">
                                        <Phone className="mt-0.5 size-4 shrink-0" /> {site.phone}
                                    </a>
                                </li>
                            )}
                            {contact.show_email && (
                                <li>
                                    <a href={`mailto:${site.email}`} className="flex gap-3 break-all hover:text-white">
                                        <Mail className="mt-0.5 size-4 shrink-0" /> {site.email}
                                    </a>
                                </li>
                            )}
                            {contact.show_address && site.address.length > 0 && (
                                <li className="flex gap-3">
                                    <MapPin className="mt-0.5 size-4 shrink-0" />
                                    <address className="not-italic">
                                        {site.address.map((line) => (
                                            <span key={line} className="block">
                                                {line}
                                            </span>
                                        ))}
                                    </address>
                                </li>
                            )}
                        </ul>
                    </div>
                )}

                {footer.newsletter && (
                    <div className="col-span-2 md:col-span-3 lg:col-span-1">
                        <FooterHeading>{footer.newsletter.title}</FooterHeading>
                        {footer.newsletter.text && (
                            <p className="mb-4 max-w-xs text-sm leading-relaxed">{footer.newsletter.text}</p>
                        )}
                        <NewsletterForm />
                    </div>
                )}
            </Container>

            <div className="border-t border-white/10">
                <Container className="py-5 text-center text-xs text-gray-400">{copyrightText(footer.copyright, site.name)}</Container>
            </div>
        </footer>
    );
}
