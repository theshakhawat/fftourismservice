import { Head, usePage } from '@inertiajs/react';
import { Inbox, Newspaper, Package, Users } from 'lucide-react';
import ActivityCard from '@/Components/Admin/ActivityCard';
import KpiCard from '@/Components/Admin/KpiCard';
import PackagesOverview from '@/Components/Admin/PackagesOverview';
import RangeFilter from '@/Components/Admin/RangeFilter';
import RecentMessages from '@/Components/Admin/RecentMessages';
import RecentTravelers from '@/Components/Admin/RecentTravelers';
import SubjectBreakdown from '@/Components/Admin/SubjectBreakdown';
import PageTitle from '@/Components/Panel/PageTitle';
import AdminLayout from '@/Layouts/AdminLayout';

const dateFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

function greeting() {
    const hour = new Date().getHours();

    if (hour < 12) {
        return 'Good morning';
    }

    return hour < 17 ? 'Good afternoon' : 'Good evening';
}

export default function Dashboard({ stats, activity, messagesBySubject, recentMessages, recentUsers, packages, filters, ranges }) {
    const { user } = usePage().props.auth;
    const range = filters.range;
    const period = `in the last ${range} days`;

    const kpis = [
        {
            label: 'Registered Travelers',
            value: stats.travelers.total,
            icon: Users,
            trend: stats.travelers,
            footnote: `${stats.travelers.current} new ${period}`,
        },
        {
            label: 'Unread Messages',
            value: stats.messages.unread,
            icon: Inbox,
            trend: stats.messages,
            footnote: `${stats.messages.current} received ${period}`,
        },
        {
            label: 'Newsletter Subscribers',
            value: stats.subscribers.total,
            icon: Newspaper,
            trend: stats.subscribers,
            footnote: `${stats.subscribers.current} joined ${period}`,
        },
        {
            label: 'Tour Packages',
            value: stats.packages.total,
            icon: Package,
            footnote: `${stats.packages.featured} featured on the homepage`,
        },
    ];

    return (
        <>
            <Head title="Admin Dashboard" />

            <PageTitle
                eyebrow={dateFormat.format(new Date())}
                title={`${greeting()}, ${user.name.split(' ')[0]}`}
                description="Here's how your website is doing."
                actions={<RangeFilter value={range} options={ranges} />}
            />

            <div className="grid gap-4 sm:grid-cols-2 lg:gap-5 xl:grid-cols-4">
                {kpis.map((kpi) => (
                    <KpiCard key={kpi.label} {...kpi} />
                ))}
            </div>
            <p className="mt-2.5 text-[11px] text-gray-400">
                Percentages compare the last {range} days with the {range} days before.
            </p>

            <div className="mt-5 grid gap-4 lg:gap-5 xl:grid-cols-3">
                <ActivityCard data={activity} range={range} className="xl:col-span-2" />
                <SubjectBreakdown items={messagesBySubject} range={range} />
            </div>

            <div className="mt-4 grid gap-4 lg:mt-5 lg:gap-5 xl:grid-cols-3">
                <div className="min-w-0 xl:col-span-2">
                    <RecentMessages messages={recentMessages} />
                </div>
                <RecentTravelers users={recentUsers} />
            </div>

            <div className="mt-4 lg:mt-5">
                <PackagesOverview packages={packages} />
            </div>
        </>
    );
}

Dashboard.layout = (page) => <AdminLayout>{page}</AdminLayout>;
