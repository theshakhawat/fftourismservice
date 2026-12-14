import { UserPlus } from 'lucide-react';
import Avatar from '@/Components/Panel/Avatar';
import PanelCard from '@/Components/Panel/PanelCard';

export default function RecentTravelers({ users }) {
    return (
        <PanelCard
            title="New Travelers"
            description="Latest registered accounts"
            className="h-full"
            bodyClassName="px-0 sm:px-0 pt-3 pb-3 sm:pb-3"
        >
            {users.length === 0 ? (
                <div className="flex flex-col items-center py-12 text-center">
                    <UserPlus className="size-8 text-gray-300" />
                    <p className="mt-2 text-sm font-medium text-ink">No travelers yet</p>
                    <p className="text-xs text-gray-500">New sign-ups will appear here.</p>
                </div>
            ) : (
                <ul>
                    {users.map((user) => (
                        <li key={user.id} className="flex items-center gap-3 px-5 py-2.5 sm:px-6">
                            <Avatar name={user.name} className="size-8 text-[10px]" />
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-ink">{user.name}</p>
                                <p className="truncate text-xs text-gray-500">{user.email}</p>
                            </div>
                            <span className="shrink-0 text-xs text-gray-400">{user.joined}</span>
                        </li>
                    ))}
                </ul>
            )}
        </PanelCard>
    );
}
