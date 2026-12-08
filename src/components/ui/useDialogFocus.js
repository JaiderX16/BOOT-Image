import { useEffect, useRef } from 'react';

const dialogs = [];
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function useDialogFocus(ref, { open = true, onClose } = {}) {
    const onCloseRef = useRef(onClose);
    const interactionInside = useRef(false);
    onCloseRef.current = onClose;

    useEffect(() => {
        const element = ref.current;
        if (!open || !element) return undefined;

        const entry = { element, returnFocus: document.activeElement };
        dialogs.push(entry);
        const focusInitial = requestAnimationFrame(() => {
            if (dialogs.at(-1) !== entry) return;
            const initial = element.querySelector('[autofocus], [data-autofocus]')
                || element.querySelector('input:not([disabled]), select:not([disabled]), textarea:not([disabled])')
                || element.querySelector('button[aria-label="Cerrar"]')
                || element.querySelector(FOCUSABLE);
            (initial || element).focus();
        });

        const handleKeyDown = (event) => {
            if (dialogs.at(-1) !== entry) return;

            if (event.key === 'Escape' && onCloseRef.current) {
                event.preventDefault();
                event.stopPropagation();
                onCloseRef.current();
                return;
            }

            if (event.key !== 'Tab') return;
            const focusable = [...element.querySelectorAll(FOCUSABLE)]
                .filter((node) => node.getClientRects().length > 0);
            if (!focusable.length) {
                event.preventDefault();
                element.focus();
                return;
            }

            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && (document.activeElement === first || !element.contains(document.activeElement))) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && (document.activeElement === last || !element.contains(document.activeElement))) {
                event.preventDefault();
                first.focus();
            }
        };

        const handlePointerDown = () => {
            if (dialogs.at(-1) === entry) interactionInside.current = false;
        };
        const handleOutsideClick = (event) => {
            if (dialogs.at(-1) !== entry || element.contains(event.target) || interactionInside.current) return;
            event.preventDefault();
            event.stopPropagation();
            onCloseRef.current?.();
        };

        document.addEventListener('keydown', handleKeyDown, true);
        document.addEventListener('pointerdown', handlePointerDown, true);
        document.addEventListener('click', handleOutsideClick, true);
        return () => {
            cancelAnimationFrame(focusInitial);
            document.removeEventListener('keydown', handleKeyDown, true);
            document.removeEventListener('pointerdown', handlePointerDown, true);
            document.removeEventListener('click', handleOutsideClick, true);
            const wasTop = dialogs.at(-1) === entry;
            const index = dialogs.indexOf(entry);
            if (index !== -1) dialogs.splice(index, 1);
            if (wasTop && entry.returnFocus instanceof HTMLElement && entry.returnFocus.isConnected) {
                requestAnimationFrame(() => entry.returnFocus.focus({ preventScroll: true }));
            }
        };
    }, [open, ref]);

    // React capture also includes menus rendered through a child portal.
    const markInteractionInside = () => { interactionInside.current = true; };
    return {
        onPointerDownCapture: markInteractionInside,
        onKeyDownCapture: markInteractionInside,
    };
}
