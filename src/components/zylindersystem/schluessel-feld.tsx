'use client';

import { useState } from 'react';

import { formatCents } from '@/lib/format';
import { mitZusatz, schluesselRahmen, schluesselRechnung, zusatzSchluessel } from '@/lib/zylindersystem/kern';
import type { SystemRegeln, SystemWeg } from '@/lib/zylindersystem/typen';
import { Field } from '@/components/forms/field';
import { QuantityInput } from '@/components/forms/controls';

/*
 * Zusätzliche Schlüssel (REQ-27): Der Kunde zählt nur, was er über die enthaltenen hinaus möchte, ab 0. Gespeichert
 * wird weiter die Gesamtzahl der Schließung; wie viele enthalten sind, sagt allein die Regel des Systems. Darunter
 * steht immer die ganze Rechnung, damit nichts springt, ohne dass man sieht, warum.
 */

export interface SchluesselFeldProps {
  regeln: SystemRegeln;
  weg: SystemWeg;
  /** Alle Schlüssel der Schließung: in der Einzelschließung je Zylinder, sonst für alle zusammen. */
  schluessel: number;
  /** Einzelschließung: Stückzahl dieses Zylinders; sonst alle Zylinder der Zusammenstellung. */
  zylinder: number;
  /** Für wen die Schlüssel sind, nur für Hilfsmittel („Zusätzliche Schlüssel, Zylinder 2 · Bürotür“). */
  titel?: string;
  /** Hinweis des Systems, etwa zum Preis einer späteren Nachbestellung (REQ-28). */
  hinweis?: string;
  onChange: (schluessel: number) => void;
}

export function SchluesselFeld({ regeln, weg, schluessel, zylinder, titel, hinweis, onChange }: SchluesselFeldProps) {
  const [zuViel, setZuViel] = useState(false);
  const einzel = weg === 'einzel';
  // Einzelschließung: Jeder Zylinder ist eine eigene Schließung, die Zahl gilt je Stück.
  const jeSchliessung = einzel ? 1 : zylinder;
  const schliessungen = einzel ? zylinder : 1;
  const rahmen = schluesselRahmen(regeln, jeSchliessung);
  const zusatz = zusatzSchluessel(regeln, schluessel, jeSchliessung);
  const hoechstens = rahmen.max - rahmen.inklusive;
  const rechnung = schluesselRechnung(rahmen.inklusive + zusatz, schliessungen, regeln, jeSchliessung);
  const mehrere = einzel && zylinder > 1;

  const label = mehrere ? 'Zusätzliche Schlüssel je Zylinder' : 'Zusätzliche Schlüssel';
  const womit = einzel
    ? zylinder > 1 ? `diesen ${zylinder} Zylindern` : 'diesem Zylinder'
    : zylinder > 1 ? `Ihren ${zylinder} Zylindern` : 'Ihrem Zylinder';
  const preis = `Jeder weitere Schlüssel kostet ${formatCents(regeln.schluesselCents)}`;
  const erklaerung = !einzel
    ? `0 ist möglich. ${preis} und passt zu allen Zylindern dieser Zusammenstellung.`
    : mehrere
      ? `0 ist möglich. ${preis}. Jeder Zylinder hat seine eigene Schließung, darum gilt die Zahl für jeden der ${zylinder} Zylinder.`
      : `0 ist möglich. ${preis} und passt nur zu diesem Zylinder.`;

  return (
    <div className="space-y-3">
      <p className="text-small leading-relaxed text-foreground">
        Sie haben mit {womit} bereits{' '}
        <strong className="font-semibold">{rechnung.enthalten} Schlüssel inklusive</strong>. Möchten Sie weitere bestellen?
      </p>
      <Field label={label} hint={erklaerung}>
        {({ id, describedBy }) => (
          <div aria-describedby={describedBy}>
            <QuantityInput
              id={id}
              label={titel ? `${label}, ${titel}` : label}
              value={zusatz}
              min={0}
              max={hoechstens}
              onChange={(wert) => {
                setZuViel(false);
                onChange(mitZusatz(regeln, wert, jeSchliessung));
              }}
              onUeberMax={() => setZuViel(true)}
            />
          </div>
        )}
      </Field>
      <div aria-live="polite" className="space-y-1 text-small tabular-nums text-foreground">
        {zuViel && (
          <p className="font-semibold text-danger">
            Mehr als {hoechstens} zusätzliche Schlüssel{mehrere ? ' je Zylinder' : ''} sind hier nicht möglich. Wir haben die Zahl auf {hoechstens} gesetzt.
          </p>
        )}
        <p data-schluessel-rechnung>
          {rechnung.enthalten} Schlüssel inklusive
          {rechnung.zusaetzlich > 0
            ? ` + ${rechnung.zusaetzlich} ${rechnung.zusaetzlich === 1 ? 'zusätzlicher' : 'zusätzliche'}${mehrere ? ` (${zusatz} je Zylinder)` : ''} = ${rechnung.gesamt} Schlüssel, zusätzlich ${formatCents(rechnung.zusaetzlichCents)}`
            : ', keine zusätzlichen'}
        </p>
      </div>
      {hinweis && <p className="text-small leading-relaxed text-foreground-muted">{hinweis}</p>}
    </div>
  );
}
