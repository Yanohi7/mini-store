import { useRef, useState } from 'react';
import { categoriesApi } from '../../api/categories';
import type { Category } from '../../api/categories';
import { DeleteDialog } from '../../components/DeleteDialog';
import { StoreLoadError } from '../../components/StoreLoadError';
import { StoreLoading } from '../../components/StoreLoading';
import { StoreToolbar } from '../../components/StoreToolbar';
import { useResource } from '../../hooks/useResource';
import { CategoryForm } from './CategoryForm';

type CategoryAction =
    | { kind: 'add' }
    | { kind: 'edit' | 'delete'; category: Category };

export function CategoriesPage() {
    const categories = useResource(categoriesApi.list);
    const [selectedId, setSelectedId] = useState<number>();
    const [action, setAction] = useState<CategoryAction>();
    const [query, setQuery] = useState('');
    const list = useRef<HTMLDivElement>(null);
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const visible = categories.data?.filter(({ name, description }) => {
        const fields = `${name} ${description ?? ''}`.toLowerCase();
        return terms.every((term) => fields.includes(term));
    }) ?? [];
    const preferredId = selectedId ?? categories.data?.[0]?.id;
    const selected = visible.find(({ id }) => id === preferredId) ?? visible[0];
    const catalogReady = !categories.error && categories.data !== undefined;
    const close = () => setAction(undefined);

    function saved(id: number) {
        setSelectedId(id);
        categories.reload();
        close();
    }

    function search(value: string) {
        setQuery(value);
        if (list.current) list.current.scrollTop = 0;
    }

    return (
        <main className="catalog">
            <StoreToolbar page="categories" query={query} onSearch={search} searchDisabled={!catalogReady}>
                <button className="store-button" type="button" disabled={!catalogReady} onClick={() => setAction({ kind: 'add' })}>Add category</button>
                <button className="store-button" type="button" disabled={!catalogReady || !selected} onClick={() => selected && setAction({ kind: 'edit', category: selected })}>Edit category</button>
                <button className="store-button" type="button" disabled={!catalogReady || !selected} onClick={() => selected && setAction({ kind: 'delete', category: selected })}>Delete category</button>
            </StoreToolbar>

            {categories.error && <StoreLoadError title="Categories are temporarily unavailable" retrying={categories.pending} onRetry={categories.reload} />}
            {!categories.data && !categories.error && <StoreLoading resource="categories" />}
            {catalogReady && (
                <div className="catalog-list category-list" ref={list}>
                    <table className="product-table category-table" aria-label="Categories">
                        <thead><tr><th scope="col">Name</th><th scope="col">Description</th></tr></thead>
                        <tbody>
                            {visible.map(({ id, name, description }) => {
                                const isSelected = id === selected?.id;
                                return (
                                    <tr key={id} data-selected={isSelected} onClick={() => setSelectedId(id)}>
                                        <td><button type="button" aria-pressed={isSelected}>{name}</button></td>
                                        <td>{description || '-'}</td>
                                    </tr>
                                );
                            })}
                            {visible.length === 0 && (
                                <tr className="catalog-empty">
                                    <td colSpan={2}><span role="status">{query.trim() ? 'No matching categories.' : 'No categories yet.'}</span></td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {action?.kind === 'add' && <CategoryForm onClose={close} onSaved={saved} />}
            {action?.kind === 'edit' && <CategoryForm id={action.category.id} onClose={close} onSaved={saved} />}
            {action?.kind === 'delete' && (
                <DeleteDialog kind="category" name={action.category.name} onClose={close} onDelete={async () => {
                    await categoriesApi.remove(action.category.id);
                    categories.reload();
                    close();
                }} />
            )}
        </main>
    );
}
