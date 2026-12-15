import { useState } from "react";
import { Head, router, useForm } from "@inertiajs/react";
import {
    AtSign,
    CheckCircle2,
    FileCog,
    Hash,
    Mail,
    RotateCcw,
    Save,
    Send,
    Server,
    UserRound,
} from "lucide-react";
import FormField from "@/Components/Form/FormField";
import PasswordInput from "@/Components/Form/PasswordInput";
import SubmitButton from "@/Components/Form/SubmitButton";
import TextInput from "@/Components/Form/TextInput";
import ConfirmModal from "@/Components/Panel/ConfirmModal";
import FormSection from "@/Components/Panel/FormSection";
import PageTitle from "@/Components/Panel/PageTitle";
import AdminLayout from "@/Layouts/AdminLayout";
import { cn } from "@/Utils/format";

const ENCRYPTION_OPTIONS = {
    tls: { label: "TLS", hint: "Usually port 587", port: 587 },
    ssl: { label: "SSL", hint: "Usually port 465", port: 465 },
    none: { label: "None", hint: "Not recommended", port: 25 },
};

function formValues(settings) {
    return {
        host: settings?.host ?? "",
        port: settings?.port ? String(settings.port) : "",
        encryption: settings?.encryption ?? "tls",
        username: settings?.username ?? "",
        password: "",
        remove_password: false,
        from_address: settings?.from_address ?? "",
        from_name: settings?.from_name ?? "",
    };
}

function StatusCard({ settings, environment }) {
    const usingSaved = settings !== null;

    return (
        <section
            className={cn(
                "flex gap-4 rounded-2xl border p-5 shadow-xs",
                usingSaved
                    ? "border-brand-200 bg-brand-50/60"
                    : "border-gray-200/80 bg-white",
            )}
        >
            <span
                className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-xl",
                    usingSaved
                        ? "bg-brand-600 text-white"
                        : "bg-gray-100 text-gray-600",
                )}
            >
                {usingSaved ? (
                    <CheckCircle2 className="size-5" />
                ) : (
                    <FileCog className="size-5" />
                )}
            </span>
            <div className="min-w-0 text-sm">
                <p className="font-semibold text-ink">
                    {usingSaved
                        ? "Emails are sent with the settings saved below."
                        : "Emails are sent with the server's .env file."}
                </p>
                <p className="mt-1 leading-relaxed text-gray-600">
                    {usingSaved ? (
                        <>
                            Server{" "}
                            <span className="font-medium text-ink">
                                {settings.host}:{settings.port}
                            </span>
                            , from{" "}
                            <span className="font-medium text-ink">
                                {settings.from_address}
                            </span>
                            . The .env mail settings are ignored while these
                            are saved.
                        </>
                    ) : (
                        <>
                            Mailer{" "}
                            <span className="font-medium text-ink">
                                {environment.mailer}
                            </span>
                            {environment.host && (
                                <>
                                    , server{" "}
                                    <span className="font-medium text-ink">
                                        {environment.host}:{environment.port}
                                    </span>
                                </>
                            )}
                            {environment.from_address && (
                                <>
                                    , from{" "}
                                    <span className="font-medium text-ink">
                                        {environment.from_address}
                                    </span>
                                </>
                            )}
                            . Save the form below to use your own settings
                            instead.
                        </>
                    )}
                </p>
            </div>
        </section>
    );
}

function TestMailForm({ disabled }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: "",
    });

    function submit(event) {
        event.preventDefault();
        post("/admin/settings/mail/test", {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    }

    return (
        <FormSection
            title="Send a test email"
            description="Check the settings work. The email is sent straight away with the settings in use now."
        >
            <form
                onSubmit={submit}
                noValidate
                className="flex flex-col gap-3 sm:flex-row sm:items-start"
            >
                <div className="min-w-0 flex-1">
                    <TextInput
                        type="email"
                        icon={Mail}
                        value={data.email}
                        onChange={(e) => setData("email", e.target.value)}
                        placeholder="you@example.com"
                        aria-label="Send the test email to"
                        error={errors.email}
                    />
                    {errors.email && (
                        <p className="mt-1.5 text-xs font-medium text-red-500">
                            {errors.email}
                        </p>
                    )}
                </div>
                <SubmitButton
                    processing={processing}
                    processingLabel="Sending..."
                    icon={Send}
                    disabled={processing || disabled || !data.email.trim()}
                    className="w-auto px-5"
                >
                    Send test
                </SubmitButton>
            </form>
            {disabled && (
                <p className="text-xs text-gray-500">
                    Save or discard your changes first, so the test uses the
                    settings you see.
                </p>
            )}
        </FormSection>
    );
}

export default function MailSettings({ settings, environment }) {
    const {
        data,
        setData,
        put,
        processing,
        errors,
        isDirty,
        reset,
        clearErrors,
        setDefaults,
    } = useForm(formValues(settings));
    const [confirmingRemove, setConfirmingRemove] = useState(false);
    const [removing, setRemoving] = useState(false);

    function chooseEncryption(value) {
        const knownPorts = Object.values(ENCRYPTION_OPTIONS).map((option) =>
            String(option.port),
        );
        const port =
            data.port === "" || knownPorts.includes(data.port)
                ? String(ENCRYPTION_OPTIONS[value].port)
                : data.port;

        setData({ ...data, encryption: value, port });
    }

    function submit(event) {
        event.preventDefault();
        put("/admin/settings/mail", {
            preserveScroll: true,
            onSuccess: (page) => {
                const saved = formValues(page.props.settings);
                setDefaults(saved);
                setData(saved);
            },
        });
    }

    function removeSaved() {
        router.delete("/admin/settings/mail", {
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

    return (
        <>
            <Head title="Mail Settings" />

            <PageTitle
                title="Mail Settings"
                description="The email server the website uses to send emails, such as password reset links."
                actions={
                    settings && (
                        <button
                            type="button"
                            onClick={() => setConfirmingRemove(true)}
                            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-gray-50"
                        >
                            <RotateCcw className="size-4" /> Use .env settings
                        </button>
                    )
                }
            />

            <div className="space-y-5 pb-24">
                <StatusCard settings={settings} environment={environment} />

                <form
                    id="mail-settings-form"
                    onSubmit={submit}
                    noValidate
                    className="space-y-5"
                >
                    <FormSection
                        title="SMTP server"
                        description="Find these details in your email or hosting provider's settings (for example cPanel → Email Accounts → Connect Devices)."
                    >
                        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_140px]">
                            <FormField
                                label="Mail server (host)"
                                htmlFor="host"
                                required
                                error={errors.host}
                            >
                                <TextInput
                                    id="host"
                                    icon={Server}
                                    value={data.host}
                                    onChange={(e) =>
                                        setData("host", e.target.value)
                                    }
                                    placeholder="e.g. smtp.gmail.com"
                                    autoComplete="off"
                                    maxLength={255}
                                    error={errors.host}
                                />
                            </FormField>
                            <FormField
                                label="Port"
                                htmlFor="port"
                                required
                                error={errors.port}
                            >
                                <TextInput
                                    id="port"
                                    icon={Hash}
                                    inputMode="numeric"
                                    value={data.port}
                                    onChange={(e) =>
                                        setData(
                                            "port",
                                            e.target.value
                                                .replace(/\D/g, "")
                                                .slice(0, 5),
                                        )
                                    }
                                    placeholder="587"
                                    error={errors.port}
                                />
                            </FormField>
                        </div>

                        <FormField
                            label="Encryption"
                            required
                            error={errors.encryption}
                        >
                            <div
                                role="radiogroup"
                                aria-label="Encryption"
                                className="grid gap-2 sm:grid-cols-3"
                            >
                                {Object.entries(ENCRYPTION_OPTIONS).map(
                                    ([value, option]) => (
                                        <button
                                            key={value}
                                            type="button"
                                            role="radio"
                                            aria-checked={
                                                data.encryption === value
                                            }
                                            onClick={() =>
                                                chooseEncryption(value)
                                            }
                                            className={cn(
                                                "rounded-xl border px-4 py-3 text-left transition-colors",
                                                data.encryption === value
                                                    ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500"
                                                    : "border-gray-200 bg-white hover:border-gray-300",
                                            )}
                                        >
                                            <span className="block text-sm font-semibold text-ink">
                                                {option.label}
                                            </span>
                                            <span className="block text-xs text-gray-500">
                                                {option.hint}
                                            </span>
                                        </button>
                                    ),
                                )}
                            </div>
                        </FormField>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField
                                label="Username"
                                htmlFor="username"
                                error={errors.username}
                                hint="Usually the full email address."
                            >
                                <TextInput
                                    id="username"
                                    icon={UserRound}
                                    value={data.username}
                                    onChange={(e) =>
                                        setData("username", e.target.value)
                                    }
                                    placeholder="e.g. support@yourdomain.com"
                                    autoComplete="off"
                                    maxLength={255}
                                    error={errors.username}
                                />
                            </FormField>
                            <FormField
                                label="Password"
                                htmlFor="password"
                                error={errors.password}
                                hint={
                                    settings?.has_password
                                        ? "A password is saved. Leave empty to keep it."
                                        : "Stored encrypted. It is never shown again."
                                }
                            >
                                <PasswordInput
                                    id="password"
                                    value={data.password}
                                    onChange={(e) =>
                                        setData({
                                            ...data,
                                            password: e.target.value,
                                            remove_password: false,
                                        })
                                    }
                                    placeholder={
                                        settings?.has_password
                                            ? "••••••••"
                                            : "Mail account password"
                                    }
                                    autoComplete="new-password"
                                    maxLength={255}
                                    error={errors.password}
                                />
                            </FormField>
                        </div>
                        {settings?.has_password && (
                            <label className="flex items-center gap-2 text-sm text-gray-600">
                                <input
                                    type="checkbox"
                                    checked={data.remove_password}
                                    onChange={(e) =>
                                        setData({
                                            ...data,
                                            remove_password: e.target.checked,
                                            password: "",
                                        })
                                    }
                                    className="size-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                                />
                                Remove the saved password (for servers that need
                                no login)
                            </label>
                        )}
                    </FormSection>

                    <FormSection
                        title="Sender"
                        description="The name and address people see in the From line of every email."
                    >
                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField
                                label="From address"
                                htmlFor="from_address"
                                required
                                error={errors.from_address}
                                hint="Most servers only allow an address of the account above."
                            >
                                <TextInput
                                    id="from_address"
                                    type="email"
                                    icon={AtSign}
                                    value={data.from_address}
                                    onChange={(e) =>
                                        setData("from_address", e.target.value)
                                    }
                                    placeholder="e.g. support@yourdomain.com"
                                    maxLength={255}
                                    error={errors.from_address}
                                />
                            </FormField>
                            <FormField
                                label="From name"
                                htmlFor="from_name"
                                required
                                error={errors.from_name}
                            >
                                <TextInput
                                    id="from_name"
                                    value={data.from_name}
                                    onChange={(e) =>
                                        setData("from_name", e.target.value)
                                    }
                                    placeholder="e.g. FNF Tourism"
                                    maxLength={100}
                                    error={errors.from_name}
                                />
                            </FormField>
                        </div>
                    </FormSection>
                </form>

                <TestMailForm disabled={isDirty} />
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
                                : "Nothing saved yet: the .env settings are in use."}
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
                        form="mail-settings-form"
                        processing={processing}
                        processingLabel="Saving..."
                        icon={Save}
                        disabled={processing || !isDirty}
                        className="w-auto px-5 py-2.5"
                    >
                        Save mail settings
                    </SubmitButton>
                </div>
            </div>

            <ConfirmModal
                open={confirmingRemove}
                onClose={() => setConfirmingRemove(false)}
                onConfirm={removeSaved}
                processing={removing}
                title="Use the .env settings again?"
                confirmLabel="Remove saved settings"
            >
                <p>
                    The mail settings saved here, including the password, will
                    be deleted. Emails will be sent with the server's .env
                    file again.
                </p>
            </ConfirmModal>
        </>
    );
}

MailSettings.layout = (page) => <AdminLayout>{page}</AdminLayout>;
