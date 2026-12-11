import { IconBase, type IconProps } from '../icons/icon-base';

/** Karte: Kartenblatt in drei gefalteten Feldern mit zwei Falzlinien. Einsatz: Anfahrt, Einsatzgebiet, Lageplan. */
export function GlyphKarte({ size = 20, ...props }: IconProps) {
  return (
    <IconBase size={size} {...props}>
      <path d="M6 12L16 8L26 12L36 8V36L26 40L16 36L6 40Z" />
      <path d="M16 8V36" />
      <path d="M26 12V40" />
    </IconBase>
  );
}
