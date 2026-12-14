import { Globe, Send } from 'lucide-react';

const base = { width: 16, height: 16, viewBox: '0 0 24 24', 'aria-hidden': true };

export function FacebookIcon(props) {
    return (
        <svg {...base} fill="currentColor" {...props}>
            <path d="M14 7.5V9.5h3l-.5 3H14V21h-3.5v-8.5H8v-3h2.5V7.2C10.5 4.6 12 3 14.7 3c1.1 0 2 .1 2.3.1V6h-1.6c-1 0-1.4.5-1.4 1.5Z" />
        </svg>
    );
}

export function InstagramIcon(props) {
    return (
        <svg {...base} fill="none" stroke="currentColor" strokeWidth="2" {...props}>
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
    );
}

export function YoutubeIcon(props) {
    return (
        <svg {...base} fill="currentColor" {...props}>
            <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.3 5 12 5 12 5s-6.3 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.7 19 12 19 12 19s6.3 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
        </svg>
    );
}

export function LinkedinIcon(props) {
    return (
        <svg {...base} fill="currentColor" {...props}>
            <path d="M4 9h3.2v11H4V9Zm1.6-5.5a1.85 1.85 0 1 1 0 3.7 1.85 1.85 0 0 1 0-3.7ZM9.8 9h3.05v1.5h.05c.43-.8 1.46-1.65 3-1.65 3.2 0 3.8 2.1 3.8 4.85V20h-3.2v-5.6c0-1.33-.03-3.05-1.86-3.05-1.86 0-2.14 1.45-2.14 2.95V20H9.8V9Z" />
        </svg>
    );
}

export function XIcon(props) {
    return (
        <svg {...base} fill="currentColor" {...props}>
            <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2Z" />
        </svg>
    );
}

export function TiktokIcon(props) {
    return (
        <svg {...base} fill="currentColor" {...props}>
            <path d="M16.6 2h-3.3v13.2a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9a6.3 6.3 0 1 0 5.3 6.2V8.6a8 8 0 0 0 4.4 1.3V6.6A4.6 4.6 0 0 1 16.6 2Z" />
        </svg>
    );
}

export function WhatsappIcon(props) {
    return (
        <svg {...base} fill="currentColor" {...props}>
            <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.42.25-.69.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35Zm-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.37l-.36-.22-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88Zm8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9a11.82 11.82 0 0 0-3.48-8.41Z" />
        </svg>
    );
}

export function PinterestIcon(props) {
    return (
        <svg {...base} fill="currentColor" {...props}>
            <path d="M12.02 0C5.4 0 .03 5.37.03 11.99c0 5.08 3.16 9.42 7.62 11.16-.1-.95-.2-2.4.04-3.44.22-.94 1.4-5.96 1.4-5.96s-.35-.72-.35-1.78c0-1.66.96-2.91 2.17-2.91 1.02 0 1.52.77 1.52 1.69 0 1.03-.66 2.57-.99 3.99-.29 1.2.6 2.17 1.77 2.17 2.13 0 3.77-2.25 3.77-5.49 0-2.86-2.06-4.87-5-4.87-3.41 0-5.41 2.56-5.41 5.2 0 1.03.4 2.14.89 2.74.1.12.11.23.08.35l-.33 1.36c-.05.22-.17.27-.4.16-1.5-.69-2.43-2.88-2.43-4.65 0-3.77 2.75-7.25 7.92-7.25 4.16 0 7.39 2.97 7.39 6.92 0 4.14-2.6 7.46-6.23 7.46-1.21 0-2.35-.63-2.76-1.38l-.75 2.85c-.27 1.04-1 2.35-1.5 3.15 1.12.34 2.3.53 3.55.53 6.6 0 11.98-5.36 11.98-11.98C23.97 5.39 18.6.03 11.99.03L12.02 0Z" />
        </svg>
    );
}

/** Icons an admin can pick for a social link. The keys match the server's allowed icons. */
export const socialIcons = {
    facebook: { label: 'Facebook', icon: FacebookIcon, placeholder: 'https://facebook.com/yourpage' },
    instagram: { label: 'Instagram', icon: InstagramIcon, placeholder: 'https://instagram.com/yourpage' },
    youtube: { label: 'YouTube', icon: YoutubeIcon, placeholder: 'https://youtube.com/@yourchannel' },
    linkedin: { label: 'LinkedIn', icon: LinkedinIcon, placeholder: 'https://linkedin.com/company/yourcompany' },
    x: { label: 'X (Twitter)', icon: XIcon, placeholder: 'https://x.com/yourhandle' },
    tiktok: { label: 'TikTok', icon: TiktokIcon, placeholder: 'https://tiktok.com/@yourhandle' },
    whatsapp: { label: 'WhatsApp', icon: WhatsappIcon, placeholder: 'https://wa.me/8801XXXXXXXXX' },
    telegram: { label: 'Telegram', icon: Send, placeholder: 'https://t.me/yourchannel' },
    pinterest: { label: 'Pinterest', icon: PinterestIcon, placeholder: 'https://pinterest.com/yourpage' },
    website: { label: 'Website / Other', icon: Globe, placeholder: 'https://example.com' },
};

/** The icon for a social link's icon key; unknown keys fall back to a globe. */
export function SocialIcon({ icon, ...props }) {
    const Icon = socialIcons[icon]?.icon ?? Globe;

    return <Icon width={16} height={16} aria-hidden="true" {...props} />;
}

export function QuoteIcon(props) {
    return (
        <svg width="22" height="18" viewBox="0 0 32 26" fill="currentColor" aria-hidden="true" {...props}>
            <path d="M0 26V15.6C0 6.9 4.6 1.7 13.3 0l1.4 3.5C10 5 7.6 7.7 7.3 11.6H13V26H0Zm18.3 0V15.6C18.3 6.9 22.9 1.7 31.6 0L33 3.5c-4.7 1.5-7.1 4.2-7.4 8.1h5.7V26H18.3Z" />
        </svg>
    );
}
