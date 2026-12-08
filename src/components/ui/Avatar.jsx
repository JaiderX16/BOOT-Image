import { cx } from './tokens.js';

const SIZE = { sm: 'size-8', md: 'size-10', lg: 'size-12', xl: 'size-20', '2xl': 'size-24' };

/**
 * Avatar circular. `ring`: 'story' (degradado de firma, historia sin ver) | 'seen' (borde neutro) | undefined.
 * Con anillo: p-[2px] 2 + borde de lienzo 2 alrededor de la foto.
 */
export function Avatar({ src, alt = '', size = 'md', ring, className }) {
  const img = (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={cx(SIZE[size], 'rounded-full object-cover bg-[var(--ui-inset)]', ring && 'border-2 border-[var(--ui-field)]')}
    />
  );
  if (!ring) return <span className={cx('inline-flex shrink-0', className)}>{img}</span>;
  return (
    <span
      className={cx(
        'inline-flex shrink-0 rounded-full p-[2px]',
        ring === 'story' ? 'bg-[image:var(--signature-gradient)]' : 'bg-[var(--border-field)]',
        className,
      )}
    >
      {img}
    </span>
  );
}
