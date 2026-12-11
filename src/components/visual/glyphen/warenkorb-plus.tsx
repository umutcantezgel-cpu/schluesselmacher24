import { IconBase, type IconProps } from '../icons/icon-base';

/** Warenkorb mit Plus: Einkaufstasche mit Henkel, oben rechts ein Pluszeichen. Einsatz: Artikel hinzufügen, in den Warenkorb legen. */
export function GlyphWarenkorbPlus({ size = 20, ...props }: IconProps) {
  return (
    <IconBase size={size} {...props}>
      <path d="M9 21H39L36 41H12Z" />
      <path d="M17 21V17A7 7 0 0 1 31 17V21" />
      <path d="M40 7V13" />
      <path d="M37 10H43" />
    </IconBase>
  );
}
