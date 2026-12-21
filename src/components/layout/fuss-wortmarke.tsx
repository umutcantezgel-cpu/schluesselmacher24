import { DrawOn } from '@/components/visual/motion/draw-on';
import { InView } from '@/components/visual/motion/in-view';

import { WORTMARKE_VIEWBOX, WORTMARKE_ZEICHEN } from './fuss-wortmarke-pfad';

/**
 * Fuß-Wortmarke: SCHLÜSSELMACHER24 als feine Kontur über die ganze Inhaltsbreite, ganz unten im Fuß.
 * Dekorativ (aria-hidden): Der Name steht im Fuß und in der Seitenkopfzeile als Text, hier nur die Linie.
 *
 * Signatur: Beim Erreichen des Fußes zeichnet sich jede Buchstabenkontur einmal nach (B-38, 900 ms, `sm24-draw`,
 * nacheinander mit kleinem Abstand). Ruhig oder ohne JavaScript steht die Kontur sofort vollständig da,
 * weil die Animation nur bei `html[data-bewegung="an"]` läuft.
 *
 * Die Strichstärke liegt in Schriftkoordinaten und folgt der Breite: Das Wort wird mit dem Bildschirm
 * größer oder kleiner, der Strich soll dagegen auf jedem Bildschirm etwa 1 bis 1,9 px bleiben (am Telefon feiner, damit die Stämme der fetten Schrift nicht zulaufen).
 * Darum stehen die Stufen unten in Klassen (Strich in Einheiten, Breite des Wortes je Stufe).
 */
export function FussWortmarke() {
  return (
    <InView as="div" kennung="B-38" threshold={0.5} className="mt-10 w-full overflow-hidden md:mt-12">
      <svg
        viewBox={WORTMARKE_VIEWBOX}
        aria-hidden="true"
        focusable="false"
        className="block h-auto w-full fill-none stroke-accent [stroke-linejoin:round] [stroke-width:34px] min-[480px]:[stroke-width:28px] md:[stroke-width:18px] lg:[stroke-width:13px]"
      >
        <DrawOn duration={0.9} stagger={0.025}>
          {WORTMARKE_ZEICHEN.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </DrawOn>
      </svg>
    </InView>
  );
}
