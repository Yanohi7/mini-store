export function StoreLoadError({ title, retrying, onRetry }: {
    title: string;
    retrying: boolean;
    onRetry: () => void;
}) {
    return (
        <div className="store-feedback store-load-error">
            <div role="alert">
                <h2>{title}</h2>
                <p>Please try again in a moment.</p>
            </div>
            <button className="store-button" type="button" onClick={onRetry} disabled={retrying}>
                {retrying ? 'Retrying…' : 'Try again'}
            </button>
        </div>
    );
}
