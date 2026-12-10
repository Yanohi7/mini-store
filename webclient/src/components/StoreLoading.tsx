import { useEffect, useState } from 'react';

export function StoreLoading({ resource }: { resource: 'products' | 'categories' }) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const timer = window.setTimeout(() => setVisible(true), 600);
        return () => window.clearTimeout(timer);
    }, []);

    return visible ? <p className="store-feedback" role="status">Loading {resource}…</p> : null;
}
