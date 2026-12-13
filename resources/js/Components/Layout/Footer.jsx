import { usePage } from '@inertiajs/react';
import { Mail, MapPin, Phone } from 'lucide-react';
import Container from '@/Components/Common/Container';
import Logo from '@/Components/Common/Logo';
import SmartLink from '@/Components/Common/SmartLink';
import { FacebookIcon, InstagramIcon, LinkedinIcon, YoutubeIcon } from '@/Components/Icons/SocialIcons';
import { footerQuickLinks, footerServiceLinks } from '@/Data/navigation';
import NewsletterForm from './NewsletterForm';

function FooterHeading({ children }) {
    return <h3 className="mb-4 text-base font-semibold text-white">{children}</h3>;
}

function FooterLinks({ links }) {
    return (
        <ul className="space-y-2">
            {links.map((link) => (
                <li key={link.label}>
                    <SmartLink href={link.href} className="text-sm text-gray-300 transition-colors hover:text-white">
                        {link.label}
                    </SmartLink>
                </li>
            ))}
        </ul>
    );
}

export default function Footer() {
    const { site } = usePage().props;

    const socials = [
        { label: 'Facebook', href: site.socials.facebook, icon: FacebookIcon },
        { label: 'Instagram', href: site.socials.instagram, icon: InstagramIcon },
        { label: 'YouTube', href: site.socials.youtube, icon: YoutubeIcon },
        { label: 'LinkedIn', href: site.socials.linkedin, icon: LinkedinIcon },
    ];

    return (
        <footer className="bg-footer text-gray-300">
            <Container className="grid grid-cols-2 gap-x-6 gap-y-10 pt-12 pb-10 md:grid-cols-3 lg:grid-cols-[1.35fr_0.8fr_0.85fr_1.25fr_1.25fr] lg:gap-8">
                <div className="col-span-2 md:col-span-3 lg:col-span-1">
                    <Logo variant="light" />
                    <p className="mt-4 max-w-xs text-sm leading-relaxed text-gray-300">{site.description}</p>
                    <div className="mt-5 flex gap-2">
                        {socials.map(({ label, href, icon: Icon }) => (
                            <a
                                key={label}
                                href={href}
                                aria-label={label}
                                className="grid size-8 place-items-center rounded bg-white/10 text-white transition-colors hover:bg-brand-600"
                            >
                                <Icon />
                            </a>
                        ))}
                    </div>
                </div>

                <div>
                    <FooterHeading>Quick Links</FooterHeading>
                    <FooterLinks links={footerQuickLinks} />
                </div>

                <div>
                    <FooterHeading>Our Services</FooterHeading>
                    <FooterLinks links={footerServiceLinks} />
                </div>

                <div className="col-span-2 md:col-span-1">
                    <FooterHeading>Contact Us</FooterHeading>
                    <ul className="space-y-3 text-sm">
                        <li>
                            <a href={`tel:${site.phone.replace(/[^+\d]/g, '')}`} className="flex gap-3 hover:text-white">
                                <Phone className="mt-0.5 size-4 shrink-0" /> {site.phone}
                            </a>
                        </li>
                        <li>
                            <a href={`mailto:${site.email}`} className="flex gap-3 break-all hover:text-white">
                                <Mail className="mt-0.5 size-4 shrink-0" /> {site.email}
                            </a>
                        </li>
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
                    </ul>
                </div>

                <div className="col-span-2 md:col-span-3 lg:col-span-1">
                    <FooterHeading>Newsletter</FooterHeading>
                    <p className="mb-4 max-w-xs text-sm leading-relaxed">Subscribe for the latest travel deals and updates.</p>
                    <NewsletterForm />
                </div>
            </Container>

            <div className="border-t border-white/10">
                <Container className="py-5 text-center text-xs text-gray-400">
                    © {new Date().getFullYear()} {site.name}. All rights reserved.
                </Container>
            </div>
        </footer>
    );
}
