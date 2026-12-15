import { useState } from 'react';
import { router } from '@inertiajs/react';
import { CreditCard } from 'lucide-react';
import { cn, formatPrice } from '@/Utils/format';

/** Opens a new SSLCommerz payment for the amount due. */
export default function PayNowButton({ url, amount, className }) {
    const [processing, setProcessing] = useState(false);

    return (
        <button
            type="button"
            onClick={() =>
                router.post(url, {}, { onStart: () => setProcessing(true), onFinish: () => setProcessing(false) })
            }
            disabled={processing}
            className={cn(
                'inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 disabled:opacity-60',
                className,
            )}
        >
            <CreditCard className="size-4" />
            {processing ? 'Opening payment page...' : `Pay now ${formatPrice(amount)}`}
        </button>
    );
}
