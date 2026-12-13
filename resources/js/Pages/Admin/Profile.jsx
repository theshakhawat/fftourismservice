import { Head, useForm } from '@inertiajs/react';
import { CalendarDays, Mail, Phone, Save, ShieldCheck, User } from 'lucide-react';
import FormField from '@/Components/Form/FormField';
import SubmitButton from '@/Components/Form/SubmitButton';
import TextInput from '@/Components/Form/TextInput';
import Avatar from '@/Components/Panel/Avatar';
import FormSection from '@/Components/Panel/FormSection';
import PageTitle from '@/Components/Panel/PageTitle';
import AdminLayout from '@/Layouts/AdminLayout';

function ProfileSummary({ profile }) {
    const facts = [
        { icon: Mail, label: profile.email },
        { icon: Phone, label: profile.phone || 'No phone added' },
        { icon: CalendarDays, label: `Joined ${profile.member_since}` },
    ];

    return (
        <section className="mb-5 overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs">
            <div className="h-24 bg-gradient-to-r from-brand-800 via-brand-700 to-brand-600" />
            <div className="flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end sm:px-6">
                <Avatar name={profile.name} className="-mt-10 size-20 text-xl ring-4 ring-white" />
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate font-display text-xl font-bold text-ink">{profile.name}</h2>
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-100">
                            <ShieldCheck className="size-3" /> {profile.role}
                        </span>
                    </div>
                    <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-gray-500">
                        {facts.map(({ icon: Icon, label }) => (
                            <li key={label} className="flex min-w-0 items-center gap-1.5">
                                <Icon className="size-4 shrink-0 text-gray-400" />
                                <span className="truncate">{label}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}

export default function Profile({ profile }) {
    const { data, setData, patch, processing, errors, isDirty, reset, setDefaults } = useForm({
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
    });

    function submit(event) {
        event.preventDefault();
        patch('/admin/profile', {
            preserveScroll: true,
            onSuccess: () => setDefaults(),
        });
    }

    return (
        <>
            <Head title="My Profile" />

            <PageTitle title="My Profile" description="Manage the name, email and phone number on your admin account." />

            <ProfileSummary profile={profile} />

            <form onSubmit={submit} noValidate>
                <FormSection
                    title="Personal information"
                    description="Your email is also the address you log in with. Use one you check often."
                    footer={
                        <>
                            {profile.updated && (
                                <p className="mr-auto text-xs text-gray-400">Last updated {profile.updated}</p>
                            )}
                            <button
                                type="button"
                                onClick={() => reset()}
                                disabled={!isDirty || processing}
                                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent"
                            >
                                Discard changes
                            </button>
                            <SubmitButton
                                processing={processing}
                                processingLabel="Saving..."
                                icon={Save}
                                disabled={!isDirty || processing}
                                className="w-auto px-5 py-2.5"
                            >
                                Save changes
                            </SubmitButton>
                        </>
                    }
                >
                    <FormField label="Full name" htmlFor="name" required error={errors.name}>
                        <TextInput
                            id="name"
                            icon={User}
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            autoComplete="name"
                            required
                            error={errors.name}
                        />
                    </FormField>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField label="Email address" htmlFor="email" required error={errors.email}>
                            <TextInput
                                id="email"
                                type="email"
                                icon={Mail}
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                autoComplete="email"
                                required
                                error={errors.email}
                            />
                        </FormField>

                        <FormField label="Phone number" htmlFor="phone" error={errors.phone} hint="Optional">
                            <TextInput
                                id="phone"
                                type="tel"
                                icon={Phone}
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                autoComplete="tel"
                                placeholder="+880 1XXX-XXXXXX"
                                error={errors.phone}
                            />
                        </FormField>
                    </div>
                </FormSection>
            </form>
        </>
    );
}

Profile.layout = (page) => <AdminLayout>{page}</AdminLayout>;
