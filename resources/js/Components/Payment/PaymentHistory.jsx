import { cn, formatPrice } from '@/Utils/format';

const tones = {
    paid: 'text-brand-700',
    pending: 'text-gray-500',
    failed: 'text-red-600',
    cancelled: 'text-gray-500',
};

/** Every SSLCommerz payment attempt, newest first. */
export default function PaymentHistory({ payments, showDetails = false }) {
    if (payments.length === 0) {
        return <p className="text-sm text-gray-500">No online payment yet.</p>;
    }

    return (
        <ul className="divide-y divide-gray-100">
            {payments.map((payment) => (
                <li key={payment.id} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink">
                            {formatPrice(payment.amount)}
                            <span className={cn('ml-2 text-xs font-semibold', tones[payment.status])}>{payment.status_label}</span>
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-gray-400">{payment.tran_id}</p>
                        {payment.method && <p className="text-xs text-gray-500">Paid with {payment.method}</p>}
                        {showDetails && payment.bank_tran_id && (
                            <p className="text-xs text-gray-500">Bank transaction {payment.bank_tran_id}</p>
                        )}
                        {payment.reason && payment.status !== 'paid' && <p className="text-xs text-gray-500">{payment.reason}</p>}
                    </div>
                    <span className="text-xs text-gray-400">{payment.date}</span>
                </li>
            ))}
        </ul>
    );
}
