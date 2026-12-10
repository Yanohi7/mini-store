import type { FormEvent } from 'react';
import { productsApi } from '../../api/products';
import type { Product } from '../../api/products';
import { Dialog, DialogActions } from '../../components/Dialog';
import { useAction } from '../../hooks/useAction';
import { ProductPhotoField } from './ProductPhotoField';
import { readProductPhoto } from './productPhoto';

export function ProductPhotoDialog({ product, onClose, onSaved }: {
    product: Product;
    onClose: () => void;
    onSaved: (id: number) => void;
}) {
    const { pending, error, run } = useAction();

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);

        void run(async () => {
            const photo = readProductPhoto(form);
            if (!photo) throw new Error('Choose a photo to upload.');
            await productsApi.uploadImage(product.id, photo);
            onSaved(product.id);
        });
    }

    return (
        <Dialog title="Add product photo" busy={pending} onClose={onClose}>
            <form className="store-form" onSubmit={submit}>
                <p>{product.name}</p>
                <fieldset className="form-fields" disabled={pending}>
                    <ProductPhotoField required />
                </fieldset>
                {error && <p className="error-text" role="alert">{error}</p>}
                <DialogActions>
                    <button className="store-button" type="button" disabled={pending} onClick={onClose}>Cancel</button>
                    <button className="store-button primary" disabled={pending}>{pending ? 'Uploading…' : 'Upload photo'}</button>
                </DialogActions>
            </form>
        </Dialog>
    );
}
