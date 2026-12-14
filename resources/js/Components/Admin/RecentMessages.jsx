import { Link } from '@inertiajs/react';
import { ArrowRight, Inbox } from 'lucide-react';
import Avatar from '@/Components/Panel/Avatar';
import PanelCard from '@/Components/Panel/PanelCard';
import { cn } from '@/Utils/format';

function StatusBadge({ unread }) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold',
                unread ? 'bg-brand-50 text-brand-700' : 'bg-gray-100 text-gray-500',
            )}
        >
            <span className={cn('size-1.5 rounded-full', unread ? 'bg-brand-500' : 'bg-gray-400')} />
            {unread ? 'New' : 'Read'}
        </span>
    );
}

export default function RecentMessages({ messages }) {
    return (
        <PanelCard
            title="Latest Messages"
            description="Most recent contact form submissions"
            action={
                <Link
                    href="/admin/contacts"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800"
                >
                    View all <ArrowRight className="size-3.5" />
                </Link>
            }
            className="h-full"
            bodyClassName="p-0 sm:p-0 mt-4"
        >
            {messages.length === 0 ? (
                <div className="flex flex-col items-center py-12 text-center">
                    <Inbox className="size-8 text-gray-300" />
                    <p className="mt-2 text-sm font-medium text-ink">No messages yet</p>
                    <p className="text-xs text-gray-500">Messages from the contact page will appear here.</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] text-sm">
                        <thead>
                            <tr className="border-y border-gray-100 bg-gray-50/70 text-left text-[11px] tracking-wide text-gray-500 uppercase">
                                <th className="px-5 py-2.5 font-semibold sm:px-6">Sender</th>
                                <th className="px-3 py-2.5 font-semibold">Subject</th>
                                <th className="px-3 py-2.5 font-semibold">Received</th>
                                <th className="px-5 py-2.5 text-right font-semibold sm:px-6">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {messages.map((message) => (
                                <tr key={message.id} className="transition-colors hover:bg-gray-50/60">
                                    <td className="px-5 py-3.5 sm:px-6">
                                        <div className="flex items-center gap-3">
                                            <Avatar name={message.name} className="size-8 text-[10px]" />
                                            <div className="min-w-0">
                                                <Link
                                                    href={`/admin/contacts/${message.id}`}
                                                    className={cn(
                                                        'block truncate text-ink hover:text-brand-700 hover:underline',
                                                        message.is_unread ? 'font-semibold' : 'font-medium',
                                                    )}
                                                >
                                                    {message.name}
                                                </Link>
                                                <p className="max-w-[260px] truncate text-xs text-gray-500">{message.excerpt}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-3 py-3.5 whitespace-nowrap text-gray-600">{message.subject}</td>
                                    <td className="px-3 py-3.5 whitespace-nowrap text-gray-500" title={message.received_at}>
                                        {message.received}
                                    </td>
                                    <td className="px-5 py-3.5 text-right sm:px-6">
                                        <StatusBadge unread={message.is_unread} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </PanelCard>
    );
}
