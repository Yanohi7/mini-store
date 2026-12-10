import { useState } from 'react';
import type { FormEvent } from 'react';
import { productsApi } from '../../api/products';
import type { ImportResult } from '../../api/products';
import { Dialog, DialogActions } from '../../components/Dialog';
import { useAction } from '../../hooks/useAction';

export function CsvImportForm({ onClose, onImported }: { onClose: () => void; onImported: () => void }) {
    const [result, setResult] = useState<ImportResult>();
    const { pending, error, run } = useAction();

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const file = new FormData(event.currentTarget).get('file');
        if (!(file instanceof File)) return;

        void run(async () => {
            const imported = await productsApi.importCsv(file);
            setResult(imported);
            if (imported.importedCount > 0) onImported();
        });
    }

    return (
        <Dialog title="Import CSV" busy={pending} onClose={onClose}>
            {result ? (
                <div className="store-form">
                    <p role="status">{result.importedCount} imported · {result.failedCount} rejected</p>
                    {result.errors.length > 0 && (
                        <ul className="import-errors">
                            {result.errors.map(({ rowNumber, message }) => (
                                <li key={rowNumber}><strong>Line {rowNumber}</strong> {message}</li>
                            ))}
                        </ul>
                    )}
                    <DialogActions>
                        <button className="store-button primary" type="button" onClick={onClose}>Done</button>
                    </DialogActions>
                </div>
            ) : (
                <form className="store-form" onSubmit={submit}>
                    <label>CSV file<input name="file" type="file" accept=".csv,text/csv" required disabled={pending} /></label>
                    <p className="muted-text">Required columns: Name, Price, StockQuantity, IsAvailable, Category.</p>
                    {error && <p className="error-text" role="alert">{error}</p>}
                    <DialogActions>
                        <button className="store-button" type="button" disabled={pending} onClick={onClose}>Cancel</button>
                        <button className="store-button primary" disabled={pending}>{pending ? 'Importing…' : 'Import products'}</button>
                    </DialogActions>
                </form>
            )}
        </Dialog>
    );
}
