import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import TextInput from '@/Components/Form/TextInput';

/** Password field with a show / hide toggle. */
export default function PasswordInput({ className, ...props }) {
    const [visible, setVisible] = useState(false);
    const Toggle = visible ? EyeOff : Eye;

    return (
        <div className="relative">
            <TextInput type={visible ? 'text' : 'password'} icon={Lock} className="pr-11" {...props} />
            <button
                type="button"
                onClick={() => setVisible(!visible)}
                className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-ink"
                aria-label={visible ? 'Hide password' : 'Show password'}
                aria-pressed={visible}
            >
                <Toggle className="size-4" />
            </button>
        </div>
    );
}
