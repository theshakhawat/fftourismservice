import { Form } from '@inertiajs/react';
import { Loader2, Send } from 'lucide-react';

export default function NewsletterForm() {
    return (
        <Form action="/newsletter" method="post" errorBag="newsletter" options={{ preserveScroll: true }} resetOnSuccess>
            {({ errors, processing, recentlySuccessful }) => (
                <>
                    <div className="flex items-center rounded-md bg-white p-1 focus-within:ring-2 focus-within:ring-brand-500">
                        <label htmlFor="newsletter-email" className="sr-only">
                            Email address
                        </label>
                        <input
                            id="newsletter-email"
                            type="email"
                            name="email"
                            required
                            placeholder="Enter your email"
                            className="min-w-0 flex-1 bg-transparent px-3 py-1.5 text-sm text-ink placeholder:text-gray-500 focus:outline-none"
                        />
                        <button
                            type="submit"
                            disabled={processing}
                            className="grid size-9 shrink-0 place-items-center rounded bg-brand-600 text-white transition-colors hover:bg-brand-700 disabled:opacity-70"
                            aria-label="Subscribe"
                        >
                            {processing ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                        </button>
                    </div>
                    {errors.email && <p className="mt-2 text-xs text-red-400">{errors.email}</p>}
                    {recentlySuccessful && (
                        <p className="mt-2 text-xs text-brand-300">Thanks for subscribing! Stay tuned for great deals.</p>
                    )}
                </>
            )}
        </Form>
    );
}
