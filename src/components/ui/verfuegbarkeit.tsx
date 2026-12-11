import type { ReactNode } from 'react';

import { GlyphHakenKreis } from '@/components/visual/glyphen/haken-kreis';
import { GlyphUhr } from '@/components/visual/glyphen/uhr';
import { GlyphVerbot } from '@/components/visual/glyphen/verbot';
import { InfoTip } from '@/components/ui/info-tip';
import { VERFUEGBARKEIT_LABEL } from '@/lib/data/shop';
import { cn } from '@/lib/cn';
import type { Verfuegbarkeit as VerfuegbarkeitWert } from '@/lib/types';

/*
 * Verfügbarkeit mit Symbol, Farbe und Text (Dokument 04, Abschnitt 10.5; F3 Paket B1).
 * Immer Glyphe + Text (nie Farbe allein), `role="status"`. Text nur aus den Daten (R4).
 *
 * A-110 (E1-13): Optional eine Erklärung hinter einem Info-Symbol, das sich per Klick öffnet, und die Darstellung
 * „kasten“ für „nicht lieferbar“ mit einer Handlung darunter. Erklärtexte kommen nur aus den Daten; ohne Text
 * erscheint kein Symbol.
 */

const zustaende: Record<VerfuegbarkeitWert, { farbe: string; icon: typeof GlyphHakenKreis }> = {
  lieferbar: { farbe: 'text-success', icon: GlyphHakenKreis },
  'auf-anfrage': { farbe: 'text-info', icon: GlyphUhr },
  'nicht-lieferbar': { farbe: 'text-foreground-muted', icon: GlyphVerbot },
};

export interface VerfuegbarkeitProps {
  wert: VerfuegbarkeitWert;
  /** Gepflegte Lieferzeit des Artikels, nur wenn vorhanden. */
  lieferzeit?: string;
  className?: string;
  /** Erklärung zum Stand; öffnet sich per Klick hinter dem Info-Symbol. Ohne Text kein Symbol (A-110). */
  erklaerung?: string;
  /** `kasten` hebt „nicht lieferbar“ als Kasten hervor; in allen anderen Fällen bleibt es bei der Zeile (A-110). */
  darstellung?: 'zeile' | 'kasten';
  /** Handlung im Kasten, z. B. ein Knopf zur Anfrage (A-110). */
  handlung?: ReactNode;
}

export function Verfuegbarkeit({ wert, lieferzeit, className, erklaerung, darstellung = 'zeile', handlung }: VerfuegbarkeitProps) {
  const { farbe, icon: Icon } = zustaende[wert];
  const kasten = darstellung === 'kasten' && wert === 'nicht-lieferbar';
  const titel = VERFUEGBARKEIT_LABEL[wert];
  const info = erklaerung ? <InfoTip hint={{ title: titel, body: erklaerung }} groesse="gross" /> : null;

  // Kasten: Glyphe und ein Satz auf bg-danger-soft, darunter Raum für eine Handlung.
  if (kasten) {
    return (
      <div className={cn('rounded-karte bg-danger-soft p-4', className)}>
        <div className="flex items-center gap-1">
          <p role="status" className="flex items-center gap-2 text-small font-medium text-foreground">
            <Icon size={16} className="shrink-0" />
            <span>
              {titel}
              {lieferzeit ? ` · ${lieferzeit}` : null}
            </span>
          </p>
          {info}
        </div>
        {handlung && <div className="mt-3">{handlung}</div>}
      </div>
    );
  }

  // Ohne Erklärung bleibt die Zeile genau wie bisher (ein Element mit role="status").
  if (!erklaerung) {
    return (
      <p role="status" className={cn('flex items-center gap-2 text-small font-medium', farbe, className)}>
        <Icon size={16} className="shrink-0" />
        <span>
          {titel}
          {lieferzeit ? ` · ${lieferzeit}` : null}
        </span>
      </p>
    );
  }

  // Mit Erklärung liegt das Symbol neben der Statuszeile, nicht darin: Das Öffnen ändert so nicht die Ansage.
  return (
    <div className={cn('flex items-center gap-1', className)}>
      <p role="status" className={cn('flex items-center gap-2 text-small font-medium', farbe)}>
        <Icon size={16} className="shrink-0" />
        <span>
          {titel}
          {lieferzeit ? ` · ${lieferzeit}` : null}
        </span>
      </p>
      {info}
    </div>
  );
}
