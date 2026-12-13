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

export function QuoteIcon(props) {
    return (
        <svg width="22" height="18" viewBox="0 0 32 26" fill="currentColor" aria-hidden="true" {...props}>
            <path d="M0 26V15.6C0 6.9 4.6 1.7 13.3 0l1.4 3.5C10 5 7.6 7.7 7.3 11.6H13V26H0Zm18.3 0V15.6C18.3 6.9 22.9 1.7 31.6 0L33 3.5c-4.7 1.5-7.1 4.2-7.4 8.1h5.7V26H18.3Z" />
        </svg>
    );
}
