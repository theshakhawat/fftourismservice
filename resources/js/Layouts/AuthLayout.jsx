import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Headset, ShieldCheck, Star } from 'lucide-react';
import Logo from '@/Components/Common/Logo';

const perks = [
    { icon: ShieldCheck, text: 'Secure booking & trusted local partners' },
    { icon: Headset, text: '24/7 support before, during and after your trip' },
    { icon: Star, text: 'Hand-picked tours across Bangladesh & abroad' },
];

export default function AuthLayout({ children }) {
    const { site } = usePage().props;

    return (
        <div className="flex min-h-screen bg-white">
            <aside className="relative hidden w-[46%] max-w-[720px] overflow-hidden lg:block">
                <img src="/images/hero.jpg" alt="" className="absolute inset-0 size-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-br from-brand-950/90 via-brand-900/70 to-black/40" />

                <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
                    <Logo variant="light" />

                    <div className="max-w-md">
                        <h2 className="font-display text-4xl leading-tight font-bold text-white xl:text-[44px]">
                            Your next great journey starts here.
                        </h2>
                        <p className="mt-4 text-[15px] leading-relaxed text-white/75">{site.description}</p>

                        <ul className="mt-8 space-y-3.5">
                            {perks.map(({ icon: Icon, text }) => (
                                <li key={text} className="flex items-center gap-3 text-sm text-white/90">
                                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10 ring-1 ring-white/20">
                                        <Icon className="size-4" />
                                    </span>
                                    {text}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <p className="text-xs text-white/50">
                        &copy; {new Date().getFullYear()} {site.name}. All rights reserved.
                    </p>
                </div>
            </aside>

            <main className="flex flex-1 flex-col">
                <div className="flex items-center justify-between gap-4 px-5 py-5 sm:px-10">
                    <Logo className="lg:invisible" />
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 transition-colors hover:text-brand-600"
                    >
                        <ArrowLeft className="size-4" />
                        <span className="hidden sm:inline">Back to website</span>
                        <span className="sm:hidden">Home</span>
                    </Link>
                </div>

                <div className="flex flex-1 items-center justify-center px-5 pt-4 pb-14 sm:px-10">
                    <div className="w-full max-w-[440px] animate-fade-in">{children}</div>
                </div>
            </main>
        </div>
    );
}
