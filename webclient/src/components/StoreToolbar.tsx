import type { ReactNode } from 'react';
import { PageNavigation } from './PageNavigation';
import type { Page } from './PageNavigation';

export function StoreToolbar({ page, children, query, onSearch, searchDisabled }: {
    page: Page;
    children: ReactNode;
    query: string;
    onSearch: (query: string) => void;
    searchDisabled: boolean;
}) {
    const searchLabel = `Search ${page}`;

    return (
        <header className="catalog-actions">
            <PageNavigation page={page} />
            <div className="store-actions">{children}</div>
            <input
                className="store-search"
                type="search"
                aria-label={searchLabel}
                placeholder={searchLabel}
                value={query}
                onChange={(event) => onSearch(event.target.value)}
                disabled={searchDisabled}
            />
        </header>
    );
}
