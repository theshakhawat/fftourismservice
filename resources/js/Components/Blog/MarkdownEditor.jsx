import { useRef, useState } from 'react';
import { useHttp } from '@inertiajs/react';
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Loader2, Minus, Quote } from 'lucide-react';
import { fieldState } from '@/Components/Form/styles';
import { cn } from '@/Utils/format';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

/**
 * Markdown textarea with a formatting toolbar, inline image upload and a live preview.
 * The preview is rendered by the server, so it matches the published page exactly.
 */
export default function MarkdownEditor({ id, value, onChange, error }) {
    const textareaRef = useRef(null);
    const fileRef = useRef(null);
    const [tab, setTab] = useState('write');
    const [previewHtml, setPreviewHtml] = useState('');
    const [uploadError, setUploadError] = useState(null);
    const preview = useHttp({});
    const upload = useHttp({});

    /** Replace the selection with before + selection + after, keeping the cursor sensible. */
    function wrap(before, after = '', placeholder = '') {
        const textarea = textareaRef.current;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selected = value.slice(start, end) || placeholder;
        const next = value.slice(0, start) + before + selected + after + value.slice(end);

        onChange(next);

        requestAnimationFrame(() => {
            textarea.focus();
            textarea.setSelectionRange(start + before.length, start + before.length + selected.length);
        });
    }

    /** Prefix every selected line, e.g. "- " for a list. */
    function prefixLines(prefix, numbered = false) {
        const textarea = textareaRef.current;
        const start = value.lastIndexOf('\n', textarea.selectionStart - 1) + 1;
        const end = textarea.selectionEnd;
        const lines = (value.slice(start, end) || 'List item').split('\n');
        const block = lines.map((line, index) => `${numbered ? `${index + 1}. ` : prefix}${line}`).join('\n');
        const next = value.slice(0, start) + block + value.slice(end);

        onChange(next);

        requestAnimationFrame(() => {
            textarea.focus();
            textarea.setSelectionRange(start, start + block.length);
        });
    }

    /** Put a block (heading, image, rule) on its own line at the cursor. */
    function insertBlock(text) {
        const textarea = textareaRef.current;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const before = value.slice(0, start);
        const lead = before === '' || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
        const insert = `${lead}${text}\n\n`;

        onChange(before + insert + value.slice(end));

        requestAnimationFrame(() => {
            textarea.focus();
            const cursor = start + insert.length;
            textarea.setSelectionRange(cursor, cursor);
        });
    }

    function heading(level) {
        const textarea = textareaRef.current;
        const selected = value.slice(textarea.selectionStart, textarea.selectionEnd).trim();

        if (selected) {
            insertBlock(`${'#'.repeat(level)} ${selected}`);
        } else {
            wrap(`${'#'.repeat(level)} `, '', 'Heading');
        }
    }

    function link() {
        const url = window.prompt('Link address (https://...)', 'https://');

        if (url && url !== 'https://') {
            wrap('[', `](${url})`, 'link text');
        }
    }

    function pickImage(file) {
        fileRef.current.value = '';
        setUploadError(null);

        if (!file) {
            return;
        }

        if (!IMAGE_TYPES.includes(file.type)) {
            setUploadError('Please choose a JPG, PNG, WebP or GIF image.');
            return;
        }

        if (file.size > MAX_IMAGE_BYTES) {
            setUploadError('The image must be 4 MB or smaller.');
            return;
        }

        const alt = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/[[\]]/g, '');

        upload.transform(() => ({ image: file }));
        upload.post('/admin/posts/images', {
            onSuccess: (data) => insertBlock(`![${alt}](${data.url})`),
            onError: (errors) => setUploadError(errors.image ?? 'The image could not be uploaded.'),
            onHttpException: () => setUploadError('The image could not be uploaded.'),
            onNetworkError: () => setUploadError('No connection. Please try again.'),
        });
    }

    function showPreview() {
        setTab('preview');
        preview.transform(() => ({ body: value }));
        preview.post('/admin/posts/preview', {
            onSuccess: (data) => setPreviewHtml(data.html),
            onHttpException: () => setPreviewHtml('<p>The preview could not be loaded.</p>'),
            onNetworkError: () => setPreviewHtml('<p>No connection. Please try again.</p>'),
        });
    }

    const tools = [
        { label: 'Bold', icon: Bold, action: () => wrap('**', '**', 'bold text') },
        { label: 'Italic', icon: Italic, action: () => wrap('_', '_', 'italic text') },
        { label: 'Heading', icon: Heading2, action: () => heading(2) },
        { label: 'Subheading', icon: Heading3, action: () => heading(3) },
        { label: 'Bulleted list', icon: List, action: () => prefixLines('- ') },
        { label: 'Numbered list', icon: ListOrdered, action: () => prefixLines('', true) },
        { label: 'Quote', icon: Quote, action: () => prefixLines('> ') },
        { label: 'Link', icon: Link2, action: link },
        { label: 'Divider', icon: Minus, action: () => insertBlock('---') },
    ];

    const tabButton = (name) =>
        cn(
            'rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors',
            tab === name ? 'bg-white text-ink shadow-xs ring-1 ring-gray-200' : 'text-gray-500 hover:text-ink',
        );

    return (
        <div>
            <div className={cn('overflow-hidden rounded-xl border bg-white', fieldState(error), 'focus-within:ring-4')}>
                <div className="flex flex-wrap items-center gap-1 border-b border-gray-100 bg-gray-50/80 p-1.5">
                    <div className="flex gap-1 rounded-lg bg-gray-100 p-0.5" role="tablist" aria-label="Editor mode">
                        <button type="button" role="tab" aria-selected={tab === 'write'} onClick={() => setTab('write')} className={tabButton('write')}>
                            Write
                        </button>
                        <button type="button" role="tab" aria-selected={tab === 'preview'} onClick={showPreview} className={tabButton('preview')}>
                            Preview
                        </button>
                    </div>

                    {tab === 'write' && (
                        <div className="ml-1 flex flex-wrap items-center gap-0.5" role="toolbar" aria-label="Formatting">
                            {tools.map(({ label, icon: Icon, action }) => (
                                <button
                                    key={label}
                                    type="button"
                                    onClick={action}
                                    title={label}
                                    aria-label={label}
                                    className="grid size-8 place-items-center rounded-lg text-gray-600 transition-colors hover:bg-white hover:text-ink"
                                >
                                    <Icon className="size-4" />
                                </button>
                            ))}
                            <button
                                type="button"
                                onClick={() => fileRef.current.click()}
                                disabled={upload.processing}
                                title="Insert image"
                                aria-label="Insert image"
                                className="grid size-8 place-items-center rounded-lg text-gray-600 transition-colors hover:bg-white hover:text-ink disabled:opacity-50"
                            >
                                {upload.processing ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
                            </button>
                            <input
                                ref={fileRef}
                                type="file"
                                accept={IMAGE_TYPES.join(',')}
                                className="hidden"
                                onChange={(e) => pickImage(e.target.files[0])}
                            />
                        </div>
                    )}
                </div>

                {tab === 'write' ? (
                    <textarea
                        ref={textareaRef}
                        id={id}
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        rows={22}
                        aria-invalid={error ? true : undefined}
                        placeholder={'Start writing your story...\n\nUse the toolbar, or Markdown: ## Heading, **bold**, - list item'}
                        className="block min-h-96 w-full resize-y border-0 bg-white px-4 py-3 font-mono text-sm leading-relaxed text-ink placeholder:text-gray-400 focus:ring-0 focus:outline-none"
                    />
                ) : (
                    <div className="min-h-96 px-5 py-4" aria-live="polite">
                        {preview.processing ? (
                            <p className="flex items-center gap-2 text-sm text-gray-500">
                                <Loader2 className="size-4 animate-spin" /> Loading preview...
                            </p>
                        ) : value.trim() === '' ? (
                            <p className="text-sm text-gray-400">Nothing to preview yet.</p>
                        ) : (
                            <div className="blog-content" dangerouslySetInnerHTML={{ __html: previewHtml }} />
                        )}
                    </div>
                )}
            </div>
            {uploadError && <p className="mt-1.5 text-xs font-medium text-red-500">{uploadError}</p>}
        </div>
    );
}
