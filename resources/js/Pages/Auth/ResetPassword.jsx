import { Head, useForm } from '@inertiajs/react';
import { KeyRound, Mail } from 'lucide-react';
import AuthHeading from '@/Components/Auth/AuthHeading';
import FormField from '@/Components/Form/FormField';
import PasswordInput from '@/Components/Form/PasswordInput';
import SubmitButton from '@/Components/Form/SubmitButton';
import TextInput from '@/Components/Form/TextInput';
import AuthLayout from '@/Layouts/AuthLayout';

export default function ResetPassword({ token, email }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    function submit(event) {
        event.preventDefault();
        post('/reset-password', { onFinish: () => reset('password', 'password_confirmation') });
    }

    return (
        <>
            <Head title="Reset Password" />

            <AuthHeading title="Choose a new password" description="Pick a strong password you haven't used before." />

            <form onSubmit={submit} className="space-y-5" noValidate>
                <FormField label="Email Address" htmlFor="email" error={errors.email}>
                    <TextInput
                        id="email"
                        type="email"
                        icon={Mail}
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        autoComplete="username"
                        required
                        error={errors.email}
                    />
                </FormField>

                <FormField label="New Password" htmlFor="password" error={errors.password} hint="At least 8 characters.">
                    <PasswordInput
                        id="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        autoComplete="new-password"
                        placeholder="Create a new password"
                        autoFocus
                        required
                        error={errors.password}
                    />
                </FormField>

                <FormField label="Confirm New Password" htmlFor="password_confirmation">
                    <PasswordInput
                        id="password_confirmation"
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        autoComplete="new-password"
                        placeholder="Repeat the new password"
                        required
                    />
                </FormField>

                <SubmitButton processing={processing} processingLabel="Saving..." icon={KeyRound}>
                    Reset Password
                </SubmitButton>
            </form>
        </>
    );
}

ResetPassword.layout = (page) => <AuthLayout>{page}</AuthLayout>;
