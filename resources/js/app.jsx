import '../css/app.css';

import { createInertiaApp, router } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';

// Website name and home page title from Admin → General Settings, kept current on every visit.
let site = { name: import.meta.env.VITE_APP_NAME || 'Laravel', meta_title: '' };

// Inertia hands the title over HTML-escaped ("Tour &amp; Travel"), so decode it before comparing.
function decodeHtml(text) {
    if (typeof document === 'undefined') {
        return text;
    }

    const textarea = document.createElement('textarea');
    textarea.innerHTML = text;

    return textarea.value;
}

router.on('navigate', (event) => {
    site = event.detail.page.props.site ?? site;
});

createInertiaApp({
    title: (title) => {
        if (!title) {
            return site.meta_title || site.name;
        }

        return decodeHtml(title) === site.meta_title ? title : `${title} - ${site.name}`;
    },
    resolve: (name) => {
        const pages = import.meta.glob('./Pages/**/*.jsx');
        return pages[`./Pages/${name}.jsx`]();
    },
    setup({ el, App, props }) {
        site = props.initialPage.props.site ?? site;
        createRoot(el).render(<App {...props} />);
    },
    progress: {
        color: '#0ea5e9',
    },
});
