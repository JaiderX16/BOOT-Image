import { forwardRef } from 'react';
import { cx, SURFACE_BTN, RING, PRESS, PRESS_WIDE, T1, TINT, H, CIRCLE } from './tokens.js';

const VARIANT = {
  // Una sola acción primaria rellena por vista.
  primary:
    'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)] shadow-[var(--btn-primary-shadow)] border border-transparent',
  secondary: `${SURFACE_BTN} ${T1} backdrop-blur-md`,
  ghost: `bg-transparent hover:bg-[var(--ui-hover)] ${T1} border border-transparent`,
  info: `${TINT.info} hover:brightness-110 shadow-sm backdrop-blur-md`,
  success: `${TINT.success} hover:brightness-110 shadow-sm backdrop-blur-md`,
  warning: `${TINT.warning} hover:brightness-110 shadow-sm backdrop-blur-md`,
  danger: `${TINT.danger} hover:brightness-110 shadow-sm backdrop-blur-md`,
};

/**
 * Botón pastilla de la casa. Altura por función, en px exactos:
 *  con texto: 'md' 44 (por defecto) | 'chat' 40 | 'sm' 32 (chips, filtros, acciones compactas) | 'nav' 48
 *  círculo:   'icon' 44 | 'icon-chat' 40 | 'icon-sm' 32 | 'icon-nav' 48 (fuera de un contenedor) | 'icon-overlay' 28 (sobre una foto)
 * Acción principal y secundaria de un mismo pie comparten tamaño: la jerarquía la da la variante, no la altura.
 * Cargar o desactivar no cambia la geometría. Icono: 20px en 44/48, 16px en 32/40, 14px en 28. Solo-icono exige aria-label.
 */
export const Button = forwardRef(function Button(
  { variant = 'secondary', size = 'md', block = false, pressed, className, children, type = 'button', ...props },
  ref,
) {
  const shape = {
    md: cx(H.standard, 'px-5 gap-2 t-button', block && 'w-full', PRESS_WIDE),
    chat: cx(H.chat, 'px-4 gap-2 text-sm font-semibold', block && 'w-full', PRESS_WIDE),
    sm: cx(H.compact, 'px-3 gap-1.5 text-[11px] font-semibold', PRESS),
    nav: cx(H.nav, 'px-5 gap-2 t-button', block && 'w-full', PRESS_WIDE),
    icon: cx(CIRCLE.standard, PRESS),
    'icon-chat': cx(CIRCLE.chat, PRESS),
    'icon-sm': cx(CIRCLE.compact, PRESS),
    'icon-nav': cx(CIRCLE.nav, PRESS),
    'icon-overlay': cx(CIRCLE.overlay, PRESS),
  }[size];
  return (
    <button
      ref={ref}
      type={type}
      aria-pressed={pressed}
      className={cx(
        'inline-flex items-center justify-center rounded-full select-none whitespace-nowrap',
        'disabled:opacity-40 disabled:pointer-events-none',
        shape,
        pressed ? `bg-[var(--ui-pressed)] ${T1} border border-[var(--border-field)]` : VARIANT[variant],
        RING,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
});
