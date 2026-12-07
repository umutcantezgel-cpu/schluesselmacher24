import { IconBase, type IconProps } from '../icons/icon-base';

/** Sortiment: Regal mit vier Fächern, durch zwei Trennungen in Felder geteilt. Einsatz: Shop, alle Kategorien, Sortiment. */
export function GlyphSortiment({ size = 20, ...props }: IconProps) {
  return (
    <IconBase size={size} {...props}>
      <path d="M7 7H41V41H7Z" />
      <path d="M24 7V41" />
      <path d="M7 24H41" />
    </IconBase>
  );
}
