import { useRef, useState } from 'react';
import { errorMessage } from '../api/http';

export function useAction() {
    const inFlight = useRef(false);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');

    async function run(action: () => Promise<void>) {
        if (inFlight.current) return;
        inFlight.current = true;
        setPending(true);
        setError('');
        try {
            await action();
        } catch (failure) {
            setError(errorMessage(failure));
        } finally {
            inFlight.current = false;
            setPending(false);
        }
    }

    return { pending, error, run };
}
