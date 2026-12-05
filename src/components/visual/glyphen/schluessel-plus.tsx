import { IconBase, type IconProps } from '../icons/icon-base';

/** Schlüssel mit Plus: Schlüssel in Seitenansicht, oben rechts ein Pluszeichen. Einsatz: Schlüssel nachmachen, hinzufügen. */
export function GlyphSchluesselPlus({ size = 20, ...props }: IconProps) {
  return (
    <IconBase size={size} {...props}>
      <circle cx="14" cy="30" r="7" />
      <path d="M21 30H35" />
      <path d="M35 30V35" />
      <path d="M29 30V34" />
      <path d="M32 6V18" />
      <path d="M26 12H38" />
    </IconBase>
  );
}
