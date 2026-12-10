import { useEffect, useState } from 'react';
import { errorMessage } from '../api/http';

export function useResource<T>(load: (signal: AbortSignal) => Promise<T>) {
    const [revision, setRevision] = useState(0);
    const [result, setResult] = useState<{ data?: T; error: string; revision: number }>({
        error: '',
        revision: -1,
    });

    useEffect(() => {
        const controller = new AbortController();
        load(controller.signal)
            .then((data) => {
                if (controller.signal.aborted) return;
                setResult({ data, error: '', revision });
            })
            .catch((failure: unknown) => {
                if (controller.signal.aborted) return;
                setResult((current) => ({ ...current, error: errorMessage(failure), revision }));
            });
        return () => controller.abort();
    }, [load, revision]);

    return {
        data: result.data,
        error: result.error,
        pending: result.revision !== revision,
        reload: () => setRevision((value) => value + 1),
    };
}
