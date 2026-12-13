import { Head, useForm } from '@inertiajs/react';
import { Check, KeyRound, ShieldCheck } from 'lucide-react';
import FormField from '@/Components/Form/FormField';
import PasswordInput from '@/Components/Form/PasswordInput';
import SubmitButton from '@/Components/Form/SubmitButton';
import FormSection from '@/Components/Panel/FormSection';
import PageTitle from '@/Components/Panel/PageTitle';
import AdminLayout from '@/Layouts/AdminLayout';
import { cn } from '@/Utils/format';

const emptyForm = {
    current_password: '',
    password: '',
    password_confirmation: '',
};

function Requirement({ met, children }) {
    return (
        <li className={cn('flex items-center gap-2 text-xs transition-colors', met ? 'text-brand-700' : 'text-gray-500')}>
            <span
                className={cn(
                    'grid size-4 place-items-center rounded-full transition-colors',
                    met ? 'bg-brand-600 text-white' : 'bg-gray-200 text-transparent',
                )}
            >
                <Check className="size-3" strokeWidth={3} />
            </span>
            {children}
            <span className="sr-only">{met ? '(done)' : '(not yet)'}</span>
        </li>
    );
}

export default function ChangePassword() {
    const { data, setData, put, processing, errors, reset, clearErrors } = useForm(emptyForm);

    const requirements = [
        { met: data.password.length >= 8, label: 'At least 8 characters' },
        {
            met: data.password.length > 0 && data.password !== data.current_password,
            label: 'Different from your current password',
        },
        {
            met: data.password.length > 0 && data.password === data.password_confirmation,
            label: 'Both new passwords match',
        },
    ];

    function submit(event) {
        event.preventDefault();
        put('/admin/password', {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                clearErrors();
            },
            onError: () => reset('password', 'password_confirmation'),
        });
    }

    return (
        <>
            <Head title="Change Password" />

            <PageTitle title="Change Password" description="Keep your admin account secure with a strong, unique password." />

            <form onSubmit={submit} noValidate>
                <FormSection
                    title="Update password"
                    description="Enter your current password first, then choose a new one. You will stay logged in on this device."
                    footer={
                        <SubmitButton
                            processing={processing}
                            processingLabel="Updating..."
                            icon={KeyRound}
                            className="w-auto px-5 py-2.5"
                        >
                            Update password
                        </SubmitButton>
                    }
                >
                    <FormField label="Current password" htmlFor="current_password" required error={errors.current_password}>
                        <PasswordInput
                            id="current_password"
                            value={data.current_password}
                            onChange={(e) => setData('current_password', e.target.value)}
                            autoComplete="current-password"
                            required
                            error={errors.current_password}
                        />
                    </FormField>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField label="New password" htmlFor="password" required error={errors.password}>
                            <PasswordInput
                                id="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                autoComplete="new-password"
                                required
                                error={errors.password}
                            />
                        </FormField>

                        <FormField label="Confirm new password" htmlFor="password_confirmation" required>
                            <PasswordInput
                                id="password_confirmation"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                autoComplete="new-password"
                                required
                            />
                        </FormField>
                    </div>

                    <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-4">
                        <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-ink">
                            <ShieldCheck className="size-4 text-brand-600" /> Your new password must have
                        </p>
                        <ul className="space-y-2">
                            {requirements.map((requirement) => (
                                <Requirement key={requirement.label} met={requirement.met}>
                                    {requirement.label}
                                </Requirement>
                            ))}
                        </ul>
                    </div>
                </FormSection>
            </form>
        </>
    );
}

ChangePassword.layout = (page) => <AdminLayout>{page}</AdminLayout>;
