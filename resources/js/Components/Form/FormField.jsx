import { cn } from '@/Utils/format';
import { labelBase } from './styles';

export default function FormField({ label, htmlFor, required = false, error, hint, className, children }) {
    return (
        <div className={className}>
            {label && (
                <label htmlFor={htmlFor} className={labelBase}>
                    {label}
                    {required && <span className="ml-0.5 text-red-500">*</span>}
                </label>
            )}
            {children}
            {error ? (
                <p className="mt-1.5 text-xs font-medium text-red-500">{error}</p>
            ) : (
                hint && <p className={cn('mt-1.5 text-xs text-gray-400')}>{hint}</p>
            )}
        </div>
    );
}
