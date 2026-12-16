import Link from 'next/link';
import type { ReactNode } from 'react';

import { Bildrahmen } from '@/components/ui/bildrahmen';
import { cn } from '@/lib/cn';
import { mitWortfugen } from '@/lib/wortfugen';
import { motionStyle } from '@/components/visual/motion/motion-style';
import type { KachelFormat } from '@/lib/start/aufgaben';

/*
 * Kategorie-Kachel (Dokument 07, Abschnitt 8; Dokument 22 für Fahrzeugarten mit 4:3; F3 Paket B2).
 * Freisteller auf hellgrauer Fläche, kein Rand, kein Schatten. Die ganze Kachel ist der Link.
 * Keine erfundenen Artikelzahlen: `hinweis` (z. B. „Auf Anfrage“ oder eine Zahl aus den Daten) und `zusatz`
 * (A-110: Preis mit Pflichtzusatz, Links) stehen unter dem Titel. `zusatz` liegt über dem Kartenlink.
 * Mindestbreite 165 px, aber nie breiter als die Spalte: Zwei Kacheln à 165 px passen bei 320 px Fensterbreite
 * nicht in das zweispaltige Raster, und die Seite liefe seitlich über (WCAG 1.4.10 Reflow, A-137).
 */

export interface KategorieKachelProps {
  titel: string;
  href: string;
  /** Bild-ID im Bildregister (K01 bis K21, F01 bis F06). Fehlt sie, zeigt der Rahmen den Platzhalter. */
  bildId?: string;
  format?: KachelFormat;
  hinweis?: string;
  /** Zusatz unter dem Titel (A-110, Shop „Direkt bestellen“): Preis mit Pflichtzusatz, Links. Liegt über dem Kartenlink. */
  zusatz?: ReactNode;
  /** Produkt-Symbolbild im Kaufweg: unter dem Bild steht „Symbolbild“. */
  kaufweg?: boolean;
  /** Überschriftenebene des Titels; Kacheln stehen meist unter einer H2 der Sektion. */
  ueberschrift?: 'h2' | 'h3';
  className?: string;
  /** Position im Raster für die Bento-Welle (Motion-Paket M2): Verzögerung min(index, 11) × 35 ms. */
  index?: number;
}

export function KategorieKachel({
  titel,
  href,
  bildId,
  format = '1/1',
  hinweis,
  zusatz,
  kaufweg,
  ueberschrift = 'h3',
  className,
  index = 0,
}: KategorieKachelProps) {
  const Titel = ueberschrift;
  return (
    <div
      className={cn(
        'group relative flex h-full min-h-[200px] min-w-[min(165px,100%)] flex-col rounded-bild bg-surface-muted px-4 py-[18px] transition-[color,background-color,transform] duration-quick ease-standard zeiger:hover:bg-secondary bewegt:active:scale-[0.985] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
        className,
      )}
      data-ein="wait"
      style={motionStyle(Math.min(Math.max(index, 0), 11) * 0.035)}
    >
      <Bildrahmen
        bildId={bildId}
        ratio={format}
        sizes="(min-width: 1024px) 149px, 141px"
        einpassen="contain"
        radius="keiner"
        kaufweg={kaufweg}
        className="w-full transition-transform duration-[280ms] ease-enter bewegt:zeiger:group-hover:-translate-y-[5px] bewegt:zeiger:group-hover:scale-[1.06]"
      />
      {/* Kacheln sind auch am Desktop schmal (sechs Spalten): lange Komposita wie „Mehrfachverriegelungen“ trennen immer.
          Bekannte Komposita tragen einen weichen Trennstrich an der Wortfuge („Mehrfach-verriegelungen“ statt
          „Mehrfachverrie-gelungen“, A-177); alle anderen trennt der Browser mit mindestens 7 Zeichen nach der Trennung. */}
      <Titel className="mt-3 text-body leading-6 font-bold text-foreground hyphens-auto [hyphenate-limit-chars:12_5_7]">
        <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-hidden zeiger:group-hover:underline">
          {mitWortfugen(titel)}
        </Link>
      </Titel>
      {hinweis ? <p className="mt-1 text-caption leading-5 text-foreground-muted">{hinweis}</p> : null}
      {zusatz ? <div className="relative z-10 mt-3">{zusatz}</div> : null}
    </div>
  );
}
