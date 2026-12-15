import { Head, Link, useForm } from '@inertiajs/react';
import { Mail, Phone, User, UserPlus } from 'lucide-react';
import AuthHeading from '@/Components/Auth/AuthHeading';
import Checkbox from '@/Components/Form/Checkbox';
import FormField from '@/Components/Form/FormField';
import PasswordInput from '@/Components/Form/PasswordInput';
import SubmitButton from '@/Components/Form/SubmitButton';
import TextInput from '@/Components/Form/TextInput';
import PhoneInput from '@/Components/Form/PhoneInput';
import AuthLayout from '@/Layouts/AuthLayout';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
        terms: false,
        newsletter: false,
    });

    function submit(event) {
        event.preventDefault();
        post('/register', { onFinish: () => reset('password', 'password_confirmation') });
    }

    return (
        <>
            <Head title="Create Account" />

            <AuthHeading
                title="Create your account"
                description="Join us to book tours faster, save your favourite trips and track every booking."
            />

            <form onSubmit={submit} className="space-y-5" noValidate>
                <FormField label="Full Name" htmlFor="name" required error={errors.name}>
                    <TextInput
                        id="name"
                        icon={User}
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        autoComplete="name"
                        placeholder="Your full name"
                        autoFocus
                        required
                        error={errors.name}
                    />
                </FormField>

                <div className="grid gap-5 sm:grid-cols-2">
                    <FormField label="Email Address" htmlFor="email" required error={errors.email}>
                        <TextInput
                            id="email"
                            type="email"
                            icon={Mail}
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            autoComplete="email"
                            placeholder="you@example.com"
                            required
                            error={errors.email}
                        />
                    </FormField>

                    <FormField label="Phone" htmlFor="phone" error={errors.phone} hint="Optional">
                        <PhoneInput
                            id="phone"
                            icon={Phone}
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            error={errors.phone}
                        />
                    </FormField>
                </div>

                <FormField
                    label="Password"
                    htmlFor="password"
                    required
                    error={errors.password}
                    hint="At least 8 characters."
                >
                    <PasswordInput
                        id="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        autoComplete="new-password"
                        placeholder="Create a password"
                        required
                        error={errors.password}
                    />
                </FormField>

                <FormField label="Confirm Password" htmlFor="password_confirmation" required>
                    <PasswordInput
                        id="password_confirmation"
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        autoComplete="new-password"
                        placeholder="Repeat your password"
                        required
                    />
                </FormField>

                <div>
                    <Checkbox
                        checked={data.terms}
                        onChange={(e) => setData('terms', e.target.checked)}
                        error={errors.terms}
                        label={
                            <>
                                I agree to the <span className="font-semibold text-ink">Terms &amp; Conditions</span> and{' '}
                                <span className="font-semibold text-ink">Privacy Policy</span>.
                            </>
                        }
                    />
                    {errors.terms && <p className="mt-1.5 text-xs font-medium text-red-500">{errors.terms}</p>}
                </div>

                <Checkbox
                    checked={data.newsletter}
                    onChange={(e) => setData('newsletter', e.target.checked)}
                    label="Yes, send me the newsletter with travel news, deals and special offers."
                />

                <SubmitButton processing={processing} processingLabel="Creating account..." icon={UserPlus}>
                    Create Account
                </SubmitButton>
            </form>

            <p className="mt-8 text-center text-sm text-gray-500">
                Already have an account?{' '}
                <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">
                    Log in
                </Link>
            </p>
        </>
    );
}

Register.layout = (page) => <AuthLayout>{page}</AuthLayout>;
