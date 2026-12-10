import { useCallback, useState } from 'react';
import type { FormEvent } from 'react';
import type { Category } from '../../api/categories';
import { errorMessage } from '../../api/http';
import { productsApi } from '../../api/products';
import type { ProductInput } from '../../api/products';
import { Dialog, DialogActions } from '../../components/Dialog';
import { useAction } from '../../hooks/useAction';
import { useResource } from '../../hooks/useResource';
import { ProductPhotoField } from './ProductPhotoField';
import { readProductPhoto } from './productPhoto';

type ProductFormProps = {
    id?: number;
    categories: Category[];
    onClose: () => void;
    onSaved: (id: number) => void;
    onPartialSave: (id: number) => void;
};

export function ProductForm({ id, categories, onClose, onSaved, onPartialSave }: ProductFormProps) {
    const load = useCallback(
        (signal: AbortSignal) => id === undefined ? Promise.resolve(null) : productsApi.get(id, signal),
        [id],
    );
    const { data: product, error: loadError } = useResource(load);
    const { pending, error, run } = useAction();
    const [createdId, setCreatedId] = useState<number>();
    const editing = id !== undefined;
    const showFields = !editing || Boolean(product);

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const input: ProductInput = {
            name: String(form.get('name')).trim(),
            price: Number(form.get('price')),
            stockQuantity: Number(form.get('stockQuantity')),
            isAvailable: form.has('isAvailable'),
            categoryId: Number(form.get('categoryId')),
        };
        void run(async () => {
            const photo = readProductPhoto(form);
            let savedId = id ?? createdId;

            if (savedId === undefined) {
                const created = await productsApi.create(input);
                savedId = created.id;
                setCreatedId(savedId);
            } else {
                await productsApi.update(savedId, input);
            }

            if (photo) {
                try {
                    await productsApi.uploadImage(savedId, photo);
                } catch (failure) {
                    onPartialSave(savedId);
                    throw new Error(`Product details were saved. Photo upload failed. ${errorMessage(failure)}`, { cause: failure });
                }
            }

            onSaved(savedId);
        });
    }

    return (
        <Dialog title={editing ? 'Edit product' : 'Add product'} busy={pending} onClose={onClose}>
            <form onSubmit={submit} className="store-form">
                {showFields && (
                    <fieldset disabled={pending} className="form-fields">
                        <label>Name<input name="name" required defaultValue={product?.name} /></label>
                        <div className="form-pair">
                            <label>Price<input name="price" type="number" min="0" step="any" required defaultValue={product?.price} /></label>
                            <label>Stock<input name="stockQuantity" type="number" min="0" step="1" required defaultValue={product?.stockQuantity ?? 0} /></label>
                        </div>
                        <label>
                            Category
                            <select name="categoryId" required defaultValue={product?.categoryId ?? ''}>
                                <option value="" disabled>Select a category</option>
                                {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                            </select>
                        </label>
                        <label className="checkbox-field">
                            <input name="isAvailable" type="checkbox" defaultChecked={product?.isAvailable ?? true} /> Available
                        </label>
                        <ProductPhotoField imageUrl={product?.imageUrl} />
                    </fieldset>
                )}
                {!showFields && !loadError && <p role="status">Loading product…</p>}
                {showFields && categories.length === 0 && <p>Add a category before saving a product.</p>}
                {(loadError || error) && <p className="error-text" role="alert">{loadError || error}</p>}
                <DialogActions>
                    <button className="store-button" type="button" disabled={pending} onClick={onClose}>Cancel</button>
                    <button className="store-button primary" disabled={pending || !showFields || categories.length === 0}>
                        {pending ? 'Saving…' : 'Save product'}
                    </button>
                </DialogActions>
            </form>
        </Dialog>
    );
}
