const serverUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5800').replace(/\/+$/, '');
const temporaryFailure = 'The service is temporarily unavailable. Please try again in a moment.';
const requestFailure = 'We could not complete your request. Please try again.';

export function apiUrl(path: string) {
    return `${serverUrl}/api/${path}`;
}

export function apiAssetUrl(path: string) {
    return new URL(path, new URL(`${serverUrl}/`, window.location.origin)).href;
}

async function readError(response: Response): Promise<string> {
    if (response.status >= 500) return temporaryFailure;
    if (response.status === 404) return 'This item could not be found.';

    const body = await response.text();
    if (!body) return requestFailure;

    if (!response.headers.get('content-type')?.includes('json')) {
        return response.headers.get('content-type')?.includes('text/plain')
            ? body
            : requestFailure;
    }

    try {
        const error = JSON.parse(body);
        if (typeof error === 'string') return error;
        if (Array.isArray(error)) return error.join(' ');
        if (error?.errors) return Object.values(error.errors).flat().join(' ');
        return error?.detail ?? error?.title ?? requestFailure;
    } catch {
        return requestFailure;
    }
}

export async function request<T>(path: string, options?: RequestInit): Promise<T> {
    let message: string;
    try {
        const response = await fetch(apiUrl(path), options);
        if (response.ok) {
            return response.status === 204 ? undefined as T : await response.json();
        }
        message = await readError(response);
    } catch (error) {
        if (options?.signal?.aborted) throw error;
        throw new Error(temporaryFailure, { cause: error });
    }

    throw new Error(message);
}

export function sendJson<T>(path: string, method: 'POST' | 'PUT', payload: object) {
    return request<T>(path, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
}

export async function listAll<T>(path: string, signal: AbortSignal): Promise<T[]> {
    const items: T[] = [];
    const count = 100;
    for (let skip = 0; ; skip += count) {
        const page = await request<T[]>(`${path}?skip=${skip}&count=${count}`, { signal });
        items.push(...page);
        if (page.length < count) return items;
    }
}

export function errorMessage(error: unknown) {
    return error instanceof Error ? error.message : 'Something went wrong.';
}
