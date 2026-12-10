import { useEffect, useRef } from 'react';
import type { Product } from '../../api/products';
import { productColumns } from './productSorting';
import type { ProductColumn, ProductSort } from './productSorting';
import { ProductPreview } from './ProductPreview';

type ProductCatalogProps = {
    products: Product[];
    categoryNames: ReadonlyMap<number, string>;
    selectedProduct?: Product;
    query: string;
    sort?: ProductSort;
    onSort: (column: ProductColumn) => void;
    onSelect: (id: number) => void;
    onAddPhoto: (product: Product) => void;
};

export function ProductCatalog({ products, categoryNames, selectedProduct, query, sort, onSort, onSelect, onAddPhoto }: ProductCatalogProps) {
    const list = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (list.current) list.current.scrollTop = 0;
    }, [query, sort]);

    return (
        <div className="catalog-body">
            <div className="catalog-list" ref={list}>
                <table className="product-table" aria-label="Products">
                    <thead>
                        <tr>
                            {productColumns.map(({ key, label }) => {
                                const direction = sort?.column === key ? sort.direction : undefined;
                                return (
                                    <th key={key} scope="col" aria-sort={direction}>
                                        <button type="button" className="sort-button" onClick={() => onSort(key)}>
                                            <span className="sort-label">{label}</span>
                                            {direction && (
                                                <span className="sort-steps" data-direction={direction} aria-hidden="true">
                                                    <span />
                                                    <span />
                                                    <span />
                                                </span>
                                            )}
                                        </button>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {products.map((product) => {
                            const isSelected = product.id === selectedProduct?.id;
                            return (
                                <tr key={product.id} data-selected={isSelected} onClick={() => onSelect(product.id)}>
                                    <td><button type="button" aria-pressed={isSelected}>{product.name}</button></td>
                                    <td>{categoryNames.get(product.categoryId) ?? '-'}</td>
                                    <td>{product.price.toFixed(2)}</td>
                                    <td>{product.stockQuantity}</td>
                                    <td>{product.isAvailable ? 'Available' : 'Unavailable'}</td>
                                </tr>
                            );
                        })}
                        {products.length === 0 && (
                            <tr className="catalog-empty">
                                <td colSpan={productColumns.length}>
                                    <span role="status">{query.trim() ? 'No matching products.' : 'No products yet.'}</span>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <ProductPreview
                key={selectedProduct ? `${selectedProduct.id}:${selectedProduct.imageUrl ?? ''}` : 'no-selection'}
                product={selectedProduct}
                onAddPhoto={onAddPhoto}
            />
        </div>
    );
}
