import { useEffect } from 'react';
import './NotFoundPage.css';

export function NotFoundPage() {
    const base = import.meta.env.BASE_URL;
    const entry = base === '/' ? base : `${base}index.html`;

    useEffect(() => {
        const previousTitle = document.title;
        document.title = '404 — Page not found | MiniStore';
        return () => { document.title = previousTitle; };
    }, []);

    return (
        <main className="not-found" aria-labelledby="missing-page-title">
            <div className="not-found-content">
                <h1 id="missing-page-title">
                    <span className="not-found-code">404</span>
                    <span className="not-found-title">Page not found</span>
                </h1>
                <p>The page you’re looking for may have moved or the address may be incorrect.</p>
                <a className="store-button primary not-found-return" href={`${entry}#/products`}>
                    Back to products
                </a>
            </div>
        </main>
    );
}
