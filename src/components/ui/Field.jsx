import { forwardRef } from 'react';
import { cx, T1, H } from './tokens.js';

// Foco neutro: solo cambia el borde (sin halo de color); memoria-ui.css quita el anillo a los campos nativos.
const BOX =
  'bg-[var(--ui-surface-btn)] border border-[var(--border-field)] shadow-sm focus-within:border-[var(--border-field-hover)] transition-colors';
const TEXT = 'w-full bg-transparent outline-none text-body font-medium placeholder:text-[var(--text-placeholder)]';

/**
 * Input pastilla: 44px (`size="md"`, por defecto) o 40px en compositores y búsquedas de chat (`size="chat"`).
 * `icon` a la izquierda (16px). `trailing` para algo pequeño dentro del campo (p. ej. Button size="icon-overlay"
 * para limpiar). Los botones que van AL LADO del campo se ponen fuera, con la misma altura (44 o 40) y centro.
 */
export const Input = forwardRef(function Input({ icon, trailing, size = 'md', className, inputClassName, ...props }, ref) {
  return (
    <label className={cx('flex items-center gap-3 rounded-full pl-5', size === 'chat' ? H.chat : H.standard, trailing ? 'pr-2' : 'pr-5', BOX, T1, className)}>
      {icon && <span className="shrink-0 opacity-80">{icon}</span>}
      <input ref={ref} className={cx(TEXT, inputClassName)} {...props} />
      {trailing}
    </label>
  );
});

/** Textarea: mismo material, radio 24. El texto largo no se fuerza a 44px. */
export const Textarea = forwardRef(function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cx('block w-full min-h-24 resize-none rounded-[24px] px-5 py-3', BOX, TEXT, T1, className)}
      {...props}
    />
  );
});
