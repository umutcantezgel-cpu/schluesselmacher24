'use client';

import { ABUS_MODELLE, abusModellName, type AbusModellId } from '@/lib/abus/systeme';
import { cn } from '@/lib/cn';
import { formatCents } from '@/lib/format';
import type { ProjectData } from '@/lib/projektanfrage/schliessanlage-daten';
import { BAUART_LABELS, mitBauart } from '@/lib/projektanfrage/schliessanlage-abus';
import { Field } from '@/components/forms/field';
import { Select } from '@/components/forms/controls';

/**
 * Modell einer ABUS-Anlage (A-202, Vorgabe des Inhabers, Seite 4): Auswahlliste direkt unter der Marke, darunter der
 * technische Vergleich mit Richtwert. Der Richtwert ist kein Verkaufspreis; jede Anlage bekommt ihr eigenes Angebot.
 */
export function ModellWahl({
  modell,
  bauart,
  onModell,
  onBauart,
}: {
  modell: ProjectData['abusModell'];
  bauart: ProjectData['bauart'];
  onModell: (modell: ProjectData['abusModell']) => void;
  onBauart: (bauart: ProjectData['bauart']) => void;
}) {
  return (
    <div className="grid gap-5 rounded-karte bg-surface-muted p-4 sm:p-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Welches Modell von ABUS?" required>
          {({ id }) => (
            <Select id={id} value={modell} onChange={(e) => onModell(e.target.value as '' | AbusModellId)}>
              <option value="">Bitte wählen</option>
              {ABUS_MODELLE.map((m) => (
                <option key={m.id} value={m.id}>
                  {abusModellName(m)}
                </option>
              ))}
            </Select>
          )}
        </Field>
        {mitBauart({ desiredSystem: 'abus', abusModell: modell }) && (
          <Field label="Ausführung der Zylinder">
            {({ id }) => (
              <Select id={id} value={bauart} onChange={(e) => onBauart(e.target.value as ProjectData['bauart'])}>
                <option value="">Weiß ich noch nicht</option>
                {Object.entries(BAUART_LABELS).map(([wert, label]) => (
                  <option key={wert} value={wert}>
                    {label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        )}
      </div>

      <div>
        <table className="w-full border-collapse text-small">
          <caption className="pb-2 text-left text-small font-semibold text-foreground">Die Modelle im technischen Vergleich</caption>
          <thead>
            <tr className="border-b border-border-strong align-bottom text-foreground-muted">
              <th scope="col" className="py-2 pr-3 text-left font-semibold">
                Modell
              </th>
              <th scope="col" className="py-2 pr-3 text-left font-semibold">
                Technik
              </th>
              <th scope="col" className="py-2 text-right font-semibold">
                Richtwert
              </th>
            </tr>
          </thead>
          <tbody>
            {ABUS_MODELLE.map((m) => (
              <tr key={m.id} className={cn('border-b border-border align-top', m.id === modell && 'font-semibold text-accent')}>
                <th scope="row" className="py-2 pr-3 text-left font-semibold text-foreground">
                  {m.name}
                  {m.id === modell && <span className="sr-only"> (gewählt)</span>}
                </th>
                <td className="py-2 pr-3 text-foreground">{m.technik}</td>
                <td className="whitespace-nowrap py-2 text-right font-mono tabular-nums text-foreground">{formatCents(m.richtwertCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 max-w-measure text-small text-foreground-muted">
          Richtwert inkl. MwSt. für einen Doppelzylinder 30/30 mm in einer neuen Anlage, kein Festpreis. Sie bekommen Ihr
          eigenes Angebot. Bravus planen wir modular; der Aufpreis dafür ist im Richtwert nicht enthalten.
        </p>
      </div>
    </div>
  );
}
