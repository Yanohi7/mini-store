import { useCallback } from 'react';
import type { FormEvent } from 'react';
import { categoriesApi } from '../../api/categories';
import type { CategoryInput } from '../../api/categories';
import { Dialog, DialogActions } from '../../components/Dialog';
import { useAction } from '../../hooks/useAction';
import { useResource } from '../../hooks/useResource';

type CategoryFormProps = {
    id?: number;
    onClose: () => void;
    onSaved: (id: number) => void;
};

export function CategoryForm({ id, onClose, onSaved }: CategoryFormProps) {
    const load = useCallback(
        (signal: AbortSignal) => id === undefined ? Promise.resolve(null) : categoriesApi.get(id, signal),
        [id],
    );
    const { data: category, error: loadError } = useResource(load);
    const { pending, error, run } = useAction();
    const editing = id !== undefined;
    const showFields = !editing || Boolean(category);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const input: CategoryInput = {
            name: String(form.get('name')).trim(),
            description: String(form.get('description')).trim() || null,
        };
        void run(async () => {
            if (id === undefined) {
                const created = await categoriesApi.create(input);
                onSaved(created.id);
            } else {
                await categoriesApi.update(id, input);
                onSaved(id);
            }
        });
    }

    return (
        <Dialog title={editing ? 'Edit category' : 'Add category'} onClose={onClose} busy={pending}>
            <form className="store-form" onSubmit={submit}>
                {showFields && (
                    <fieldset disabled={pending} className="form-fields">
                        <label>Name<input name="name" required defaultValue={category?.name} /></label>
                        <label>Description<textarea name="description" rows={3} defaultValue={category?.description ?? ''} /></label>
                    </fieldset>
                )}
                {!showFields && !loadError && <p role="status">Loading category…</p>}
                {(loadError || error) && <p className="error-text" role="alert">{loadError || error}</p>}
                <DialogActions>
                    <button className="store-button" type="button" disabled={pending} onClick={onClose}>Cancel</button>
                    <button className="store-button primary" disabled={pending || !showFields}>{pending ? 'Saving…' : 'Save category'}</button>
                </DialogActions>
            </form>
        </Dialog>
    );
}
