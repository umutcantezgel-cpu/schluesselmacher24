import { IconBase, type IconProps } from '../icons/icon-base';

/** Werkzeug: Schraubenschlüssel diagonal, Ringkopf oben rechts, Griff nach unten links. Einsatz: Montage, Reparatur, Service. */
export function GlyphWerkzeug({ size = 20, ...props }: IconProps) {
  return (
    <IconBase size={size} {...props}>
      <circle cx="31" cy="17" r="7" />
      <circle cx="31" cy="17" r="2.5" />
      <path d="M29.5 23.5L14.5 38.5A3.54 3.54 0 0 1 9.5 33.5L24.5 18.5" />
    </IconBase>
  );
}
