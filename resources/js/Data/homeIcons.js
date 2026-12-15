import { Award, Clock, Star, Wallet } from 'lucide-react';
import { aboutIcons } from '@/Data/aboutIcons';

/**
 * Icons an admin can pick for the highlights strip on the home page.
 * Keys must match UpdateHomeSettingsRequest::ICONS.
 */
export const homeIcons = {
    ...aboutIcons,
    award: { label: 'Award', icon: Award },
    star: { label: 'Star', icon: Star },
    wallet: { label: 'Price', icon: Wallet },
    clock: { label: 'Clock', icon: Clock },
};

export function homeIcon(key) {
    return (homeIcons[key] ?? homeIcons.award).icon;
}
