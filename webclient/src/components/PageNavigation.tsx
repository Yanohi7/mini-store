export type Page = 'products' | 'categories';

export function PageNavigation({ page }: { page: Page }) {
    return (
        <nav className="store-navigation" aria-label="Store">
            <a href="#/products" aria-current={page === 'products' ? 'page' : undefined}>Products</a>
            <a href="#/categories" aria-current={page === 'categories' ? 'page' : undefined}>Categories</a>
        </nav>
    );
}
