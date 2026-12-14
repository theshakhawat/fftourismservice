import TextInput from './TextInput';

/**
 * Bangladeshi mobile number field: digits only, at most 11 (e.g. 01712345678).
 * Works both as a controlled input (value + onChange) and inside <Form> with a name.
 */
export default function PhoneInput({ onChange, placeholder = '01XXXXXXXXX', ...props }) {
    function handleChange(event) {
        const digits = event.target.value.replace(/\D/g, '').slice(0, 11);

        if (event.target.value !== digits) {
            event.target.value = digits;
        }

        onChange?.(event);
    }

    return (
        <TextInput
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={11}
            pattern="01[3-9][0-9]{8}"
            title="11-digit Bangladeshi mobile number, e.g. 01712345678"
            placeholder={placeholder}
            onChange={handleChange}
            {...props}
        />
    );
}
