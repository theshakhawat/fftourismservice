<?php

namespace App\Models;

use App\Enums\PaymentStatus;
use Database\Factories\PaymentFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * One attempt to pay online through SSLCommerz for a booking or a visa application (the "payable").
 * A payable can have several attempts; the first one SSLCommerz confirms marks it paid.
 */
#[Fillable([
    'payable_type', 'payable_id', 'user_id', 'gateway', 'tran_id', 'amount', 'currency', 'status',
    'val_id', 'bank_tran_id', 'card_type', 'failure_reason', 'gateway_response', 'paid_at',
])]
class Payment extends Model
{
    /** @use HasFactory<PaymentFactory> */
    use HasFactory;

    /**
     * SSLCommerz answers for a payment it has confirmed.
     *
     * @var array<int, string>
     */
    private const array VALID_STATUSES = ['VALID', 'VALIDATED'];

    /**
     * @var array<string, mixed>
     */
    protected $attributes = [
        'status' => 'pending',
        'gateway' => 'sslcommerz',
        'currency' => 'BDT',
    ];

    /**
     * Give every attempt a unique transaction id SSLCommerz sends back to us.
     */
    protected static function booted(): void
    {
        static::creating(function (Payment $payment): void {
            if (blank($payment->tran_id)) {
                do {
                    $tranId = 'FNF'.now()->format('ymd').Str::upper(Str::random(10));
                } while (static::query()->where('tran_id', $tranId)->exists());

                $payment->tran_id = $tranId;
            }
        });
    }

    /**
     * The booking or visa application being paid for.
     *
     * @return MorphTo<Model, $this>
     */
    public function payable(): MorphTo
    {
        return $this->morphTo();
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Start a new attempt to pay the full amount of a booking or visa application.
     */
    public static function startFor(Booking|VisaApplication $payable): self
    {
        $payment = $payable->payments()->create([
            'user_id' => $payable->user_id,
            'amount' => $payable->paymentAmount(),
        ]);

        return $payment->setRelation('payable', $payable);
    }

    /**
     * Open an SSLCommerz checkout for this attempt and return its page URL;
     * null when SSLCommerz is not set up or refuses, with the reason saved.
     */
    public function checkoutUrl(): ?string
    {
        $credentials = Setting::sslCommerzCredentials();

        if ($credentials === null) {
            $this->markUnsuccessful(PaymentStatus::Failed, 'Online payment is not set up.');

            return null;
        }

        /** @var Booking|VisaApplication $payable */
        $payable = $this->payable;

        try {
            $response = Http::asForm()->timeout(30)->post($credentials['session_url'], [
                'store_id' => $credentials['store_id'],
                'store_passwd' => $credentials['store_password'],
                'total_amount' => $this->amount,
                'currency' => $this->currency,
                'tran_id' => $this->tran_id,
                'success_url' => route('payments.sslcommerz.success'),
                'fail_url' => route('payments.sslcommerz.fail'),
                'cancel_url' => route('payments.sslcommerz.cancel'),
                'ipn_url' => route('payments.sslcommerz.ipn'),
                'cus_name' => $payable->name,
                'cus_email' => $payable->email,
                'cus_phone' => $payable->phone,
                'cus_add1' => 'Bangladesh',
                'cus_city' => 'Dhaka',
                'cus_country' => 'Bangladesh',
                'shipping_method' => 'NO',
                'num_of_item' => 1,
                'product_name' => Str::limit($payable->paymentDescription(), 250, ''),
                'product_category' => $payable instanceof Booking ? 'Tour package' : 'Visa processing',
                'product_profile' => 'non-physical-goods',
                'value_a' => $payable->reference,
            ]);
        } catch (ConnectionException $exception) {
            Log::warning('SSLCommerz session could not be opened', ['tran_id' => $this->tran_id, 'error' => $exception->getMessage()]);
            $this->markUnsuccessful(PaymentStatus::Failed, 'Could not reach SSLCommerz.');

            return null;
        }

        $url = $response->json('GatewayPageURL');

        if (! $response->successful() || strtoupper((string) $response->json('status')) !== 'SUCCESS' || blank($url)) {
            $reason = (string) ($response->json('failedreason') ?: 'SSLCommerz answered with HTTP '.$response->status().'.');
            Log::warning('SSLCommerz refused the payment session', ['tran_id' => $this->tran_id, 'reason' => $reason]);
            $this->markUnsuccessful(PaymentStatus::Failed, Str::limit($reason, 250));

            return null;
        }

        return (string) $url;
    }

    /**
     * Ask SSLCommerz whether the payment with this validation id really went through for this
     * transaction and amount; if so, mark the attempt and its booking paid. Safe to call twice.
     */
    public function confirmWithSslCommerz(string $valId): bool
    {
        if ($this->status === PaymentStatus::Paid) {
            return true;
        }

        $credentials = Setting::sslCommerzCredentials();

        if ($credentials === null || $valId === '') {
            return false;
        }

        try {
            $response = Http::timeout(30)->get($credentials['validation_url'], [
                'val_id' => $valId,
                'store_id' => $credentials['store_id'],
                'store_passwd' => $credentials['store_password'],
                'format' => 'json',
                'v' => 1,
            ]);
        } catch (ConnectionException $exception) {
            Log::warning('SSLCommerz validation could not be reached', ['tran_id' => $this->tran_id, 'error' => $exception->getMessage()]);

            return false;
        }

        $result = (array) $response->json();
        $currency = (string) ($result['currency_type'] ?? $result['currency'] ?? '');
        $isValid = $response->successful()
            && in_array(strtoupper((string) ($result['status'] ?? '')), self::VALID_STATUSES, true)
            && ($result['tran_id'] ?? null) === $this->tran_id
            && (int) round((float) ($result['amount'] ?? 0)) === $this->amount
            && strtoupper($currency) === $this->currency;

        if (! $isValid) {
            Log::warning('SSLCommerz did not confirm the payment', ['tran_id' => $this->tran_id, 'status' => $result['status'] ?? null]);

            return false;
        }

        $this->markPaid($valId, $result);

        return true;
    }

    /**
     * Record a confirmed payment and mark what it paid for as paid.
     *
     * @param  array<string, mixed>  $result
     */
    public function markPaid(string $valId, array $result = []): void
    {
        DB::transaction(function () use ($valId, $result): void {
            $this->update([
                'status' => PaymentStatus::Paid,
                'val_id' => $valId,
                'bank_tran_id' => $result['bank_tran_id'] ?? null,
                'card_type' => $result['card_type'] ?? null,
                'failure_reason' => null,
                'gateway_response' => $result,
                'paid_at' => now(),
            ]);

            /** @var Booking|VisaApplication|null $payable */
            $payable = $this->payable()->lockForUpdate()->first();

            if ($payable !== null && ! $payable->isPaid()) {
                $payable->recordPayment();
            }
        });
    }

    /**
     * Record a failed or cancelled attempt; a paid attempt is never changed.
     */
    public function markUnsuccessful(PaymentStatus $status, ?string $reason = null): void
    {
        if ($this->status !== PaymentStatus::Pending) {
            return;
        }

        $this->update(['status' => $status, 'failure_reason' => $reason]);
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => PaymentStatus::class,
            'amount' => 'integer',
            'gateway_response' => 'array',
            'paid_at' => 'datetime',
        ];
    }
}
