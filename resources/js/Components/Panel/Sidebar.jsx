import { Link, usePage } from '@inertiajs/react';
import { LogOut } from 'lucide-react';
import Logo from '@/Components/Common/Logo';
import SmartLink from '@/Components/Common/SmartLink';
import Avatar from '@/Components/Panel/Avatar';
import { isNavigationItemActive } from '@/Data/panelNavigation';
import { cn } from '@/Utils/format';

const tones = {
    light: {
        aside: 'bg-white border-r border-gray-200/70',
        heading: 'text-gray-400',
        link: 'text-gray-600 hover:bg-gray-100/70 hover:text-ink',
        active: 'bg-brand-50 text-brand-700 font-semibold',
        indicator: 'bg-brand-600',
        icon: 'text-gray-400 group-hover:text-gray-600',
        activeIcon: 'text-brand-600',
        soon: 'bg-gray-100 text-gray-500',
        badge: 'bg-brand-600 text-white',
        divider: 'border-gray-200/70',
        name: 'text-ink',
        meta: 'text-gray-500',
        logout: 'text-gray-400 hover:bg-gray-100 hover:text-red-600',
    },
    dark: {
        aside: 'bg-[#0f1716] border-r border-white/5',
        heading: 'text-white/35',
        link: 'text-white/65 hover:bg-white/[0.06] hover:text-white',
        active: 'bg-white/[0.08] text-white font-semibold',
        indicator: 'bg-brand-400',
        icon: 'text-white/40 group-hover:text-white/70',
        activeIcon: 'text-brand-400',
        soon: 'bg-white/[0.06] text-white/40',
        badge: 'bg-brand-500 text-white',
        divider: 'border-white/[0.07]',
        name: 'text-white',
        meta: 'text-white/45',
        logout: 'text-white/45 hover:bg-white/[0.06] hover:text-red-300',
    },
};

function NavLink({ item, active, styles, count, onNavigate }) {
    const { label, href, icon: Icon, soon } = item;

    const content = (
        <>
            {active && <span className={cn('absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r-full', styles.indicator)} />}
            <Icon className={cn('size-[18px] shrink-0 transition-colors', active ? styles.activeIcon : styles.icon)} />
            <span className="truncate">{label}</span>
            {count > 0 && (
                <span className={cn('ml-auto rounded-full px-1.5 py-px text-[10px] font-bold tabular-nums', styles.badge)}>
                    {count > 99 ? '99+' : count}
                </span>
            )}
            {soon && !count && (
                <span className={cn('ml-auto rounded px-1.5 py-0.5 text-[9px] font-semibold tracking-wide uppercase', styles.soon)}>
                    Soon
                </span>
            )}
        </>
    );

    const base = 'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] transition-colors';

    if (soon) {
        return (
            <span className={cn(base, styles.link, 'cursor-default opacity-55 hover:bg-transparent')} title="Coming soon">
                {content}
            </span>
        );
    }

    return (
        <SmartLink
            href={href}
            onClick={onNavigate}
            className={cn(base, active ? styles.active : styles.link)}
            aria-current={active ? 'page' : undefined}
        >
            {content}
        </SmartLink>
    );
}

export default function Sidebar({ label, groups, tone = 'light', onNavigate }) {
    const { url, props } = usePage();
    const { user } = props.auth;
    const currentPath = url.split(/[?#]/)[0];
    const styles = tones[tone];

    return (
        <aside className={cn('flex h-full w-[264px] flex-col', styles.aside)}>
            <div className={cn('flex h-16 shrink-0 items-center border-b px-5', styles.divider)}>
                <Logo variant={tone === 'dark' ? 'light' : 'dark'} />
            </div>

            <nav className="scrollbar-none flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label={label}>
                {groups.map((group) => (
                    <div key={group.heading}>
                        <p className={cn('mb-1.5 px-3 text-[10.5px] font-semibold tracking-[0.08em] uppercase', styles.heading)}>
                            {group.heading}
                        </p>
                        <ul className="space-y-0.5">
                            {group.items.map((item) => (
                                <li key={item.label}>
                                    <NavLink
                                        item={item}
                                        active={isNavigationItemActive(currentPath, item.href)}
                                        styles={styles}
                                        count={item.badge ? (props.notifications?.[item.badge] ?? 0) : 0}
                                        onNavigate={onNavigate}
                                    />
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </nav>

            <div className={cn('flex items-center gap-3 border-t p-4', styles.divider)}>
                <Avatar name={user.name} src={user.avatar} />
                <div className="min-w-0 flex-1 leading-tight">
                    <p className={cn('truncate text-sm font-semibold', styles.name)}>{user.name}</p>
                    <p className={cn('truncate text-xs', styles.meta)}>{user.email}</p>
                </div>
                <Link
                    href="/logout"
                    method="post"
                    as="button"
                    className={cn('grid size-8 shrink-0 place-items-center rounded-lg transition-colors', styles.logout)}
                    aria-label="Log out"
                    title="Log out"
                >
                    <LogOut className="size-4" />
                </Link>
            </div>
        </aside>
    );
}
