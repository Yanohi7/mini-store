import { listAll, request, sendJson } from './http';

export type CategoryInput = { name: string; description: string | null };
export type Category = CategoryInput & { id: number };

export const categoriesApi = {
    list: (signal: AbortSignal) => listAll<Category>('categories', signal),
    get: (id: number, signal: AbortSignal) => request<Category>(`categories/${id}`, { signal }),
    create: (category: CategoryInput) => sendJson<Category>('categories', 'POST', category),
    update: (id: number, category: CategoryInput) => sendJson<void>(`categories/${id}`, 'PUT', category),
    remove: (id: number) => request<void>(`categories/${id}`, { method: 'DELETE' }),
};
