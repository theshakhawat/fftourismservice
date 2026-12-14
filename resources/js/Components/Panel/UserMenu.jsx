import { Link, usePage } from '@inertiajs/react';
import { Menu, MenuButton, MenuItem, MenuItems, MenuSeparator } from '@headlessui/react';
import { ChevronDown, LogOut } from 'lucide-react';
import Avatar from '@/Components/Panel/Avatar';
import { cn } from '@/Utils/format';

/**
 * Account dropdown in the panel top bar: the given links, then Log out.
 */
export default function UserMenu({ links = [] }) {
    const { url, props } = usePage();
    const { user } = props.auth;
    const currentPath = url.split(/[?#]/)[0];

    return (
        <Menu as="div" className="relative">
            <MenuButton className="flex items-center gap-2.5 rounded-full py-1 pr-2 pl-1 transition-colors hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 data-open:bg-gray-100">
                <Avatar name={user.name} src={user.avatar} />
                <span className="hidden text-left leading-tight sm:block">
                    <span className="block max-w-40 truncate text-sm font-semibold text-ink">{user.name}</span>
                    <span className="block text-xs text-gray-500">{user.role_label}</span>
                </span>
                <ChevronDown className="size-4 text-gray-400 transition-transform in-data-open:rotate-180" />
            </MenuButton>

            <MenuItems
                anchor="bottom end"
                transition
                className="z-50 w-64 origin-top-right rounded-xl bg-white p-1.5 shadow-float ring-1 ring-black/5 [--anchor-gap:8px] transition duration-150 ease-out focus:outline-none data-closed:scale-95 data-closed:opacity-0"
            >
                <div className="flex items-center gap-3 px-3 py-2.5">
                    <Avatar name={user.name} src={user.avatar} />
                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                        <p className="truncate text-xs text-gray-500">{user.email}</p>
                    </div>
                </div>

                <MenuSeparator className="my-1 h-px bg-gray-100" />

                {links.map(({ label, href, icon: Icon }) => (
                    <MenuItem key={href}>
                        <Link
                            href={href}
                            className={cn(
                                'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-600 data-focus:bg-gray-50 data-focus:text-ink',
                                currentPath === href && 'font-semibold text-ink',
                            )}
                        >
                            <Icon className="size-4 text-gray-400" /> {label}
                        </Link>
                    </MenuItem>
                ))}

                {links.length > 0 && <MenuSeparator className="my-1 h-px bg-gray-100" />}

                <MenuItem>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 data-focus:bg-red-50"
                    >
                        <LogOut className="size-4" /> Log out
                    </Link>
                </MenuItem>
            </MenuItems>
        </Menu>
    );
}
