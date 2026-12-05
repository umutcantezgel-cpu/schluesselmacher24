import { IconBase, type IconProps } from '../icons/icon-base';

/** Schild: Schutzschild im Umriss, oben gerade, unten spitz zulaufend. Einsatz: Sicherheit, Schutz, Garantie. */
export function GlyphSchild({ size = 20, ...props }: IconProps) {
  return (
    <IconBase size={size} {...props}>
      <path d="M24 6L38 11V23A14 14 0 0 1 24 42A14 14 0 0 1 10 23V11Z" />
    </IconBase>
  );
}
