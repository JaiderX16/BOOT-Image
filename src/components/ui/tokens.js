// Memoria Spot UI — cadenas de clases compartidas. Todo color es un token de theme.css: nada de dark:.
// Las superficies de cristal usan el LITERAL bg-[var(--glass-bg…)] para activar la regla de capas de memoria-ui.css.

export const cx = (...a) => a.filter(Boolean).join(' ');

export const GLASS =
  'bg-[var(--glass-bg)] backdrop-blur-[var(--glass-blur)] border border-[var(--glass-border)] shadow-[var(--glass-shadow)]';
export const GLASS_STRONG =
  'bg-[var(--glass-bg-strong)] backdrop-blur-[var(--glass-blur)] border border-[var(--glass-border)] shadow-[var(--modal-shadow)]';
export const WELL = 'bg-[var(--ui-inset)] border border-[var(--border-subtle)]';
export const SURFACE_BTN =
  'bg-[var(--ui-surface-btn)] hover:bg-[var(--ui-surface-btn-hover)] border border-[var(--border-field)] hover:border-[var(--border-field-hover)] shadow-sm';
export const RING =
  'outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent focus-visible:ring-[var(--focus-ring)]';
export const PRESS = 'transition-all duration-200 active:scale-95';
export const PRESS_WIDE = 'transition-all duration-200 active:scale-[0.98]';

export const T1 = 'text-[var(--text-primary)]';
export const T2 = 'text-[var(--text-secondary)]';
export const T3 = 'text-[var(--text-tertiary)]';

// Tamaño de icono lucide según el contenedor (px). No uses size-6 / 24.
export const ICON = { button: 20, pill: 16, dense: 14, dock: 18 };

// Altura por FUNCIÓN, en px exactos (desde 1024px el rem vale 90 %: h-11 ya no son 44px).
// 44 es el punto de partida, no una obligación: elige por lo que hace el control, no por la pantalla.
export const H = {
  overlay: 'h-[28px]', // acción pequeña sobre una foto (guardar, compartir, X de una ficha)
  compact: 'h-[32px]', // chips, filtros, hashtags, opciones de un segmentado, métricas en cápsula
  chat: 'h-[40px]', // compositores y búsquedas compactas de chat
  standard: 'h-[44px]', // acciones y campos DENTRO de un contenedor (panel, modal, sidebar, fila)
  nav: 'h-[48px]', // botón FUERA de un contenedor (suelto sobre el fondo, HUD, volver/cerrar del visor)
};
// Círculos: ancho = alto y sin encogerse dentro de flex.
export const CIRCLE = {
  overlay: 'size-[28px] shrink-0',
  compact: 'size-[32px] shrink-0',
  chat: 'size-[40px] shrink-0',
  standard: 'size-[44px] shrink-0',
  nav: 'size-[48px] shrink-0',
};

// Tinte de señal: fondo -bg, borde -border, texto del color. Clases completas para que Tailwind las detecte.
export const TINT = {
  info: 'border border-[var(--signal-info-border)] bg-[var(--signal-info-bg)] text-[var(--signal-info)]',
  success: 'border border-[var(--signal-success-border)] bg-[var(--signal-success-bg)] text-[var(--signal-success)]',
  warning: 'border border-[var(--signal-warning-border)] bg-[var(--signal-warning-bg)] text-[var(--signal-warning)]',
  danger: 'border border-[var(--signal-danger-border)] bg-[var(--signal-danger-bg)] text-[var(--signal-danger)]',
};
