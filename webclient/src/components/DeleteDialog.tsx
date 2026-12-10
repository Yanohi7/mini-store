import { Dialog, DialogActions } from './Dialog';
import { useAction } from '../hooks/useAction';

type DeleteDialogProps = {
    kind: 'product' | 'category';
    name: string;
    onClose: () => void;
    onDelete: () => Promise<void>;
};

export function DeleteDialog({ kind, name, onClose, onDelete }: DeleteDialogProps) {
    const { pending, error, run } = useAction();
    return (
        <Dialog title={`Delete ${kind}`} busy={pending} onClose={onClose}>
            <p>Delete <strong>{name}</strong>?</p>
            {error && <p className="error-text" role="alert">{error}</p>}
            <DialogActions>
                <button className="store-button" type="button" onClick={onClose} disabled={pending}>Cancel</button>
                <button className="store-button danger" type="button" onClick={() => void run(onDelete)} disabled={pending}>
                    {pending ? 'Deleting…' : 'Delete'}
                </button>
            </DialogActions>
        </Dialog>
    );
}
