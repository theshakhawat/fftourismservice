import PanelShell from '@/Components/Panel/PanelShell';
import { userNavigation } from '@/Data/panelNavigation';

export default function UserLayout({ children }) {
    return (
        <PanelShell label="My account" rootLabel="My Account" rootHref="/dashboard" navigation={userNavigation}>
            {children}
        </PanelShell>
    );
}
