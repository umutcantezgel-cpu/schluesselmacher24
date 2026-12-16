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
 * Reihenfolge: Preis mit Pflichtzusatz, Verfügbarkeit, Ausführungen (`vorKnopf`), Mengenwähler und Hauptknopf in
 * einer Zeile, Inhalt unter dem Knopf (`nachKnopf`), Lieferzeile, Hinweis.
 * Der Hauptknopf kommt als Slot vom Aufrufer (z. B. `Button` „In den Warenkorb“), damit die Warenkorb-Logik
 * unverändert bleibt. Preis kommt als fertiger Text aus `preisAbText` bzw. `formatCents`.
 * Motion-Paket M4: Der Preis rollt bei jedem Wechsel ohne Überschwingen ein (R9), die Verfügbarkeit folgt,
 * der Hauptknopf sitzt mit feinem Zeiger in einer magnetischen Fassung.
 * A-110 (E1-05): `vorKnopf`, `nachKnopf`, `preisZusatz` und `id` sind neu; ohne sie bleibt die Box wie vorher.
 */

export interface KaufboxMenge {
  wert: number;
  min?: number;
  max?: number;
  beiAenderung: (wert: number) => void;
  /** Kennung des Zahlfelds, damit ein Label darauf zeigen kann (A-110). */
  id?: string;
  /** Zugänglicher Name des Zahlfelds, z. B. „Stückzahl“ (A-110). */
  bezeichnung?: string;
  /** Kennung eines Hinweistexts zum Zahlfeld (A-110). */
  beschreibtVon?: string;
}

export interface KaufboxProps {
  /** Fertig formatierter Preis, z. B. „69,90 €“ oder „ab 36,00 €“. */
  preis: string;
  /** Zusatz neben dem Preis, z. B. „je Stück“ oder „Beispielpreis je Stück“ (A-110). */
  preisZusatz?: string;
  /** Pflichtzusatz, z. B. `<PreisHinweis />`, unverändert aus dem Bestand. */
  preisHinweis?: ReactNode;
  verfuegbarkeit?: VerfuegbarkeitWert;
  /** Gepflegte Lieferzeit; nur angeben, wenn der Artikel lieferbar ist. */
  lieferzeit?: string;
  /** Mengenwähler; ohne Angabe entfällt er (z. B. bei Artikeln ohne Mengenwahl). */
  menge?: KaufboxMenge;
  /** Hauptknopf, z. B. `<Button fullWidth>In den Warenkorb</Button>`. */
  knopf: ReactNode;
  /** Inhalt zwischen Preis und Mengenzeile, z. B. Ausführungen und Staffeltabelle (A-110). */
  vorKnopf?: ReactNode;
  /** Inhalt unter der Mengen- und Knopfzeile, z. B. Zwischensumme, Sperrgrund und Verfügbarkeit (A-110). */
  nachKnopf?: ReactNode;
  /** Zusatz unter der Lieferzeile, z. B. der Berechtigungsnachweis (R13). */
  hinweis?: ReactNode;
  /** Kennung der Box; Sprungziel der Kaufleiste (A-110). */
  id?: string;
  className?: string;
}

export function Kaufbox({
  preis,
  preisZusatz,
  preisHinweis,
  verfuegbarkeit,
  lieferzeit,
  menge,
  knopf,
  vorKnopf,
  nachKnopf,
  hinweis,
  id,
  className,
}: KaufboxProps) {
  return (
    <div
      id={id}
      tabIndex={-1}
      className={cn(
        'scroll-mt-28 flex flex-col gap-4 rounded-karte border border-border p-6 focus:outline-hidden',
        className,
      )}
    >
      <div>
        <div className="flex flex-wrap items-baseline gap-x-2">
          <p key={preis} className="sm24-wert-rollen text-headline font-bold tabular-nums text-foreground">
            {preis}
          </p>
          {preisZusatz && <span className="text-small text-foreground-muted">{preisZusatz}</span>}
        </div>
        {preisHinweis && <div className="mt-1">{preisHinweis}</div>}
      </div>

      {verfuegbarkeit && (
        <div className="sm24-ein-teil" style={motionStyle(0.12, 0.5)}>
          <Verfuegbarkeit wert={verfuegbarkeit} />
        </div>
      )}

      {vorKnopf && <div className="flex flex-col gap-5">{vorKnopf}</div>}

      {/* Mengenwähler und Knopf in einer Zeile; reicht der Platz nicht, steht der Knopf in voller Breite darunter (A-110, Befund Gegenprüfung: 360 px). */}
      <div className="flex flex-wrap items-center gap-3">
        {menge && (
          <MengenWaehler
            id={menge.id}
            bezeichnung={menge.bezeichnung}
            beschreibtVon={menge.beschreibtVon}
            wert={menge.wert}
            min={menge.min}
            max={menge.max}
            beiAenderung={menge.beiAenderung}
          />
        )}
        <div className="min-w-[11rem] flex-1 [&>*]:w-full">
          <MagneticSlot className="[&>*]:w-full">{knopf}</MagneticSlot>
        </div>
      </div>

      {nachKnopf && <div className="flex flex-col gap-4">{nachKnopf}</div>}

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
