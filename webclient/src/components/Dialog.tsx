import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';

type DialogProps = {
    title: string;
    busy?: boolean;
    onClose: () => void;
    children: ReactNode;
};

export function Dialog({ title, busy = false, onClose, children }: DialogProps) {
    const dialog = useRef<HTMLDialogElement>(null);
    const titleId = useId();

    useEffect(() => {
        const element = dialog.current;
        element?.showModal();
        return () => element?.close();
    }, []);

    return (
        <dialog
            className="store-dialog"
            ref={dialog}
            aria-labelledby={titleId}
            onCancel={(event) => {
                event.preventDefault();
                if (!busy) onClose();
            }}
        >
            <h2 id={titleId}>{title}</h2>
            {children}
        </dialog>
    );
}

export function DialogActions({ children }: { children: ReactNode }) {
    return <div className="dialog-actions">{children}</div>;
}
