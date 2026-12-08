import { useEffect, useId, useRef, useState } from 'react';
import { cx, GLASS, GLASS_STRONG, T1, T2, PRESS, RING, CIRCLE } from './tokens.js';
import { useModalMotion } from './useModalMotion.js';
import { useDialogFocus } from './useDialogFocus.js';

export const XIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);
const Chevron = ({ dir = 'left', size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
  </svg>
);

function useEscape(open, onClose) {
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
}

/**
 * Capa de modal: el fondo queda VISIBLE y sin oscurecer (--modal-scrim es transparente) y se puede seguir
 * desplazando con rueda, trackpad o el dedo fuera de la tarjeta: por eso la capa no recibe eventos
 * (pointer-events-none) y solo la tarjeta los recibe. Tocar fuera cierra (useDialogFocus), sin perder borradores.
 */
const CAPA = 'pointer-events-none fixed inset-0 z-[1000] bg-[var(--modal-scrim)]';
const TARJETA = 'pointer-events-auto relative outline-none';

/**
 * Diálogo centrado. p-4 16 + botón 44 r22 = 38. `actions` = botones (44, block).
 * Se abre desde un núcleo inferior de 48×48 que crece (560 ms) y se cierra contrayéndose hacia él.
 */
export function Dialog({ open, onClose, title, tone = 'info', children, actions, className }) {
  const id = useId();
  const caja = useRef(null);
  const cerrar = useModalMotion(caja, open, onClose);
  const interacciones = useDialogFocus(caja, { open, onClose: onClose ? cerrar : undefined });
  if (!open) return null;
  const toneText = { info: 'text-[var(--signal-info)]', success: 'text-[var(--signal-success)]', warning: 'text-[var(--signal-warning)]', danger: 'text-[var(--signal-danger)]', neutral: T1 }[tone];
  return (
    <div className={cx(CAPA, 'flex items-center justify-center px-6')}>
      <div
        ref={caja}
        {...interacciones}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-t`}
        tabIndex={-1}
        className={cx(TARJETA, 'w-full max-w-[340px] max-h-[calc(100dvh-3rem)] overflow-y-auto overscroll-contain rounded-[38px] p-4', GLASS, T1, className)}
      >
        <div className="px-3 pt-3">
          <h2 id={`${id}-t`} className={cx('t-subheading mb-2', toneText)}>{title}</h2>
          <div className={cx('t-body', T2)}>{children}</div>
        </div>
        {actions && <div className="mt-5 flex flex-col gap-2">{actions}</div>}
      </div>
    </div>
  );
}

/**
 * Sheet: isla flotante abajo en móvil y centrada desde sm, a 12px del borde (24 desde md) respetando zonas seguras.
 * p-4 16 + Cerrar 44 r22 = 38. Cabecera con el título centrado respecto de TODA la hoja (columnas laterales
 * iguales) y Cerrar de 44 (dentro de un contenedor: 44, nunca 48). Usa este componente para formularios largos (crear publicación, editar perfil).
 */
export function Sheet({ open, onClose, title, children, footer, className }) {
  const id = useId();
  const caja = useRef(null);
  const cerrar = useModalMotion(caja, open, onClose);
  const interacciones = useDialogFocus(caja, { open, onClose: cerrar });
  if (!open) return null;
  return (
    <div
      className={cx(
        CAPA,
        'flex items-end sm:items-center justify-center [--sheet-gap:12px] md:[--sheet-gap:24px]',
        'pt-[max(var(--sheet-gap),env(safe-area-inset-top))] pb-[max(var(--sheet-gap),env(safe-area-inset-bottom))]',
        'pl-[max(var(--sheet-gap),env(safe-area-inset-left))] pr-[max(var(--sheet-gap),env(safe-area-inset-right))]',
      )}
    >
      <div
        ref={caja}
        {...interacciones}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-t`}
        tabIndex={-1}
        className={cx(TARJETA, 'flex flex-col w-full sm:max-w-[480px] max-h-[min(92dvh,100%)] rounded-[38px] p-4', GLASS_STRONG, T1, className)}
      >
        <header className="grid grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-2 mb-4">
          <span aria-hidden="true" />
          <h2 id={`${id}-t`} className="t-subheading truncate text-center">{title}</h2>
          <button type="button" onClick={() => cerrar()} aria-label="Cerrar" className={cx(CIRCLE.standard, 'rounded-full grid place-items-center bg-[var(--ui-surface-btn)] hover:bg-[var(--ui-surface-btn-hover)] border border-[var(--border-field)]', PRESS, RING)}>
            <XIcon />
          </button>
        </header>
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">{children}</div>
        {footer && <footer className="mt-4 flex gap-2">{footer}</footer>}
      </div>
    </div>
  );
}

/**
 * Visor de medios a pantalla completa (historias, fotos). Fondo NEGRO fijo, no cristal: la foto manda.
 * items: [{ src, alt, caption, author:{ name, avatar } }]. Con `duration` (ms) avanza solo y muestra barras de progreso.
 */
export function MediaViewer({ items, index = 0, open, onClose, duration, onIndexChange }) {
  const [i, setI] = useState(index);
  useEffect(() => setI(index), [index, open]);
  useEscape(open, onClose);
  const go = (n) => {
    if (n < 0) return;
    if (n >= items.length) return onClose?.();
    setI(n);
    onIndexChange?.(n);
  };
  useEffect(() => {
    if (!open || !duration) return;
    const t = setTimeout(() => go(i + 1), duration);
    return () => clearTimeout(t);
  });
  if (!open || !items?.length) return null;
  const it = items[i];
  // Volver/cerrar del visor: flotan sobre la foto, fuera de cualquier contenedor → 48.
  const hud = cx(CIRCLE.nav, 'rounded-full grid place-items-center bg-[var(--hud-btn-bg)] hover:bg-[var(--hud-btn-bg-hover)] border border-[var(--hud-border)] text-[var(--hud-text)] backdrop-blur-xl');
  return (
    <div role="dialog" aria-modal="true" aria-label={it.alt || 'Visor'} className="fixed inset-0 z-[1100] bg-[var(--space-bg)] flex items-center justify-center animate-in fade-in duration-200">
      <img src={it.src} alt={it.alt || ''} className="max-h-full max-w-full object-contain" />
      {/* zonas táctiles: mitad izquierda atrás, mitad derecha adelante */}
      <button type="button" aria-label="Anterior" className="absolute inset-y-0 left-0 w-1/3" onClick={() => go(i - 1)} />
      <button type="button" aria-label="Siguiente" className="absolute inset-y-0 right-0 w-1/3" onClick={() => go(i + 1)} />
      <div className="absolute top-0 inset-x-0 p-4 pt-[max(16px,env(safe-area-inset-top))] bg-gradient-to-b from-[var(--image-control-bg)] to-transparent">
        {items.length > 1 && (
          <div className="flex gap-1 mb-3">
            {items.map((_, n) => (
              <span key={n} className="h-0.5 flex-1 rounded-full bg-[var(--hud-border)] overflow-hidden">
                <span
                  key={`${i}-${n}`}
                  className="block h-full bg-[var(--hud-text)]"
                  style={n < i ? { width: '100%' } : n === i && duration ? { animation: `barra-historia ${duration}ms linear forwards` } : { width: n === i ? '100%' : 0 }}
                />
              </span>
            ))}
          </div>
        )}
        <div className="flex items-center gap-3">
          {it.author && <img src={it.author.avatar} alt="" className="size-8 rounded-full object-cover" />}
          {it.author && <span className="flex-1 truncate text-sm font-semibold text-[var(--hud-text)]">{it.author.name}</span>}
          {!it.author && <span className="flex-1" />}
          <button type="button" onClick={onClose} aria-label="Cerrar" className={cx(hud, PRESS, RING)}><XIcon /></button>
        </div>
      </div>
      {i > 0 && <button type="button" onClick={() => go(i - 1)} aria-label="Anterior" className={cx(hud, PRESS, RING, 'absolute left-4 hidden md:grid')}><Chevron /></button>}
      {i < items.length - 1 && <button type="button" onClick={() => go(i + 1)} aria-label="Siguiente" className={cx(hud, PRESS, RING, 'absolute right-4 hidden md:grid')}><Chevron dir="right" /></button>}
      {it.caption && (
        <p className="absolute bottom-0 inset-x-0 p-6 pb-[max(24px,env(safe-area-inset-bottom))] t-body text-[var(--hud-text)] bg-gradient-to-t from-[var(--image-control-bg)] to-transparent">{it.caption}</p>
      )}
    </div>
  );
}

/** Toast pastilla h-12. tone: success | danger | info. Colócalo arriba al centro. */
export function Toast({ message, tone = 'success', icon }) {
  if (!message) return null;
  const chip = { success: 'bg-[var(--signal-success-bg)] text-[var(--signal-success)]', danger: 'bg-[var(--signal-danger-bg)] text-[var(--signal-danger)]', info: 'bg-[var(--signal-info-bg)] text-[var(--signal-info)]' }[tone];
  return (
    <div role="status" className={cx('fixed top-[max(16px,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-[1200] flex items-center gap-3 h-12 pl-2 pr-5 rounded-full animate-in fade-in zoom-in-95 duration-200', GLASS_STRONG)}>
      <span className={cx('size-8 rounded-full grid place-items-center', chip)}>{icon}</span>
      <span className={cx('text-xs font-semibold', T1)}>{message}</span>
    </div>
  );
}
