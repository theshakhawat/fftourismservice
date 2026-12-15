import { useState } from "react";
import { Head, router, useForm } from "@inertiajs/react";
import {
    AlertTriangle,
    CheckCircle2,
    CreditCard,
    ExternalLink,
    KeyRound,
    PlugZap,
    Save,
    Store,
    Trash2,
} from "lucide-react";
import FormField from "@/Components/Form/FormField";
import PasswordInput from "@/Components/Form/PasswordInput";
import SubmitButton from "@/Components/Form/SubmitButton";
import TextInput from "@/Components/Form/TextInput";
import ToggleSwitch from "@/Components/Form/ToggleSwitch";
import ConfirmModal from "@/Components/Panel/ConfirmModal";
import FormSection from "@/Components/Panel/FormSection";
import PageTitle from "@/Components/Panel/PageTitle";
import AdminLayout from "@/Layouts/AdminLayout";
import { cn } from "@/Utils/format";

const MODE_OPTIONS = {
    sandbox: {
        label: "Sandbox (test)",
        hint: "Test cards only. No real money moves.",
    },
    live: {
        label: "Live",
        hint: "Real payments from real customers.",
    },
};

function formValues(settings) {
    return {
        enabled: settings?.enabled ?? false,
        mode: settings?.mode ?? "sandbox",
        store_id: settings?.store_id ?? "",
        store_password: "",
    };
}

function StatusCard({ settings }) {
    const ready = settings !== null && settings.has_password;
    const live = ready && settings.enabled;

    const tone = live
        ? "border-brand-200 bg-brand-50/60"
        : "border-gray-200/80 bg-white";

    return (
        <section className={cn("flex gap-4 rounded-2xl border p-5 shadow-xs", tone)}>
            <span
                className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-xl",
                    live ? "bg-brand-600 text-white" : "bg-gray-100 text-gray-600",
                )}
            >
                {live ? <CheckCircle2 className="size-5" /> : <CreditCard className="size-5" />}
            </span>
            <div className="min-w-0 text-sm">
                <p className="font-semibold text-ink">
                    {!ready
                        ? "SSLCommerz is not set up yet."
                        : live
                          ? `Online payments are on (${MODE_OPTIONS[settings.mode].label}).`
                          : "SSLCommerz is set up, but online payments are off."}
                </p>
                <p className="mt-1 leading-relaxed text-gray-600">
                    {!ready ? (
                        "Enter the Store ID and Store Password from SSLCommerz below, save, then check the connection."
                    ) : (
                        <>
                            Store{" "}
                            <span className="font-medium text-ink">{settings.store_id}</span>
                            , charging in Taka (BDT).
                            {settings.mode === "sandbox" &&
                                " Sandbox mode takes test cards only. Switch to Live when SSLCommerz approves your store."}
                        </>
                    )}
                </p>
            </div>
        </section>
    );
}

function ConnectionCheck({ settings, disabled }) {
    const [checking, setChecking] = useState(false);
    const ready = settings !== null && settings.has_password;

    function check() {
        router.post(
            "/admin/settings/payment/test",
            {},
            {
                preserveScroll: true,
                onStart: () => setChecking(true),
                onFinish: () => setChecking(false),
            },
        );
    }

    return (
        <FormSection
            title="Check the connection"
            description="Asks SSLCommerz to open a ৳10 test payment with the saved account. Nothing is charged; it only checks the Store ID and Store Password."
        >
            <div className="flex flex-wrap items-center gap-3">
                <button
                    type="button"
                    onClick={check}
                    disabled={!ready || disabled || checking}
                    className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50 disabled:opacity-50"
                >
                    <PlugZap className="size-4 text-brand-600" />
                    {checking ? "Checking..." : "Check connection"}
                </button>
                {(!ready || disabled) && (
                    <p className="text-xs text-gray-500">
                        {!ready
                            ? "Save the Store ID and Store Password first."
                            : "Save or discard your changes first, so the check uses the settings you see."}
                    </p>
                )}
            </div>
        </FormSection>
    );
}

export default function PaymentSettings({ settings }) {
    const { data, setData, put, processing, errors, isDirty, reset, clearErrors, setDefaults } =
        useForm(formValues(settings));
    const [confirmingRemove, setConfirmingRemove] = useState(false);
    const [removing, setRemoving] = useState(false);

    function submit(event) {
        event.preventDefault();
        put("/admin/settings/payment", {
            preserveScroll: true,
            onSuccess: (page) => {
                const saved = formValues(page.props.settings);
                setDefaults(saved);
                setData(saved);
            },
        });
    }

    function removeSaved() {
        router.delete("/admin/settings/payment", {
            preserveScroll: true,
            onStart: () => setRemoving(true),
            onSuccess: () => {
                const empty = formValues(null);
                setDefaults(empty);
                setData(empty);
                clearErrors();
            },
            onFinish: () => {
                setRemoving(false);
                setConfirmingRemove(false);
            },
        });
    }

    const errorCount = Object.keys(errors).length;
    const goingLive = data.enabled && data.mode === "live";

    return (
        <>
            <Head title="Payment Gateway" />

            <PageTitle
                title="Payment Gateway"
                description="Connect your SSLCommerz store so travelers can pay online with cards, bKash, Nagad, Rocket and internet banking."
                actions={
                    settings && (
                        <button
                            type="button"
                            onClick={() => setConfirmingRemove(true)}
                            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 shadow-xs transition-colors hover:bg-red-50"
                        >
                            <Trash2 className="size-4" /> Remove settings
                        </button>
                    )
                }
            />

            <div className="space-y-5 pb-24">
                <StatusCard settings={settings} />

                <form id="payment-settings-form" onSubmit={submit} noValidate className="space-y-5">
                    <FormSection
                        title="SSLCommerz account"
                        description={
                            <>
                                SSLCommerz sends the Store ID and Store Password by email when your store is
                                created. For testing, get a free sandbox store from{" "}
                                <a
                                    href="https://developer.sslcommerz.com/registration/"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-0.5 font-medium text-brand-700 hover:underline"
                                >
                                    developer.sslcommerz.com <ExternalLink className="size-3" />
                                </a>
                                .
                            </>
                        }
                    >
                        <FormField label="Mode" required error={errors.mode}>
                            <div role="radiogroup" aria-label="Mode" className="grid gap-2 sm:grid-cols-2">
                                {Object.entries(MODE_OPTIONS).map(([value, option]) => (
                                    <button
                                        key={value}
                                        type="button"
                                        role="radio"
                                        aria-checked={data.mode === value}
                                        onClick={() => setData("mode", value)}
                                        className={cn(
                                            "rounded-xl border px-4 py-3 text-left transition-colors",
                                            data.mode === value
                                                ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500"
                                                : "border-gray-200 bg-white hover:border-gray-300",
                                        )}
                                    >
                                        <span className="block text-sm font-semibold text-ink">{option.label}</span>
                                        <span className="block text-xs text-gray-500">{option.hint}</span>
                                    </button>
                                ))}
                            </div>
                        </FormField>

                        <p className="text-xs text-gray-500">
                            Sandbox and live stores have different Store IDs and passwords. Change both when you
                            switch mode.
                        </p>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField label="Store ID" htmlFor="store_id" required error={errors.store_id}>
                                <TextInput
                                    id="store_id"
                                    icon={Store}
                                    value={data.store_id}
                                    onChange={(e) => setData("store_id", e.target.value)}
                                    placeholder="e.g. fnftourism0live"
                                    autoComplete="off"
                                    maxLength={100}
                                    error={errors.store_id}
                                />
                            </FormField>
                            <FormField
                                label="Store Password"
                                htmlFor="store_password"
                                required={!settings?.has_password}
                                error={errors.store_password}
                                hint={
                                    settings?.has_password
                                        ? "A password is saved. Leave empty to keep it."
                                        : "Stored encrypted. It is never shown again."
                                }
                            >
                                <PasswordInput
                                    id="store_password"
                                    icon={KeyRound}
                                    value={data.store_password}
                                    onChange={(e) => setData("store_password", e.target.value)}
                                    placeholder={settings?.has_password ? "••••••••" : "Store password (API key)"}
                                    autoComplete="new-password"
                                    maxLength={255}
                                    error={errors.store_password}
                                />
                            </FormField>
                        </div>
                    </FormSection>

                    <FormSection
                        title="Online payments"
                        description="Turn payments on when the account works. While off, the website does not offer online payment."
                    >
                        <ToggleSwitch
                            checked={data.enabled}
                            onChange={(value) => setData("enabled", value)}
                            label="Accept online payments with SSLCommerz"
                        />
                        {goingLive && (
                            <p className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                                <AlertTriangle className="mt-px size-4 shrink-0" />
                                Live mode with payments on: customers will be charged real money.
                            </p>
                        )}
                    </FormSection>
                </form>

                <ConnectionCheck settings={settings} disabled={isDirty} />
            </div>

            <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200/80 bg-white/90 backdrop-blur-md lg:left-[264px]">
                <div className="mx-auto flex max-w-[1440px] items-center justify-end gap-3 px-4 py-3 sm:px-6 lg:px-8">
                    <p className="mr-auto hidden text-sm text-gray-500 sm:block">
                        {errorCount > 0
                            ? "Please fix the highlighted fields."
                            : isDirty
                              ? "You have unsaved changes."
                              : settings
                                ? "All changes saved."
                                : "Nothing saved yet."}
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            reset();
                            clearErrors();
                        }}
                        disabled={!isDirty || processing}
                        className="rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent"
                    >
                        Discard
                    </button>
                    <SubmitButton
                        form="payment-settings-form"
                        processing={processing}
                        processingLabel="Saving..."
                        icon={Save}
                        disabled={processing || !isDirty}
                        className="w-auto px-5 py-2.5"
                    >
                        Save payment settings
                    </SubmitButton>
                </div>
            </div>

            <ConfirmModal
                open={confirmingRemove}
                onClose={() => setConfirmingRemove(false)}
                onConfirm={removeSaved}
                processing={removing}
                title="Remove the SSLCommerz settings?"
                confirmLabel="Remove settings"
            >
                <p>
                    The Store ID and Store Password saved here will be deleted and online payments will stop.
                </p>
            </ConfirmModal>
        </>
    );
}

PaymentSettings.layout = (page) => <AdminLayout>{page}</AdminLayout>;
