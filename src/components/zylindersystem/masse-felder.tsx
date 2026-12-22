'use client';

import { useEffect, useRef, useState } from 'react';

import { formatCents, formatMillimeter } from '@/lib/format';
import { aussenAufpreisCents, innenAufpreisCents } from '@/lib/zylindersystem/ab-preis';
import {
  SYSTEM_GRENZEN,
  aussenMasse,
  innenMasseZu,
  laengstesMass,
  massBezeichnung,
  masseBereich,
  mitAussenmass,
} from '@/lib/zylindersystem/kern';
import { hatUeberlaenge, massProblem, masseGeaendertText } from '@/lib/zylindersystem/masse';
import type { SystemAusfuehrung, SystemZylinder, ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { ohneUnpassendes } from '@/lib/zylindersystem/zubehoer';
import { Field } from '@/components/forms/field';
import { Select } from '@/components/forms/controls';
import { Button } from '@/components/ui/button';

import { MillimeterFeld } from './millimeter-feld';

/*
 * Maßfelder eines Zylinders (REQ-23 bis REQ-25): Auswahllisten für Standard und verkürzte Maße, darüber hinaus das
 * Sondermaß zum Eintippen. Welche Maße es gibt, entscheidet der Fachkern (`masse.ts`): 27 mm mit beidseitiger
 * Gefahrenfunktion oder 30/32 lassen sich hier nicht wählen und auch nicht eintippen. Der erste Zylinder startet mit
 * „Bitte wählen“, und an jedem Maß steht sein Aufpreis (Wettbewerbs-Check, Prinzipien 1 und 2).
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

/** Verkürzte Zylinder dieser Ausführung in einem Satz; `null`, wenn es keine gibt. */
function kurzmassText(a: SystemAusfuehrung): string | null {
  const kurz = a.kurzmasse ?? [];
  if (kurz.length === 0) return null;
  const aussen = [...new Set(kurz.map((k) => k.aussenMm))];
  const paare = aussen.map((mm) => `außen mit ${formatMillimeter(mm)} und innen mit ${oder(innenMasseZu(a, mm))} mm`);
  return [
    `Verkürzte Zylinder gibt es ${oder(paare)}.`,
    ...(a.gefahrenfunktionAufpreis ? ['Die Not- und Gefahrenfunktion ist auch bei diesen Maßen dabei.'] : []),
    ...(kurz.some((k) => k.preisCents === undefined) ? ['Den Preis nennen wir Ihnen auf Anfrage.'] : []),
  ].join(' ');
}

/** Hinweis für Ausführungen ohne verkürzte Maße, wenn das System sie in einer anderen Ausführung führt. */
function kurzmassAnderswo(daten: ZylinderSystemDaten, a: SystemAusfuehrung): string | null {
  if (a.kurzmasse?.length || !a.innenMm) return null;
  const andere = daten.ausfuehrungen.find((x) => x.kurzmasse?.length);
  return andere
    ? `Kürzer als ${formatMillimeter(Math.min(...a.aussenMm))}? Verkürzte Zylinder gibt es als ${andere.label} „${andere.funktionLabel}“.`
    : null;
}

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
  const sonder = sonderGewaehlt || hatUeberlaenge(a, zylinder.aussenMm, zylinder.innenMm);
  const innenListe = a.innenMm;
  const laengstes = laengstesMass(a);
  const { sondermassMaxMm } = SYSTEM_GRENZEN;
  const kurzAussen = [...new Set((a.kurzmasse ?? []).map((k) => k.aussenMm))];
  const aussenHinweis = a.aussenMm.length === 1
    ? `Bei dieser Ausführung immer ${masseBereich(a.aussenMm)}`
    : `Möglich: ${masseBereich(a.aussenMm)}${kurzAussen.length ? `, verkürzt ${oder(kurzAussen)} mm` : ''}`;
  const festHinweis = a.festesInnenMm === undefined ? '' : `. Die andere Seite hat fest ${formatMillimeter(a.festesInnenMm)}.`;
  const kurz = kurzmassText(a) ?? kurzmassAnderswo(daten, a);

  // Fehler am Feld nur, wenn der Zylinder so nicht geht: 28/32 ist gültig, obwohl 28 in keiner Liste steht.
  const geht = massProblem(a, a.label, zylinder.aussenMm, zylinder.innenMm) === null;
  const fehlerVon = (liste: number[], mm: number): string | null => {
    const passt = liste.includes(mm) || (Number.isInteger(mm) && mm > Math.max(...liste) && mm <= sondermassMaxMm);
    if (geht || passt) return null;
    return `Möglich sind ${oder(liste)} mm, als Sondermaß ganze Millimeter von ${Math.max(...liste) + 1} bis ${sondermassMaxMm}.`;
  };

  // „Sondermaß eingeben“ und „Standardmaß wählen“ verschwinden mit dem Klick: Der Fokus geht ins erste neue Feld.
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
    const aussenMm = aussenMasse(a).includes(zylinder.aussenMm) ? zylinder.aussenMm : 0;
    const innenMm = zylinder.innenMm !== undefined && innenMasseZu(a, aussenMm).includes(zylinder.innenMm) ? zylinder.innenMm : 0;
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
            werte={aussenMasse(a)}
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
            hint={`Möglich: ${kurzInnen(a, zylinder.aussenMm)}`}
            werte={innenMasseZu(a, zylinder.aussenMm)}
            wert={zylinder.innenMm ?? 0}
            aufpreis={(mm) => innenAufpreisCents(daten, a, zylinder.aussenMm, mm)}
            gemeldet={gemeldet > 0}
            onChange={(innenMm) => onChange({ ...zylinder, innenMm })}
          />
        ))}
      </div>
      {kurz && !sonder && <p className="text-small leading-relaxed text-foreground-muted">{kurz}</p>}
      {sonder ? (
        <div className="space-y-2">
          <p className="text-small leading-relaxed text-foreground-muted">
            Standardlängen gibt es bis {formatMillimeter(laengstes)} je Seite. Darüber fertigen wir auf Anfrage. Tragen Sie
            Ihre Maße ein, wir nennen Ihnen Preis und Machbarkeit.
          </p>
          <Button variant="outline" size="md" onClick={zurueckZurListe}>
            Standardmaß wählen
          </Button>
        </div>
      ) : (
        <Button variant="ghost" size="md" className="px-0 text-left text-small text-accent hover:bg-transparent hover:underline" onClick={sondermassEingeben}>
          Länger als {formatMillimeter(laengstes)}? Sondermaß eingeben
        </Button>
      )}
    </div>
  );
}

/** „30 bis 70 mm“ oder bei einem verkürzten Außenmaß seine festen Partner: „32, 37, 42 oder 47 mm“. */
function kurzInnen(a: SystemAusfuehrung, aussenMm: number): string {
  const werte = innenMasseZu(a, aussenMm);
  return a.kurzmasse?.some((k) => k.aussenMm === aussenMm) ? `${oder(werte)} mm` : masseBereich(werte);
}
