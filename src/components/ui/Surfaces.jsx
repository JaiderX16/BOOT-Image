import { cx, GLASS, GLASS_STRONG, WELL, T1, T3, RING } from './tokens.js';

/** Shell de cristal (panel principal, tarjeta grande). p-3 12 + hijo r28 = 40 · escritorio ×0.9 = 36. */
export function Panel({ as: Tag = 'section', strong = false, className, children, ...props }) {
  return (
    <Tag
      className={cx('rounded-[40px] lg:rounded-[36px] p-3', strong ? GLASS_STRONG : GLASS, T1, className)}
      {...props}
    >
      {children}
    </Tag>
  );
}

/** Tarjeta de cristal que contiene una imagen a sangre (post, media). Radio 28 = fila p-2 8 + avatar r20. */
export function Card({ as: Tag = 'article', className, children, ...props }) {
  return (
    <Tag className={cx('rounded-[28px] overflow-hidden', GLASS, T1, className)} {...props}>
      {children}
    </Tag>
  );
}

/** Well / bento dentro de un panel. p-3 12 + chip r12 = 24. */
export function Well({ as: Tag = 'div', className, children, ...props }) {
  return (
    <Tag className={cx('rounded-[24px] p-3', WELL, className)} {...props}>
      {children}
    </Tag>
  );
}

// Alto de fila por función (es la fila, no sus botones): lista 56 (p-2 + avatar 40), persona con acciones 64, aviso 68.
const ROW = {
  md: 'rounded-[28px]', // p-2 8 + avatar 40 r20 = 28
  member: 'min-h-[64px] rounded-[28px]', // p-2 8 + avatar 40 r20 = 28; alto fijo aunque haya divisores
  notification: 'min-h-[68px] rounded-[20px]', // excepción consciente: filas de aviso más densas, radio 20
};

/** Fila de lista. `size`: 'md' | 'member' (64) | 'notification' (68). Pasa `current` para marcar la seleccionada. */
export function Row({ as: Tag = 'button', size = 'md', current, leading, title, subtitle, trailing, className, ...props }) {
  return (
    <Tag
      aria-current={current ? 'true' : undefined}
      className={cx(
        'w-full flex items-center gap-3 p-2 text-left transition-colors duration-150',
        ROW[size],
        current ? 'bg-[var(--ui-pressed)]' : 'hover:bg-[var(--ui-hover)]',
        Tag === 'button' && RING,
        className,
      )}
      {...(Tag === 'button' ? { type: 'button' } : {})}
      {...props}
    >
      {leading}
      <span className="min-w-0 flex-1">
        <span className={cx('block truncate text-sm font-semibold', T1)}>{title}</span>
        {subtitle && <span className={cx('block truncate text-xs', T3)}>{subtitle}</span>}
      </span>
      {trailing}
    </Tag>
  );
}

/** Etiqueta de sección. */
export function SectionLabel({ className, children }) {
  return <h2 className={cx('t-label px-2', T3, className)}>{children}</h2>;
}

/** Estado vacío dentro de un well. */
export function Empty({ icon, title, hint }) {
  return (
    <Well className="flex flex-col items-center gap-2 py-8 text-center">
      {icon && <span className={T3}>{icon}</span>}
      <p className={cx('text-sm font-semibold', T1)}>{title}</p>
      {hint && <p className={cx('text-xs', T3)}>{hint}</p>}
    </Well>
  );
}
