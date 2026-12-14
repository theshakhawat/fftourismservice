import { Form, Head, Link } from '@inertiajs/react';
import { ArrowLeft, Mail, Send } from 'lucide-react';
import Alert from '@/Components/Common/Alert';
import AuthHeading from '@/Components/Auth/AuthHeading';
import FormField from '@/Components/Form/FormField';
import SubmitButton from '@/Components/Form/SubmitButton';
import TextInput from '@/Components/Form/TextInput';
import AuthLayout from '@/Layouts/AuthLayout';

export default function ForgotPassword({ status }) {
    return (
        <>
            <Head title="Forgot Password" />

            <AuthHeading
                title="Forgot your password?"
                description="No problem. Enter the email you registered with and we'll send you a link to choose a new one."
            />

            {status && <Alert className="mb-6">{status}</Alert>}

            <Form action="/forgot-password" method="post" resetOnSuccess className="space-y-5">
                {({ errors, processing }) => (
                    <>
                        <FormField label="Email Address" htmlFor="email" error={errors.email}>
                            <TextInput
                                id="email"
                                type="email"
                                name="email"
                                icon={Mail}
                                autoComplete="email"
                                placeholder="you@example.com"
                                autoFocus
                                required
                                error={errors.email}
                            />
                        </FormField>

                        <SubmitButton processing={processing} processingLabel="Sending link..." icon={Send}>
                            Email Reset Link
                        </SubmitButton>
                    </>
                )}
            </Form>

            <Link
                href="/login"
                className="mt-8 flex items-center justify-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-brand-600"
            >
                <ArrowLeft className="size-4" /> Back to login
            </Link>
        </>
    );
}

ForgotPassword.layout = (page) => <AuthLayout>{page}</AuthLayout>;
