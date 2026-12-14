import { useState } from 'react';
import { Check, Link2 } from 'lucide-react';
import { FacebookIcon, LinkedinIcon, WhatsappIcon, XIcon } from '@/Components/Icons/SocialIcons';

/** Share links for a post, plus a copy-link button. */
export default function ShareButtons({ url, title }) {
    const [copied, setCopied] = useState(false);
    const link = encodeURIComponent(url);
    const text = encodeURIComponent(title);

    const networks = [
        { label: 'Facebook', icon: FacebookIcon, href: `https://www.facebook.com/sharer/sharer.php?u=${link}` },
        { label: 'X', icon: XIcon, href: `https://twitter.com/intent/tweet?url=${link}&text=${text}` },
        { label: 'WhatsApp', icon: WhatsappIcon, href: `https://wa.me/?text=${text}%20${link}` },
        { label: 'LinkedIn', icon: LinkedinIcon, href: `https://www.linkedin.com/sharing/share-offsite/?url=${link}` },
    ];

    async function copy() {
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            window.prompt('Copy this link:', url);
        }
    }

    const button =
        'grid size-9 place-items-center rounded-full bg-white text-gray-600 ring-1 ring-gray-200 transition-colors hover:bg-brand-600 hover:text-white hover:ring-brand-600';

    return (
        <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-semibold text-ink">Share:</span>
            {networks.map(({ label, icon: Icon, href }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={button} aria-label={`Share on ${label}`}>
                    <Icon width={15} height={15} aria-hidden="true" />
                </a>
            ))}
            <button type="button" onClick={copy} className={button} aria-label="Copy link">
                {copied ? <Check className="size-4" /> : <Link2 className="size-4" />}
            </button>
            {copied && (
                <span role="status" className="text-xs font-medium text-brand-700">
                    Link copied
                </span>
            )}
        </div>
    );
}
