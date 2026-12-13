import { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ChevronDown, Menu, Search, User, X } from 'lucide-react';
import Container from '@/Components/Common/Container';
import Button from '@/Components/Common/Button';
import Logo from '@/Components/Common/Logo';
import { mainNavigation } from '@/Data/navigation';
import { cn } from '@/Utils/format';

function NavItem({ item, active }) {
    const className = cn(
        'inline-flex items-center gap-1 py-2 text-sm font-medium transition-colors hover:text-brand-600',
        active ? 'text-brand-600' : 'text-ink',
    );

    if (item.children) {
        return (
            <div className="group relative">
                <a href={item.href} className={className}>
                    {item.label}
                    <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" />
                </a>
                <div className="invisible absolute top-full left-1/2 z-20 w-56 -translate-x-1/2 pt-3 opacity-0 transition group-hover:visible group-hover:opacity-100">
                    <div className="rounded-xl bg-white p-2 shadow-float ring-1 ring-black/5">
                        {item.children.map((child) => (
                            <a
                                key={child.label}
                                href={child.href}
                                className="block rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-brand-50 hover:text-brand-700"
                            >
                                {child.label}
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (item.href.startsWith('/')) {
        return (
            <Link href={item.href} className={className}>
                {item.label}
            </Link>
        );
    }

    return (
        <a href={item.href} className={className}>
            {item.label}
        </a>
    );
}

function MobileMenu({ open, onClose, currentUrl }) {
    const [expanded, setExpanded] = useState(null);

    return (
        <div
            className={cn(
                'overflow-hidden border-t border-gray-100 bg-white transition-[max-height] duration-300 lg:hidden',
                open ? 'max-h-[80vh] overflow-y-auto' : 'max-h-0 border-t-0',
            )}
        >
            <Container as="nav" className="flex flex-col gap-1 py-4">
                {mainNavigation.map((item) =>
                    item.children ? (
                        <div key={item.label}>
                            <button
                                type="button"
                                onClick={() => setExpanded(expanded === item.label ? null : item.label)}
                                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-gray-50"
                                aria-expanded={expanded === item.label}
                            >
                                {item.label}
                                <ChevronDown
                                    className={cn('size-4 transition-transform', expanded === item.label && 'rotate-180')}
                                />
                            </button>
                            {expanded === item.label && (
                                <div className="ml-3 border-l border-gray-100 pl-3">
                                    {item.children.map((child) => (
                                        <a
                                            key={child.label}
                                            href={child.href}
                                            onClick={onClose}
                                            className="block rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-brand-50 hover:text-brand-700"
                                        >
                                            {child.label}
                                        </a>
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : (
                        <a
                            key={item.label}
                            href={item.href}
                            onClick={onClose}
                            className={cn(
                                'rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-gray-50',
                                item.href === currentUrl ? 'text-brand-600' : 'text-ink',
                            )}
                        >
                            {item.label}
                        </a>
                    ),
                )}

                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">
                    <Button href="#packages" onClick={onClose}>
                        Book Now
                    </Button>
                    <a
                        href="#"
                        className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-200 px-4 py-2 text-sm font-medium text-ink"
                    >
                        <User className="size-4" /> Login
                    </a>
                </div>
            </Container>
        </div>
    );
}

export default function Navbar() {
    const { url } = usePage();
    const currentUrl = url.split('?')[0];
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <header
            className={cn(
                'sticky top-0 z-50 bg-white transition-shadow',
                scrolled || open ? 'shadow-[0_4px_20px_-8px_rgb(16_24_40/0.15)]' : 'shadow-none',
            )}
        >
            <Container className="flex h-[68px] items-center justify-between gap-6">
                <Logo />

                <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
                    {mainNavigation.map((item) => (
                        <NavItem key={item.label} item={item} active={item.href === currentUrl} />
                    ))}
                </nav>

                <div className="flex items-center gap-2 sm:gap-4">
                    <button
                        type="button"
                        className="grid size-9 place-items-center rounded-full text-ink transition-colors hover:bg-gray-100"
                        aria-label="Search"
                    >
                        <Search className="size-[18px]" />
                    </button>
                    <Button href="#packages" className="hidden sm:inline-flex">
                        Book Now
                    </Button>
                    <a
                        href="#"
                        className="hidden items-center gap-1.5 text-sm font-medium text-ink hover:text-brand-600 sm:inline-flex"
                    >
                        <User className="size-[18px]" /> Login
                    </a>
                    <button
                        type="button"
                        onClick={() => setOpen(!open)}
                        className="grid size-9 place-items-center rounded-md text-ink hover:bg-gray-100 lg:hidden"
                        aria-label={open ? 'Close menu' : 'Open menu'}
                        aria-expanded={open}
                    >
                        {open ? <X className="size-5" /> : <Menu className="size-5" />}
                    </button>
                </div>
            </Container>

            <MobileMenu open={open} onClose={() => setOpen(false)} currentUrl={currentUrl} />
        </header>
    );
}
