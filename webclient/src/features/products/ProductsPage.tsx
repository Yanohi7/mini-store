import { useMemo, useState } from 'react';
import { categoriesApi } from '../../api/categories';
import { productsApi } from '../../api/products';
import type { Product } from '../../api/products';
import { DeleteDialog } from '../../components/DeleteDialog';
import { StoreLoadError } from '../../components/StoreLoadError';
import { StoreLoading } from '../../components/StoreLoading';
import { StoreToolbar } from '../../components/StoreToolbar';
import { useResource } from '../../hooks/useResource';
import { CsvImportForm } from './CsvImportForm';
import { ProductCatalog } from './ProductCatalog';
import { ProductForm } from './ProductForm';
import { ProductPhotoDialog } from './ProductPhotoDialog';
import { visibleProducts } from './productSorting';
import type { ProductColumn, ProductSort } from './productSorting';

type ProductAction =
    | { kind: 'add' | 'import' }
    | { kind: 'edit' | 'delete' | 'photo'; product: Product };

type ProductsPageProps = {
    selectedId?: number;
    onSelect: (id: number) => void;
};

export function ProductsPage({ selectedId, onSelect }: ProductsPageProps) {
    const products = useResource(productsApi.list);
    const categories = useResource(categoriesApi.list);
    const [action, setAction] = useState<ProductAction>();
    const [query, setQuery] = useState('');
    const [sort, setSort] = useState<ProductSort>();
    const categoryNames = useMemo(
        () => new Map(categories.data?.map(({ id, name }) => [id, name])),
        [categories.data],
    );
    const visible = useMemo(
        () => visibleProducts(products.data ?? [], categoryNames, query, sort),
        [products.data, categoryNames, query, sort],
    );
    const preferredId = selectedId ?? products.data?.[0]?.id;
    const selected = visible.find(({ id }) => id === preferredId) ?? visible[0];
    const loadError = products.error || categories.error;
    const retrying = Boolean((products.error && products.pending) || (categories.error && categories.pending));
    const catalogReady = !loadError && products.data !== undefined && categories.data !== undefined;
    const close = () => setAction(undefined);

    function changeSort(column: ProductColumn) {
        setSort((current) => ({
            column,
            direction: current?.column === column && current.direction === 'descending'
                ? 'ascending'
                : 'descending',
        }));
    }

    function refreshProduct(id: number) {
        onSelect(id);
        products.reload();
    }

    function saved(id: number) {
        refreshProduct(id);
        close();
    }

    function retry() {
        if (products.error) products.reload();
        if (categories.error) categories.reload();
    }

    return (
        <main className="catalog">
            <StoreToolbar page="products" query={query} onSearch={setQuery} searchDisabled={!catalogReady}>
                <div className="product-actions">
                    <div className="product-action-row">
                        {catalogReady
                            ? <a className="store-button" href={productsApi.exportUrl}>Export CSV</a>
                            : <button className="store-button" type="button" disabled>Export CSV</button>}
                        <button className="store-button" type="button" disabled={!catalogReady} onClick={() => setAction({ kind: 'import' })}>Import CSV</button>
                    </div>
                    <div className="product-action-row">
                        <button className="store-button" type="button" disabled={!catalogReady} onClick={() => setAction({ kind: 'add' })}>Add product</button>
                        <button className="store-button" type="button" disabled={!catalogReady || !selected} onClick={() => selected && setAction({ kind: 'edit', product: selected })}>Edit product</button>
                        <button className="store-button" type="button" disabled={!catalogReady || !selected} onClick={() => selected && setAction({ kind: 'delete', product: selected })}>Delete product</button>
                    </div>
                </div>
            </StoreToolbar>

            {loadError && <StoreLoadError title="Products are temporarily unavailable" retrying={retrying} onRetry={retry} />}
            {!catalogReady && !loadError && <StoreLoading resource="products" />}
            {catalogReady && (
                <ProductCatalog
                    products={visible}
                    categoryNames={categoryNames}
                    selectedProduct={selected}
                    query={query}
                    sort={sort}
                    onSort={changeSort}
                    onSelect={onSelect}
                    onAddPhoto={(product) => setAction({ kind: 'photo', product })}
                />
            )}

            {action?.kind === 'add' && <ProductForm categories={categories.data ?? []} onClose={close} onSaved={saved} onPartialSave={refreshProduct} />}
            {action?.kind === 'edit' && <ProductForm id={action.product.id} categories={categories.data ?? []} onClose={close} onSaved={saved} onPartialSave={refreshProduct} />}
            {action?.kind === 'photo' && <ProductPhotoDialog product={action.product} onClose={close} onSaved={saved} />}
            {action?.kind === 'delete' && (
                <DeleteDialog kind="product" name={action.product.name} onClose={close} onDelete={async () => {
                    await productsApi.remove(action.product.id);
                    products.reload();
                    close();
                }} />
            )}
            {action?.kind === 'import' && <CsvImportForm onClose={close} onImported={products.reload} />}
        </main>
    );
}
