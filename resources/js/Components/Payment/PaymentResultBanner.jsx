import { AlertCircle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { cn } from '@/Utils/format';

/**
 * What happened on the SSLCommerz page, shown when the traveler comes back.
 * "success" is only shown when the server confirmed the payment (paid is true).
 */
export default function PaymentResultBanner({ result, paid }) {
    if (!result) {
        return null;
    }

    const state = paid
        ? {
              icon: CheckCircle2,
              tone: 'border-brand-200 bg-brand-50 text-brand-800',
              title: 'Payment received. Thank you!',
              text: 'Your payment is confirmed. A receipt is shown below.',
          }
        : result === 'cancelled'
          ? {
                icon: XCircle,
                tone: 'border-gray-200 bg-white text-gray-700',
                title: 'Payment cancelled.',
                text: 'Nothing was charged. You can pay whenever you are ready.',
            }
          : result === 'failed'
            ? {
                  icon: AlertCircle,
                  tone: 'border-red-200 bg-red-50 text-red-800',
                  title: 'The payment did not go through.',
                  text: 'Nothing was charged. Please try again or use another payment method.',
              }
            : {
                  icon: Clock,
                  tone: 'border-gray-200 bg-white text-gray-700',
                  title: 'We are checking your payment.',
                  text: 'SSLCommerz has not confirmed it yet. Refresh this page in a minute; if money was taken and it still shows unpaid, contact us.',
              };

    const Icon = state.icon;

    return (
        <div role="status" className={cn('flex gap-3 rounded-2xl border p-4 text-sm', state.tone)}>
            <Icon className="mt-0.5 size-5 shrink-0" />
            <div>
                <p className="font-semibold">{state.title}</p>
                <p className="mt-0.5 opacity-90">{state.text}</p>
            </div>
        </div>
    );
}
