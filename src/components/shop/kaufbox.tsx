import type { ReactNode } from 'react';

import { Verfuegbarkeit } from '@/components/ui/verfuegbarkeit';
import { GlyphVersand } from '@/components/visual/glyphen/versand';
import { MagneticSlot } from '@/components/visual/motion/magnetic-slot';
import { motionStyle } from '@/components/visual/motion/motion-style';
import { cn } from '@/lib/cn';
import type { Verfuegbarkeit as VerfuegbarkeitWert } from '@/lib/types';

import { MengenWaehler } from './mengen-waehler';

/*
 * Kaufbox der Artikelseite (Dokument 04, Abschnitt 10.9; Dokument 07 F3 Paket B4).
 * Reihenfolge: Preis mit Pflichtzusatz, Verfügbarkeit, Mengenwähler und Hauptknopf, Lieferzeile, Hinweis.
 * Der Hauptknopf kommt als Slot vom Aufrufer (z. B. `Button` „In den Warenkorb“), damit die Warenkorb-Logik
 * unverändert bleibt. Preis kommt als fertiger Text aus `preisAbText` bzw. `formatCents`.
 * Motion-Paket M4: Der Preis rollt bei jedem Wechsel ohne Überschwingen ein (R9), die Verfügbarkeit folgt,
 * der Hauptknopf sitzt mit feinem Zeiger in einer magnetischen Fassung.
 */

export interface KaufboxMenge {
  wert: number;
  min?: number;
  max?: number;
  beiAenderung: (wert: number) => void;
}

export interface KaufboxProps {
  /** Fertig formatierter Preis, z. B. „69,90 €“ oder „ab 36,00 €“. */
  preis: string;
  /** Pflichtzusatz, z. B. `<PreisHinweis />`, unverändert aus dem Bestand. */
  preisHinweis?: ReactNode;
  verfuegbarkeit?: VerfuegbarkeitWert;
  /** Gepflegte Lieferzeit; nur angeben, wenn der Artikel lieferbar ist. */
  lieferzeit?: string;
  /** Mengenwähler; ohne Angabe entfällt er (z. B. bei Artikeln ohne Mengenwahl). */
  menge?: KaufboxMenge;
  /** Hauptknopf, z. B. `<Button fullWidth>In den Warenkorb</Button>`. */
  knopf: ReactNode;
  /** Zusatz unter der Lieferzeile, z. B. der Berechtigungsnachweis (R13). */
  hinweis?: ReactNode;
  className?: string;
}

export function Kaufbox({ preis, preisHinweis, verfuegbarkeit, lieferzeit, menge, knopf, hinweis, className }: KaufboxProps) {
  return (
    <div className={cn('flex flex-col gap-4 rounded-karte border border-border p-6', className)}>
      <div>
        <p key={preis} className="sm24-wert-rollen text-headline font-bold tabular-nums text-foreground">
          {preis}
        </p>
        {preisHinweis && <div className="mt-1">{preisHinweis}</div>}
      </div>

      {verfuegbarkeit && (
        <div className="sm24-ein-teil" style={motionStyle(0.12, 0.5)}>
          <Verfuegbarkeit wert={verfuegbarkeit} />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {menge && (
          <MengenWaehler
            wert={menge.wert}
            min={menge.min}
            max={menge.max}
            beiAenderung={menge.beiAenderung}
          />
        )}
        <div className="min-w-0 flex-1 [&>*]:w-full">
          <MagneticSlot className="[&>*]:w-full">{knopf}</MagneticSlot>
        </div>
      </div>

      {lieferzeit && (
        <p className="flex items-center gap-2 text-small text-foreground-muted">
          <GlyphVersand size={18} className="shrink-0" />
          <span>Lieferzeit {lieferzeit}</span>
        </p>
      )}

      {hinweis && <div className="text-small leading-relaxed text-foreground-muted">{hinweis}</div>}
    </div>
  );
}
