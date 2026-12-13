import { useState } from 'react';
import { Form } from '@inertiajs/react';
import { CheckCircle2, Loader2, Mail, Phone, Send, User } from 'lucide-react';
import SectionTag from '@/Components/Common/SectionTag';
import FormField from '@/Components/Form/FormField';
import SelectMenu from '@/Components/Form/SelectMenu';
import TextArea from '@/Components/Form/TextArea';
import TextInput from '@/Components/Form/TextInput';
import { fieldBase, fieldState, labelBase } from '@/Components/Form/styles';
import { cn } from '@/Utils/format';

export default function ContactForm({ subjects = [] }) {
    const defaultSubject = subjects[0]?.value ?? '';
    const [subject, setSubject] = useState(defaultSubject);

    return (
        <div className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-black/5 sm:p-8">
            <SectionTag>Get in Touch</SectionTag>
            <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-ink sm:text-[28px]">Send Us a Message</h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-500">
                Have a question or planning a trip? Fill in the form and our team will get back to you shortly.
            </p>

            <Form
                action="/contact"
                method="post"
                options={{ preserveScroll: true }}
                resetOnSuccess
                onSuccess={() => setSubject(defaultSubject)}
                className="mt-7"
            >
                {({ errors, processing, wasSuccessful }) => (
                    <>
                        {wasSuccessful && (
                            <div
                                role="status"
                                className="mb-6 flex animate-fade-in items-start gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-800"
                            >
                                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand-600" />
                                <p>
                                    <span className="font-semibold">Thank you! Your message has been sent.</span> We will get
                                    back to you within 24 hours.
                                </p>
                            </div>
                        )}

                        <div className="grid gap-5 sm:grid-cols-2">
                            <FormField label="Full Name" htmlFor="contact-name" required error={errors.name}>
                                <TextInput
                                    id="contact-name"
                                    name="name"
                                    icon={User}
                                    autoComplete="name"
                                    placeholder="Your full name"
                                    required
                                    error={errors.name}
                                />
                            </FormField>

                            <FormField label="Email Address" htmlFor="contact-email" required error={errors.email}>
                                <TextInput
                                    id="contact-email"
                                    type="email"
                                    name="email"
                                    icon={Mail}
                                    autoComplete="email"
                                    placeholder="you@example.com"
                                    required
                                    error={errors.email}
                                />
                            </FormField>

                            <FormField label="Phone Number" htmlFor="contact-phone" error={errors.phone} hint="Optional">
                                <TextInput
                                    id="contact-phone"
                                    type="tel"
                                    name="phone"
                                    icon={Phone}
                                    autoComplete="tel"
                                    placeholder="+880 1XXX-XXXXXX"
                                    error={errors.phone}
                                />
                            </FormField>

                            <div>
                                <SelectMenu
                                    name="subject"
                                    label={
                                        <>
                                            Subject<span className="ml-0.5 text-red-500">*</span>
                                        </>
                                    }
                                    labelClassName={labelBase}
                                    value={subject}
                                    onChange={setSubject}
                                    options={subjects}
                                    buttonClassName={cn(fieldBase, fieldState(errors.subject), 'flex data-open:border-brand-500')}
                                    optionsClassName="w-[var(--button-width)] [--anchor-gap:8px]"
                                />
                                {errors.subject && <p className="mt-1.5 text-xs font-medium text-red-500">{errors.subject}</p>}
                            </div>

                            <FormField
                                label="Your Message"
                                htmlFor="contact-message"
                                required
                                error={errors.message}
                                className="sm:col-span-2"
                            >
                                <TextArea
                                    id="contact-message"
                                    name="message"
                                    rows={6}
                                    placeholder="Tell us about your travel plan, dates and number of travelers..."
                                    required
                                    error={errors.message}
                                />
                            </FormField>

                            {/* Honeypot field for bots – hidden from people and screen readers */}
                            <div className="hidden" aria-hidden="true">
                                <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs text-gray-400">
                                <span className="text-red-500">*</span> Required fields. We never share your details.
                            </p>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-7 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:opacity-70"
                            >
                                {processing ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                                {processing ? 'Sending...' : 'Send Message'}
                            </button>
                        </div>
                    </>
                )}
            </Form>
        </div>
    );
}
