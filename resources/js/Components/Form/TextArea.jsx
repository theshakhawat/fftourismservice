import { cn } from '@/Utils/format';
import { fieldBase, fieldState } from './styles';

export default function TextArea({ error, className, rows = 5, ...props }) {
    return (
        <textarea
            rows={rows}
            aria-invalid={error ? true : undefined}
            className={cn(fieldBase, fieldState(error), 'resize-y', className)}
            {...props}
        />
    );
}
