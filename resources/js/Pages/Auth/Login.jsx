import { Head, Link, useForm } from '@inertiajs/react';
import { LogIn, Mail } from 'lucide-react';
import Alert from '@/Components/Common/Alert';
import AuthHeading from '@/Components/Auth/AuthHeading';
import Checkbox from '@/Components/Form/Checkbox';
import FormField from '@/Components/Form/FormField';
import PasswordInput from '@/Components/Form/PasswordInput';
import SubmitButton from '@/Components/Form/SubmitButton';
import TextInput from '@/Components/Form/TextInput';
import AuthLayout from '@/Layouts/AuthLayout';

export default function Login({ status }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    function submit(event) {
        event.preventDefault();
        post('/login', { onFinish: () => reset('password') });
    }

    return (
        <>
            <Head title="Login" />

            <AuthHeading title="Welcome back" description="Log in to manage your bookings and plan your next trip." />

            {status && <Alert className="mb-6">{status}</Alert>}

            <form onSubmit={submit} className="space-y-5" noValidate>
                <FormField label="Email Address" htmlFor="email" error={errors.email}>
                    <TextInput
                        id="email"
                        type="email"
                        icon={Mail}
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        autoComplete="username"
                        placeholder="you@example.com"
                        autoFocus
                        required
                        error={errors.email}
                    />
                </FormField>

                <div>
                    <div className="mb-1.5 flex items-center justify-between">
                        <label htmlFor="password" className="text-sm font-semibold text-ink">
                            Password
                        </label>
                        <Link href="/forgot-password" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
                            Forgot password?
                        </Link>
                    </div>
                    <PasswordInput
                        id="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        required
                        error={errors.password}
                    />
                    {errors.password && <p className="mt-1.5 text-xs font-medium text-red-500">{errors.password}</p>}
                </div>

                <Checkbox
                    label="Keep me logged in"
                    checked={data.remember}
                    onChange={(e) => setData('remember', e.target.checked)}
                />

                <SubmitButton processing={processing} processingLabel="Logging in..." icon={LogIn}>
                    Log In
                </SubmitButton>
            </form>

            <p className="mt-8 text-center text-sm text-gray-500">
                New to us?{' '}
                <Link href="/register" className="font-semibold text-brand-600 hover:text-brand-700">
                    Create an account
                </Link>
            </p>
        </>
    );
}

Login.layout = (page) => <AuthLayout>{page}</AuthLayout>;
