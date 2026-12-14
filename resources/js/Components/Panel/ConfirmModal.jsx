import { Trash2 } from 'lucide-react';
import Modal from '@/Components/Panel/Modal';
import SubmitButton from '@/Components/Form/SubmitButton';

/** "Are you sure?" dialog for destructive actions. */
export default function ConfirmModal({ open, onClose, onConfirm, processing = false, title, confirmLabel = 'Delete', children }) {
    return (
        <Modal
            open={open}
            onClose={() => !processing && onClose()}
            title={title}
            size="sm"
            footer={
                <>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                        className="rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-100"
                    >
                        Cancel
                    </button>
                    <SubmitButton
                        type="button"
                        onClick={onConfirm}
                        processing={processing}
                        processingLabel="Deleting..."
                        icon={Trash2}
                        className="w-auto bg-red-600 px-5 py-2.5 hover:bg-red-700 focus-visible:outline-red-600"
                    >
                        {confirmLabel}
                    </SubmitButton>
                </>
            }
        >
            <div className="text-sm leading-relaxed text-gray-600">{children}</div>
        </Modal>
    );
}
