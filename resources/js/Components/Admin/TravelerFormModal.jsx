import { useEffect } from "react";
import { useForm } from "@inertiajs/react";
import { Mail, Save, UserRound } from "lucide-react";
import FormField from "@/Components/Form/FormField";
import PasswordInput from "@/Components/Form/PasswordInput";
import PhoneInput from "@/Components/Form/PhoneInput";
import SubmitButton from "@/Components/Form/SubmitButton";
import TextInput from "@/Components/Form/TextInput";
import Modal from "@/Components/Panel/Modal";

const emptyTraveler = { name: "", email: "", phone: "", password: "" };

/** Add a traveler account, or edit one when `traveler` is given. */
export default function TravelerFormModal({ open, traveler, onClose }) {
    const editing = Boolean(traveler);
    const form = useForm(emptyTraveler);
    const { data, setData, processing, errors, reset, clearErrors } = form;

    useEffect(() => {
        if (open) {
            clearErrors();
            setData(
                traveler
                    ? {
                          name: traveler.name,
                          email: traveler.email,
                          phone: traveler.phone ?? "",
                          password: "",
                      }
                    : emptyTraveler,
            );
        }
        // Re-initialise only when the dialog opens for a (different) traveler.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, traveler?.id]);

    function change(field, value) {
        setData(field, value);
        clearErrors(field);
    }

    function close() {
        if (!processing) {
            onClose();
        }
    }

    function submit(event) {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        };

        if (editing) {
            form.put(`/admin/travelers/${traveler.id}`, options);
        } else {
            form.post("/admin/travelers", options);
        }
    }

    return (
        <Modal
            open={open}
            onClose={close}
            title={editing ? "Edit traveler" : "Add traveler"}
            description={
                editing
                    ? "Change the account details. Leave the password empty to keep it."
                    : "Creates an account the traveler can sign in with."
            }
            footer={
                <>
                    <button
                        type="button"
                        onClick={close}
                        className="rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-100"
                    >
                        Cancel
                    </button>
                    <SubmitButton
                        form="traveler-form"
                        processing={processing}
                        processingLabel="Saving..."
                        icon={Save}
                        className="w-auto px-5 py-2.5"
                    >
                        {editing ? "Save changes" : "Add traveler"}
                    </SubmitButton>
                </>
            }
        >
            <form
                id="traveler-form"
                onSubmit={submit}
                className="space-y-5"
                noValidate
            >
                <FormField
                    label="Full name"
                    htmlFor="traveler-name"
                    required
                    error={errors.name}
                >
                    <TextInput
                        id="traveler-name"
                        icon={UserRound}
                        value={data.name}
                        onChange={(e) => change("name", e.target.value)}
                        placeholder="e.g. Rahim Uddin"
                        maxLength={100}
                        autoComplete="off"
                        error={errors.name}
                    />
                </FormField>
                <FormField
                    label="Email"
                    htmlFor="traveler-email"
                    required
                    error={errors.email}
                    hint="Used to sign in."
                >
                    <TextInput
                        id="traveler-email"
                        type="email"
                        icon={Mail}
                        value={data.email}
                        onChange={(e) => change("email", e.target.value)}
                        placeholder="name@example.com"
                        maxLength={255}
                        autoComplete="off"
                        error={errors.email}
                    />
                </FormField>
                <FormField
                    label="Phone"
                    htmlFor="traveler-phone"
                    error={errors.phone}
                    hint="Optional. 11-digit Bangladeshi mobile number."
                >
                    <PhoneInput
                        id="traveler-phone"
                        value={data.phone}
                        onChange={(e) => change("phone", e.target.value)}
                        error={errors.phone}
                    />
                </FormField>
                <FormField
                    label="Password"
                    htmlFor="traveler-password"
                    required={!editing}
                    error={errors.password}
                    hint={
                        editing
                            ? "Leave empty to keep the current password."
                            : "At least 8 characters. Share it with the traveler."
                    }
                >
                    <PasswordInput
                        id="traveler-password"
                        value={data.password}
                        onChange={(e) => change("password", e.target.value)}
                        placeholder={editing ? "New password (optional)" : "Password"}
                        autoComplete="new-password"
                        error={errors.password}
                    />
                </FormField>
            </form>
        </Modal>
    );
}
