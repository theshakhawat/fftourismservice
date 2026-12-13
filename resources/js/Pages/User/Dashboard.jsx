import { Head } from '@inertiajs/react';
import { CalendarDays, Compass, Headset, Mail, Phone, UserRound } from 'lucide-react';
import Button from '@/Components/Common/Button';
import PackageCard from '@/Components/Cards/PackageCard';
import PageTitle from '@/Components/Panel/PageTitle';
import PanelCard from '@/Components/Panel/PanelCard';
import UserLayout from '@/Layouts/UserLayout';

function firstName(name) {
    return name.split(' ')[0];
}

export default function Dashboard({ account, recommendedPackages }) {
    const details = [
        { icon: UserRound, label: 'Full name', value: account.name },
        { icon: Mail, label: 'Email', value: account.email },
        { icon: Phone, label: 'Phone', value: account.phone || 'Not added' },
        { icon: CalendarDays, label: 'Member since', value: account.member_since },
    ];

    return (
        <>
            <Head title="My Dashboard" />

            <PageTitle
                title={`Welcome, ${firstName(account.name)}!`}
                description="Here's everything about your account and trips in one place."
            />

            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 p-6 text-white sm:p-8">
                <Compass className="absolute -right-6 -bottom-8 size-44 text-white/10" aria-hidden="true" />
                <div className="relative max-w-xl">
                    <h2 className="font-display text-xl font-bold sm:text-2xl">Ready for your next adventure?</h2>
                    <p className="mt-2 text-sm leading-relaxed text-white/80">
                        Browse our latest tour packages or talk to our travel experts to plan a trip that fits you.
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3">
                        <Button href="/#packages" variant="white" rounded="full">
                            <Compass className="size-4" /> Explore Packages
                        </Button>
                        <Button href="/contact" variant="outline" rounded="full">
                            <Headset className="size-4" /> Talk to an Expert
                        </Button>
                    </div>
                </div>
            </div>

            <div className="mt-8 grid gap-8 xl:grid-cols-3">
                <PanelCard title="Account Details" className="xl:col-span-1" bodyClassName="p-0 sm:p-0">
                    <dl className="divide-y divide-gray-100">
                        {details.map(({ icon: Icon, label, value }) => (
                            <div key={label} className="flex items-center gap-3.5 px-5 py-4 sm:px-6">
                                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gray-50 text-gray-500">
                                    <Icon className="size-4" />
                                </span>
                                <div className="min-w-0">
                                    <dt className="text-xs text-gray-500">{label}</dt>
                                    <dd className="truncate text-sm font-semibold text-ink">{value}</dd>
                                </div>
                            </div>
                        ))}
                    </dl>
                </PanelCard>

                <PanelCard title="My Bookings" className="xl:col-span-2">
                    <div className="flex flex-col items-center py-8 text-center">
                        <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                            <CalendarDays className="size-7" />
                        </span>
                        <h3 className="mt-4 font-semibold text-ink">No bookings yet</h3>
                        <p className="mt-1 max-w-sm text-sm text-gray-500">
                            When you book a tour, it will show up here with its dates and status.
                        </p>
                        <Button href="/#packages" className="mt-5" rounded="full">
                            Find a Tour
                        </Button>
                    </div>
                </PanelCard>
            </div>

            {recommendedPackages.length > 0 && (
                <section className="mt-10">
                    <h2 className="mb-5 font-display text-xl font-bold text-ink">Recommended for You</h2>
                    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                        {recommendedPackages.map((tourPackage) => (
                            <PackageCard key={tourPackage.id} tourPackage={tourPackage} />
                        ))}
                    </div>
                </section>
            )}
        </>
    );
}

Dashboard.layout = (page) => <UserLayout>{page}</UserLayout>;
