import { useState, useSyncExternalStore } from 'react';
import { CategoriesPage } from './features/categories/CategoriesPage';
import { NotFoundPage } from './features/not-found/NotFoundPage';
import { ProductsPage } from './features/products/ProductsPage';
import './App.css';
import './StoreControls.css';

function subscribe(onChange: () => void) {
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
}

function currentPage() {
    const { pathname, hash } = window.location;
    const base = import.meta.env.BASE_URL;
    if (pathname !== base && pathname !== `${base}index.html`) return 'not-found';

    const route = hash.split('?')[0].replace(/\/$/, '');
    switch (route) {
        case '':
        case '#':
        case '#/products':
            return 'products';
        case '#/categories':
            return 'categories';
        default:
            return 'not-found';
    }
}

export default function App() {
    const page = useSyncExternalStore(subscribe, currentPage);
    const [selectedProductId, setSelectedProductId] = useState<number>();

    if (page === 'not-found') return <NotFoundPage />;

    return page === 'categories'
        ? <CategoriesPage />
        : <ProductsPage selectedId={selectedProductId} onSelect={setSelectedProductId} />;
}
