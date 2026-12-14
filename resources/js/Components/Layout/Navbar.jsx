import { useEffect, useState } from "react";
import { usePage } from "@inertiajs/react";
import {
    ChevronDown,
    LayoutDashboard,
    Menu,
    Search,
    User,
    X,
} from "lucide-react";
import Container from "@/Components/Common/Container";
import Button from "@/Components/Common/Button";
import Logo from "@/Components/Common/Logo";
import SmartLink from "@/Components/Common/SmartLink";
import { cn } from "@/Utils/format";

/** Login link for guests, panel link for signed-in users. */
function useAccountLink() {
    const { user } = usePage().props.auth;

    if (!user) {
        return { href: "/login", label: "Login", icon: User };
    }

    return {
        href: user.role === "admin" ? "/admin" : "/dashboard",
        label: "Dashboard",
        icon: LayoutDashboard,
    };
}

/** A menu link: opens in a new tab when the admin chose that, otherwise a normal site link. */
function MenuLink({ item, children, ...props }) {
    if (!item.url) {
        return (
            <button type="button" {...props}>
                {children}
            </button>
        );
    }

    if (item.new_tab) {
        return (
            <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                {...props}
            >
                {children}
            </a>
        );
    }

    return (
        <SmartLink href={item.url} {...props}>
            {children}
        </SmartLink>
    );
}

function isActive(item, currentUrl) {
    return (
        item.url === currentUrl ||
        item.children.some((child) => child.url === currentUrl)
    );
}

function NavItem({ item, active }) {
    const className = cn(
        "inline-flex items-center gap-1 py-2 text-sm font-medium transition-colors hover:text-brand-600",
        active ? "text-brand-600" : "text-ink",
    );

    if (item.children.length > 0) {
        return (
            <div className="group relative">
                <MenuLink
                    item={item}
                    className={className}
                    aria-haspopup="true"
                >
                    {item.label}
                    <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" />
                </MenuLink>
                <div className="invisible absolute top-full left-1/2 z-20 w-56 -translate-x-1/2 pt-3 opacity-0 transition group-hover:visible group-hover:opacity-100">
                    <div className="rounded-xl bg-white p-2 shadow-float ring-1 ring-black/5">
                        {item.children.map((child, index) => (
                            <MenuLink
                                key={`${child.label}-${index}`}
                                item={child}
                                className="block rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-brand-50 hover:text-brand-700"
                            >
                                {child.label}
                            </MenuLink>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <MenuLink item={item} className={className}>
            {item.label}
        </MenuLink>
    );
}

function MobileMenu({ open, onClose, currentUrl, navigation }) {
    const [expanded, setExpanded] = useState(null);
    const account = useAccountLink();

    return (
        <div
            className={cn(
                "overflow-hidden border-t border-gray-100 bg-white transition-[max-height] duration-300 lg:hidden",
                open ? "max-h-[80vh] overflow-y-auto" : "max-h-0 border-t-0",
            )}
        >
            <Container as="nav" className="flex flex-col gap-1 py-4">
                {navigation.menu.map((item, itemIndex) =>
                    item.children.length > 0 ? (
                        <div key={`${item.label}-${itemIndex}`}>
                            <button
                                type="button"
                                onClick={() =>
                                    setExpanded(
                                        expanded === item.label
                                            ? null
                                            : item.label,
                                    )
                                }
                                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-gray-50"
                                aria-expanded={expanded === item.label}
                            >
                                {item.label}
                                <ChevronDown
                                    className={cn(
                                        "size-4 transition-transform",
                                        expanded === item.label && "rotate-180",
                                    )}
                                />
                            </button>
                            {expanded === item.label && (
                                <div className="ml-3 border-l border-gray-100 pl-3">
                                    {item.url && (
                                        <MenuLink
                                            item={item}
                                            onClick={onClose}
                                            className="block rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-brand-50 hover:text-brand-700"
                                        >
                                            All {item.label}
                                        </MenuLink>
                                    )}
                                    {item.children.map((child, index) => (
                                        <MenuLink
                                            key={`${child.label}-${index}`}
                                            item={child}
                                            onClick={onClose}
                                            className="block rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-brand-50 hover:text-brand-700"
                                        >
                                            {child.label}
                                        </MenuLink>
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : (
                        <MenuLink
                            key={`${item.label}-${itemIndex}`}
                            item={item}
                            onClick={onClose}
                            className={cn(
                                "rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-gray-50",
                                item.url === currentUrl
                                    ? "text-brand-600"
                                    : "text-ink",
                            )}
                        >
                            {item.label}
                        </MenuLink>
                    ),
                )}

                <div
                    className={cn(
                        "mt-3 grid gap-3 border-t border-gray-100 pt-4",
                        navigation.button && "grid-cols-2",
                    )}
                >
                    {navigation.button && (
                        <Button href={navigation.button.url} onClick={onClose}>
                            {navigation.button.label}
                        </Button>
                    )}
                    <SmartLink
                        href={account.href}
                        onClick={onClose}
                        className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-200 px-4 py-2 text-sm font-medium text-ink"
                    >
                        <account.icon className="size-4" /> {account.label}
                    </SmartLink>
                </div>
            </Container>
        </div>
    );
}

export default function Navbar() {
    const { url, props } = usePage();
    const navigation = props.navigation ?? { menu: [], button: null };
    const currentUrl = url.split("?")[0];
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const account = useAccountLink();

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });

        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <header
            className={cn(
                "sticky top-0 z-50 bg-white transition-shadow",
                scrolled || open
                    ? "shadow-[0_4px_20px_-8px_rgb(16_24_40/0.15)]"
                    : "shadow-none",
            )}
        >
            <Container className="flex h-[68px] items-center justify-between gap-6">
                <Logo />

                <nav
                    className="hidden items-center gap-7 lg:flex"
                    aria-label="Main"
                >
                    {navigation.menu.map((item, index) => (
                        <NavItem
                            key={`${item.label}-${index}`}
                            item={item}
                            active={isActive(item, currentUrl)}
                        />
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
                    {navigation.button && (
                        <Button
                            href={navigation.button.url}
                            className="hidden sm:inline-flex"
                        >
                            {navigation.button.label}
                        </Button>
                    )}
                    <SmartLink
                        href={account.href}
                        className="hidden items-center gap-1.5 text-sm font-medium text-ink hover:text-brand-600 sm:inline-flex"
                    >
                        <account.icon className="size-[18px]" /> {account.label}
                    </SmartLink>
                    <button
                        type="button"
                        onClick={() => setOpen(!open)}
                        className="grid size-9 place-items-center rounded-md text-ink hover:bg-gray-100 lg:hidden"
                        aria-label={open ? "Close menu" : "Open menu"}
                        aria-expanded={open}
                    >
                        {open ? (
                            <X className="size-5" />
                        ) : (
                            <Menu className="size-5" />
                        )}
                    </button>
                </div>
            </Container>

            <MobileMenu
                open={open}
                onClose={() => setOpen(false)}
                currentUrl={currentUrl}
                navigation={navigation}
            />
        </header>
    );
}
