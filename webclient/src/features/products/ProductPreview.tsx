import { useState } from 'react';
import { apiAssetUrl } from '../../api/http';
import type { Product } from '../../api/products';
import './ProductPhoto.css';

export function ProductPreview({ product, onAddPhoto }: {
    product?: Product;
    onAddPhoto: (product: Product) => void;
}) {
    const [imageFailed, setImageFailed] = useState(false);
    const imageUrl = product?.imageUrl;

    return (
        <aside className="product-preview">
            <h2>{product?.name ?? 'Product preview'}</h2>
            {product && (
                imageUrl && !imageFailed ? (
                    <img src={apiAssetUrl(imageUrl)} alt={product.name} onError={() => setImageFailed(true)} />
                ) : (
                    <div className="product-photo-placeholder">
                        <span className="product-photo-icon" aria-hidden="true"><span /></span>
                        <p>{imageFailed ? 'Photo unavailable' : 'No photo yet'}</p>
                        <button className="store-button" type="button" onClick={() => onAddPhoto(product)}>Add photo</button>
                    </div>
                )
            )}
        </aside>
    );
}
