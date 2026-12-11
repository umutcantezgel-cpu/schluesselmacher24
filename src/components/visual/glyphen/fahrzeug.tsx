import { IconBase, type IconProps } from '../icons/icon-base';

/** Fahrzeug: Pkw von der Seite mit Dachlinie, Fenster und zwei Rädern. Einsatz: Auto, Anfahrt, Fahrzeugbezug. */
export function GlyphFahrzeug({ size = 20, ...props }: IconProps) {
  return (
    <IconBase size={size} {...props}>
      <path d="M6 30V25L13 23L19 16H31L37 23L42 25V30Z" />
      <path d="M20 23L23 18H27V23Z" />
      <circle cx="14" cy="34" r="4" />
      <circle cx="34" cy="34" r="4" />
    </IconBase>
  );
}
