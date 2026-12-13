import { cn } from '@/Utils/format';
import { fieldBase, fieldState } from './styles';

export default function TextInput({ error, icon: Icon, className, ...props }) {
    return (
        <div className="relative">
            {Icon && (
                <Icon className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            )}
            <input
                aria-invalid={error ? true : undefined}
                className={cn(fieldBase, fieldState(error), Icon && 'pl-11', className)}
                {...props}
            />
        </div>
    );
}
