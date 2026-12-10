import { useEffect, useState } from 'react';
import { apiAssetUrl } from '../../api/http';
import './ProductPhoto.css';

export function ProductPhotoField({ imageUrl, required = false }: {
    imageUrl?: string | null;
    required?: boolean;
}) {
    const [localPreview, setLocalPreview] = useState<string>();
    const [brokenPreview, setBrokenPreview] = useState<string>();
    const preview = localPreview ?? (imageUrl ? apiAssetUrl(imageUrl) : undefined);

    useEffect(() => {
        return () => {
            if (localPreview) URL.revokeObjectURL(localPreview);
        };
    }, [localPreview]);

    return (
        <div className="product-photo-field">
            <label>
                {imageUrl ? 'Replace photo' : 'Product photo'}
                <input
                    name="photo"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    required={required}
                    onChange={(event) => {
                        const file = event.currentTarget.files?.[0];
                        setLocalPreview(file ? URL.createObjectURL(file) : undefined);
                    }}
                />
            </label>
            {preview && brokenPreview !== preview && (
                <img
                    key={preview}
                    className="product-photo-thumbnail"
                    src={preview}
                    alt={localPreview ? 'Selected product photo' : 'Current product photo'}
                    onError={() => setBrokenPreview(preview)}
                />
            )}
        </div>
    );
}
