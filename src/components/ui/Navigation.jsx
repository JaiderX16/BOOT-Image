import { cx, GLASS, GLASS_STRONG, WELL, T1, T3, RING, PRESS, CIRCLE } from './tokens.js';

/**
 * Esqueleto de app (la "distribución" de la casa). Todo flota como isla a 16px del borde.
 *  - md+: Sidebar de cristal fija a la izquierda (top-4 left-4 bottom-4, 300px), contenido a su derecha.
 *  - <md: Dock flotante abajo (isla p-2 + barra pastilla h-14). Sin barra superior: las acciones van en la cabecera de la página.
 * nav: [{ id, label, icon: <Icon size={18}/>, badge?: number }]; active: id; onNavigate(id).
 * El sidebar solo lleva navegación (sin bloque de marca/cabecera). El título y las acciones (tema…) van en la cabecera
 * de la página, dentro del contenido. El contenido NO usa barras fijas arriba (ni de borde a borde ni flotantes).
 */
export function AppShell({ nav, active, onNavigate, sidebarFooter, children }) {
  return (
    <div className="min-h-dvh bg-[var(--ui-field)] text-[var(--text-primary)]">
      <Sidebar nav={nav} active={active} onNavigate={onNavigate} footer={sidebarFooter} />
      <main className="md:pl-[332px] pb-32 md:pb-8 pt-[max(16px,env(safe-area-inset-top))] md:pt-6">
        <div className="mx-auto w-full max-w-[640px] px-4">{children}</div>
      </main>
      <Dock nav={nav} active={active} onNavigate={onNavigate} />
    </div>
  );
}

/** Sidebar de escritorio: solo navegación. p-3 12 + ítem 48 r24 = 36. */
export function Sidebar({ nav, active, onNavigate, footer }) {
  return (
    <aside className={cx('hidden md:flex fixed z-[900] top-4 left-4 bottom-4 w-[300px] flex-col gap-2 rounded-[36px] p-3', GLASS, T1)}> {/* p-3 12 + ítem 48 r24 = 36 */}
      <nav aria-label="Principal" className="flex flex-col gap-1">
        {nav.map((n) => {
          const on = n.id === active;
          return (
            <button
              key={n.id}
              type="button"
              onClick={() => onNavigate(n.id)}
              aria-current={on ? 'page' : undefined}
              className={cx(
                'relative flex items-center gap-3 h-[48px] px-4 rounded-full text-sm transition-colors duration-150',
                on ? 'bg-[var(--ui-pressed)] font-semibold border border-[var(--border-field)]' : 'font-medium hover:bg-[var(--ui-hover)] border border-transparent',
                RING,
              )}
            >
              <span className="shrink-0">{n.icon}</span>
              <span className="flex-1 text-left">{n.label}</span>
              {n.badge > 0 && <Badge>{n.badge}</Badge>}
            </button>
          );
        })}
      </nav>
      {footer && <div className="mt-auto">{footer}</div>}
    </aside>
  );
}

/** Dock móvil (patrón Radar). Isla p-2 8 + barra h-14 r28 = 36. Botones h-12, icono 18, etiqueta 9px. */
export function Dock({ nav, active, onNavigate }) {
  return (
    <div className="md:hidden fixed inset-x-0 bottom-[max(18px,env(safe-area-inset-bottom))] z-[900] px-4 flex justify-center pointer-events-none">
      <div className={cx('w-full max-w-[460px] rounded-[36px] p-2 pointer-events-auto', GLASS)}>
        <nav aria-label="Principal" className="h-14 flex items-center rounded-full p-1 bg-[var(--ui-surface-btn)] border border-[var(--border-field)] shadow-sm">
          {nav.map((n) => {
            const on = n.id === active;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => onNavigate(n.id)}
                aria-current={on ? 'page' : undefined}
                aria-label={n.label}
                className={cx(
                  'relative flex-1 h-12 flex flex-col items-center justify-center gap-0.5 rounded-full',
                  on ? 'bg-[var(--ui-pressed)] border border-[var(--border-field)] shadow-sm' : 'border border-transparent',
                  T1,
                  'transition-all duration-200 active:scale-90',
                  RING,
                )}
              >
                {n.icon}
                <span className={cx('text-[9px] leading-none tracking-wide', on ? 'font-bold' : 'font-semibold')}>{n.label}</span>
                {n.badge > 0 && <Badge className="absolute top-0.5 right-[calc(50%-20px)]">{n.badge}</Badge>}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

/**
 * Pestañas / segmentado: opciones de 32px dentro de una cápsula que cierra la altura exacta de su fila.
 *  - 'md' (por defecto) 44 = 32 + 5 + 5 + borde 1 + 1 → comparte fila con botones de 44 (p. ej. pestañas + "nuevo").
 *  - 'chat' 40 = 32 + 4 + 4, sin borde → cabeceras compactas (Chats / IA).
 * Radio: pastilla r16 + 5 + 1 = 22 = mitad de 44 → rounded-full. options: [{ id, label, icon? }]
 */
export function Segmented({ options, value, onChange, size = 'md', className, label = 'Secciones' }) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cx('flex gap-1 rounded-full', size === 'chat' ? 'h-[40px] p-[4px] bg-[var(--ui-inset)]' : cx('h-[44px] p-[5px]', WELL), className)}
    >
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            role="tab"
            type="button"
            aria-selected={on}
            onClick={() => onChange(o.id)}
            className={cx(
              'flex-1 min-w-0 h-[32px] px-3 inline-flex items-center justify-center gap-1.5 rounded-full text-[11px] font-semibold transition-colors duration-150',
              on ? `bg-[var(--ui-pressed)] ${T1} shadow-sm` : `${T3} hover:bg-[var(--ui-hover)]`,
              RING,
            )}
          >
            {o.icon}
            <span className="truncate">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Contador rojo. */
export function Badge({ children, className }) {
  return (
    <span className={cx('min-w-[18px] h-[18px] px-1 rounded-full grid place-items-center bg-[var(--apple-red)] text-[var(--text-on-primary)] text-caption font-semibold', className)}>
      {children > 9 ? '9+' : children}
    </span>
  );
}

/**
 * Botón de icono redondo con superficie táctil. REGLA: dentro de un contenedor (panel, sidebar, modal, fila) mide 44;
 * suelto sobre el fondo de la app (cabecera de página, HUD) pasa `floating` y mide 48.
 */
export function IconButton({ label, floating = false, children, className, ...props }) {
  return (
    <button type="button" aria-label={label} title={label} className={cx(floating ? CIRCLE.nav : CIRCLE.standard, 'rounded-full grid place-items-center bg-[var(--ui-surface-btn)] hover:bg-[var(--ui-surface-btn-hover)] border border-[var(--border-field)] shadow-sm', T1, PRESS, RING, className)} {...props}>
      {children}
    </button>
  );
}
