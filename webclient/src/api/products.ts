import { apiUrl, listAll, request, sendJson } from './http';

export type ProductInput = {
    name: string;
    price: number;
    stockQuantity: number;
    isAvailable: boolean;
    categoryId: number;
};

export type Product = ProductInput & { id: number; imageUrl?: string | null };

export type ImportResult = {
    importedCount: number;
    failedCount: number;
    errors: { rowNumber: number; message: string }[];
};

export const productsApi = {
    list: (signal: AbortSignal) => listAll<Product>('products', signal),
    get: (id: number, signal: AbortSignal) => request<Product>(`products/${id}`, { signal }),
    create: (product: ProductInput) => sendJson<Product>('products', 'POST', product),
    update: (id: number, product: ProductInput) => sendJson<void>(`products/${id}`, 'PUT', product),
    remove: (id: number) => request<void>(`products/${id}`, { method: 'DELETE' }),
    exportUrl: apiUrl('products/export'),
    uploadImage(id: number, file: File) {
        const body = new FormData();
        body.append('file', file);
        return request<{ imageUrl: string }>(`products/${id}/image`, { method: 'POST', body });
    },
    importCsv(file: File) {
        const body = new FormData();
        body.append('file', file);
        return request<ImportResult>('products/import', { method: 'POST', body });
    },
};
