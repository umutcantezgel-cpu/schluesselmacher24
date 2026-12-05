import { IconBase, type IconProps } from '../icons/icon-base';

/** Versand: Lieferwagen von der Seite, Ladekasten vorn, Kabine hinten, zwei Räder. Einsatz: Lieferung, Versand, Zustellung. */
export function GlyphVersand({ size = 20, ...props }: IconProps) {
  return (
    <IconBase size={size} {...props}>
      <path d="M6 14H30V32H6Z" />
      <path d="M30 20H37L42 27V32" />
      <path d="M33 22.5H36.5L39 26.5H33" />
      <circle cx="14" cy="36" r="4" />
      <circle cx="36" cy="36" r="4" />
    </IconBase>
  );
}
