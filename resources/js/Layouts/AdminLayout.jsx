import PanelShell from '@/Components/Panel/PanelShell';
import { adminAccountLinks, adminNavigation } from '@/Data/panelNavigation';

export default function AdminLayout({ children }) {
    return (
        <PanelShell
            label="Administration"
            rootLabel="Admin"
            rootHref="/admin"
            navigation={adminNavigation}
            accountLinks={adminAccountLinks}
            tone="dark"
        >
            {children}
        </PanelShell>
    );
}
