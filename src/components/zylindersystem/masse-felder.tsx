'use client';

import { useEffect, useRef, useState } from 'react';

import { formatCents, formatMillimeter } from '@/lib/format';
import { aussenAufpreisCents, innenAufpreisCents } from '@/lib/zylindersystem/ab-preis';
import {
  SYSTEM_GRENZEN,
  laengstesMass,
  massBezeichnung,
  masseBereich,
  mitAussenmass,
} from '@/lib/zylindersystem/kern';
import { hatSonderSeite, massProblem, masseGeaendertText, seiteGeht, sondermassAb } from '@/lib/zylindersystem/masse';
import type { SystemAusfuehrung, SystemZylinder, ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { ohneUnpassendes } from '@/lib/zylindersystem/zubehoer';
import { Field } from '@/components/forms/field';
import { Select } from '@/components/forms/controls';
import { Button } from '@/components/ui/button';

import { MillimeterFeld } from './millimeter-feld';

/*
 * Maßfelder eines Zylinders (REQ-23 bis REQ-25): Auswahllisten für die Standardmaße, darüber hinaus das
 * Sondermaß zum Eintippen, bei ABUS Magtec jedes andere Maß (A-202). Welche Maße es gibt, entscheidet der Fachkern
 * (`masse.ts`): 27 mm mit beidseitiger Gefahrenfunktion lassen sich bei BKS PZ 88 weder wählen noch eintippen. Der
 * erste Zylinder startet mit „Bitte wählen“, und an jedem Maß steht sein Aufpreis (Wettbewerbs-Check, Prinzipien 1 und 2).
 */

export interface MasseFelderProps<T extends SystemZylinder> {
  daten: ZylinderSystemDaten;
  ausfuehrung: SystemAusfuehrung;
  zylinder: T;
  /** „Weiter“ gedrückt, obwohl ein Maß fehlt: Jede neue Zahl zeigt die Lücke am Feld und setzt den Fokus hinein; 0 = nie. */
  gemeldet: number;
  /** `hinweis`: Satz, wenn mit dem Außenmaß auch das Innenmaß gerückt ist; sonst `null` oder ohne Angabe. */
  onChange: (zylinder: T, hinweis?: string | null) => void;
}

const oder = (teile: Array<string | number>) => (teile.length < 2 ? teile.join('') : `${teile.slice(0, -1).join(', ')} oder ${teile[teile.length - 1]}`);

/** „ · + 6,00 €“ hinter dem Maß, nichts ohne Aufpreis; ohne Preis „Preis auf Anfrage“. */
function aufpreisText(cents: number | null): string {
  if (cents === null) return ' · Preis auf Anfrage';
  return cents === 0 ? '' : ` · ${cents > 0 ? '+ ' : ''}${formatCents(cents)}`;
}

function MassAuswahl({ label, hint, werte, wert, aufpreis, gemeldet, onChange }: {
  label: string;
  hint: string;
  werte: number[];
  /** Gewähltes Maß; 0 heißt noch keines. */
  wert: number;
  /** Aufpreis eines Maßes in Cent; `null` ohne Preis. */
  aufpreis: (mm: number) => number | null;
  gemeldet: boolean;
  onChange: (mm: number) => void;
}) {
  const [verlassen, setVerlassen] = useState(false);
  const gewaehlt = werte.includes(wert);
  // Beim Öffnen ist noch nichts falsch: Rot wird ein leeres Feld erst nach dem Verlassen oder mit „Weiter“.
  const fehlt = !gewaehlt && (wert !== 0 || verlassen || gemeldet);
  return (
    <Field label={label} hint={hint} error={fehlt ? 'Bitte wählen Sie ein Maß.' : undefined} required>
      {({ id, describedBy, invalid }) => (
        <Select
          id={id}
          aria-describedby={describedBy}
          invalid={invalid}
          onBlur={() => setVerlassen(true)}
          className="truncate font-semibold tabular-nums text-foreground"
          value={gewaehlt ? wert : ''}
          onChange={(event) => onChange(Number(event.target.value))}
        >
          {!gewaehlt && <option value="">Bitte wählen</option>}
          {werte.map((mm) => (
            <option key={mm} value={mm}>
              {formatMillimeter(mm)}
              {aufpreisText(aufpreis(mm))}
            </option>
          ))}
        </Select>
      )}
    </Field>
  );
}

export function MasseFelder<T extends SystemZylinder>({ daten, ausfuehrung: a, zylinder, gemeldet, onChange }: MasseFelderProps<T>) {
  const [sonderGewaehlt, setSonderGewaehlt] = useState(false);
  const felder = useRef<HTMLDivElement>(null);
  const fokusFolgt = useRef(false);
  const sonder = sonderGewaehlt || hatSonderSeite(a, zylinder.aussenMm, zylinder.innenMm);
  // Jedes andere Maß zum Anfragen oder nur längere als die Liste?
  const jedesMass = a.sondermassAbMm !== undefined;
  const innenListe = a.innenMm;
  const laengstes = laengstesMass(a);
  const { sondermassMaxMm } = SYSTEM_GRENZEN;
  const aussenHinweis = a.aussenMm.length === 1
    ? `Bei dieser Ausführung immer ${masseBereich(a.aussenMm)}`
    : `Möglich: ${masseBereich(a.aussenMm)}`;
  const festHinweis = a.festesInnenMm === undefined ? '' : `. Die andere Seite hat fest ${formatMillimeter(a.festesInnenMm)}.`;

  // Fehler am Feld nur, wenn der Zylinder so nicht geht.
  const geht = massProblem(a, a.label, zylinder.aussenMm, zylinder.innenMm) === null;
  const fehlerVon = (liste: number[], mm: number): string | null => {
    if (geht || seiteGeht(a, liste, mm)) return null;
    return `Möglich sind ${jedesMass ? '' : `${oder(liste)} mm, als Sondermaß `}ganze Millimeter von ${sondermassAb(a, liste)} bis ${sondermassMaxMm}.`;
  };

  // „Sondermaß eingeben“ (oder „Anderes Maß anfragen“) und „Standardmaß wählen“ verschwinden mit dem Klick: Der Fokus geht ins erste neue Feld.
  useEffect(() => {
    if (!fokusFolgt.current) return;
    fokusFolgt.current = false;
    felder.current?.querySelector<HTMLElement>(sonder ? 'input' : 'select')?.focus();
  }, [sonder]);

  useEffect(() => {
    if (gemeldet > 0) felder.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [gemeldet]);

  function sondermassEingeben() {
    fokusFolgt.current = true;
    setSonderGewaehlt(true);
  }

  function aussenWaehlen(aussenMm: number) {
    const neu = mitAussenmass(daten, zylinder, aussenMm);
    onChange(neu, masseGeaendertText({ aussenMm, innenMm: zylinder.innenMm }, neu));
  }

  // Eingetippt bleibt eingetippt: Aus 75 wird beim Ändern kurz 7, dann darf das Feld nicht zur Liste umspringen.
  function tippen(masse: { aussenMm: number } | { innenMm: number }) {
    setSonderGewaehlt(true);
    onChange(ohneUnpassendes(daten, { ...zylinder, ...masse }));
  }

  /**
   * Zurück zur Liste: Maße, die in ihr stehen, bleiben. Alle anderen sind wieder zu wählen; aus einem Sondermaß 95 wird
   * nie still ein bestellbares 80 (REQ-24).
   */
  function zurueckZurListe() {
    fokusFolgt.current = true;
    setSonderGewaehlt(false);
    const aussenMm = a.aussenMm.includes(zylinder.aussenMm) ? zylinder.aussenMm : 0;
    const innenMm = zylinder.innenMm !== undefined && innenListe?.includes(zylinder.innenMm) ? zylinder.innenMm : 0;
    onChange(ohneUnpassendes(daten, { ...zylinder, aussenMm, ...(innenListe ? { innenMm } : {}) }));
  }

  return (
    <div className="space-y-3">
      <div ref={felder} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        {sonder && a.aussenMm.length > 1 ? (
          <MillimeterFeld
            label={`${massBezeichnung(a, 'aussen')} in mm`}
            hint={`Höchstens ${formatMillimeter(sondermassMaxMm)}${festHinweis}`}
            wert={zylinder.aussenMm}
            fehler={fehlerVon(a.aussenMm, zylinder.aussenMm)}
            gemeldet={gemeldet > 0}
            pflicht
            onChange={(aussenMm) => tippen({ aussenMm })}
          />
        ) : (
          <MassAuswahl
            label={massBezeichnung(a, 'aussen')}
            hint={`${aussenHinweis}${festHinweis}`}
            werte={a.aussenMm}
            wert={zylinder.aussenMm}
            aufpreis={(mm) => aussenAufpreisCents(daten, a, mm)}
            gemeldet={gemeldet > 0}
            onChange={aussenWaehlen}
          />
        )}
        {innenListe && (sonder ? (
          <MillimeterFeld
            label={`${massBezeichnung(a, 'innen')} in mm`}
            hint={`Höchstens ${formatMillimeter(sondermassMaxMm)}`}
            wert={zylinder.innenMm ?? 0}
            fehler={fehlerVon(innenListe, zylinder.innenMm ?? 0)}
            gemeldet={gemeldet > 0}
            pflicht
            onChange={(innenMm) => tippen({ innenMm })}
          />
        ) : (
          <MassAuswahl
            label={massBezeichnung(a, 'innen')}
            hint={`Möglich: ${masseBereich(innenListe)}`}
            werte={innenListe}
            wert={zylinder.innenMm ?? 0}
            aufpreis={(mm) => innenAufpreisCents(daten, a, mm)}
            gemeldet={gemeldet > 0}
            onChange={(innenMm) => onChange({ ...zylinder, innenMm })}
          />
        ))}
      </div>
      {sonder ? (
        <div className="space-y-2">
          <p className="text-small leading-relaxed text-foreground-muted">
            {jedesMass
              ? `Tragen Sie ${innenListe ? 'beide Maße' : 'das Maß'} so ein, wie Sie gemessen haben. Wir runden nichts und nennen Ihnen Preis und Machbarkeit im Angebot.`
              : `Standardlängen gibt es bis ${formatMillimeter(laengstes)} je Seite. Darüber fertigen wir auf Anfrage. Tragen Sie Ihre Maße ein, wir nennen Ihnen Preis und Machbarkeit.`}
          </p>
          <Button variant="outline" size="md" onClick={zurueckZurListe}>
            Standardmaß wählen
          </Button>
        </div>
      ) : (
        <Button variant="ghost" size="md" className="px-0 text-left text-small text-accent hover:bg-transparent hover:underline" onClick={sondermassEingeben}>
          {jedesMass ? 'Anderes Maß anfragen' : `Länger als ${formatMillimeter(laengstes)}? Sondermaß eingeben`}
        </Button>
      )}
    </div>
  );
}
