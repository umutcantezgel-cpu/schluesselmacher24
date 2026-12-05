import { IconBase, type IconProps } from '../icons/icon-base';

/** Paket: Karton in Schrägansicht mit Klebeband über den Deckel. Einsatz: Sendung, Lieferung, Ware unterwegs. */
export function GlyphPaket({ size = 20, ...props }: IconProps) {
  return (
    <IconBase size={size} {...props}>
      <path d="M10 16L24 10L38 16L24 22Z" />
      <path d="M10 16V34L24 40V22" />
      <path d="M24 22V40L38 34V16" />
      <path d="M17 13L31 19" />
    </IconBase>
  );
}
