import { IconBase, type IconProps } from '../icons/icon-base';

/** Zylinder: Profilzylinder frontal, Kreis oben, Steg nach unten, Schlüsselkanal als Linie. Einsatz: Schließung, Schloss, Zylinderwechsel. */
export function GlyphZylinder({ size = 20, ...props }: IconProps) {
  return (
    <IconBase size={size} {...props}>
      <circle cx="24" cy="16" r="9" />
      <path d="M18 23V41H30V23" />
      <path d="M24 12V20" />
    </IconBase>
  );
}
