import { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { ChevronRight, ExternalLink, Menu, X } from 'lucide-react';
import FlashToast from '@/Components/Panel/FlashToast';
import NotificationMenu from '@/Components/Panel/NotificationMenu';
import Sidebar from '@/Components/Panel/Sidebar';
import UserMenu from '@/Components/Panel/UserMenu';
import { findNavigationItem } from '@/Data/panelNavigation';
import { cn } from '@/Utils/format';

/**
 * Shared frame for the user and admin panels: sidebar (drawer on mobile) + top bar + content.
 */
export default function PanelShell({ label, rootLabel, rootHref, navigation, accountLinks = [], tone = 'light', children }) {
    const [drawerOpen, setDrawerOpen] = useState(false);
    const { url } = usePage();
    const current = findNavigationItem(navigation, url.split(/[?#]/)[0]);

    useEffect(() => router.on('navigate', () => setDrawerOpen(false)), []);

    useEffect(() => {
        if (!drawerOpen) {
            return undefined;
        }

        const onKeyDown = (event) => event.key === 'Escape' && setDrawerOpen(false);
        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, [drawerOpen]);

    return (
        <div className="min-h-screen bg-[#f6f7f9]">
            <div className="fixed inset-y-0 left-0 z-40 hidden lg:block">
                <Sidebar label={label} groups={navigation} tone={tone} />
            </div>

            {/* Mobile drawer */}
            <div className={cn('fixed inset-0 z-50 lg:hidden', drawerOpen ? 'visible' : 'invisible')} aria-hidden={!drawerOpen}>
                <div
                    className={cn(
                        'absolute inset-0 bg-gray-950/50 backdrop-blur-[2px] transition-opacity duration-300',
                        drawerOpen ? 'opacity-100' : 'opacity-0',
                    )}
                    onClick={() => setDrawerOpen(false)}
                />
                <div
                    className={cn(
                        'absolute inset-y-0 left-0 shadow-float transition-transform duration-300 ease-out',
                        drawerOpen ? 'translate-x-0' : '-translate-x-full',
                    )}
                >
                    <Sidebar label={label} groups={navigation} tone={tone} onNavigate={() => setDrawerOpen(false)} />
                    <button
                        type="button"
                        onClick={() => setDrawerOpen(false)}
                        className="absolute top-3.5 -right-11 grid size-9 place-items-center rounded-lg bg-white/95 text-ink shadow"
                        aria-label="Close menu"
                    >
                        <X className="size-5" />
                    </button>
                </div>
            </div>

            <div className="lg:pl-[264px]">
                <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-gray-200/70 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
                    <button
                        type="button"
                        onClick={() => setDrawerOpen(true)}
                        className="-ml-1 grid size-9 place-items-center rounded-lg text-ink hover:bg-gray-100 lg:hidden"
                        aria-label="Open menu"
                    >
                        <Menu className="size-5" />
                    </button>

                    <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-sm sm:flex">
                        <Link href={rootHref} className="text-gray-500 transition-colors hover:text-ink">
                            {rootLabel}
                        </Link>
                        {current && (
                            <>
                                {current.group.heading !== rootLabel && (
                                    <>
                                        <ChevronRight className="size-3.5 text-gray-300" />
                                        <span className="text-gray-500">{current.group.heading}</span>
                                    </>
                                )}
                                <ChevronRight className="size-3.5 text-gray-300" />
                                <span className="truncate font-semibold text-ink" aria-current="page">
                                    {current.item.label}
                                </span>
                            </>
                        )}
                    </nav>

                    <div className="ml-auto flex items-center gap-1 sm:gap-2">
                        <a
                            href="/"
                            target="_blank"
                            rel="noreferrer"
                            className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-ink md:inline-flex"
                        >
                            <ExternalLink className="size-4" /> View site
                        </a>
                        <NotificationMenu />
                        <span className="mx-1 hidden h-6 w-px bg-gray-200 sm:block" />
                        <UserMenu links={accountLinks} />
                    </div>
                </header>

                <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
            </div>

            <FlashToast />
        </div>
    );
}
