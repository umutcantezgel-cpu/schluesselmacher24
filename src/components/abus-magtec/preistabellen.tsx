import type { ReactNode } from 'react';

import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';
import { formatCents } from '@/lib/format';
import { ausfuehrungsName, fuerModell, stueckpreisCents } from '@/lib/zylindersystem/kern';

/*
 * Preise ABUS Magtec 1500 und 2500 (Pakete B28-MAGTEC-01, A-202): die Grundpreise beider Modelle nebeneinander, dazu je
 * Modell zum Aufklappen die Preistabellen aller Maße. Je Ausführung mit Innenmaß stehen die Zeilen für das Außenmaß
 * und die Spalten für das Innenmaß; beim Halbzylinder eine Zeile von 30/10 bis 70/10. Jede Zelle rechnet der Fachkern
 * aus den Daten; hier steht keine Zahl. Breite Tabellen scrollen in ihrem eigenen Feld, die Seite selbst nicht.
 */

const BETRAG = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const euro = (cents: number | null) => (cents === null ? '–' : BETRAG.format(cents / 100));

const KOPF = 'px-3 py-2 text-left text-caption font-semibold text-foreground-muted';
const ZELLE = 'px-3 py-2 text-right text-small font-semibold tabular-nums text-foreground';

/** Grundpreise der Modelle im kleinsten Maß. */
export function MagtecGrundpreise({ daten }: { daten: AbusMagtecDaten }) {
  const zeilen = [
    { label: 'Doppelzylinder 30/30 mm', regel: 'doppelzylinderCents' },
    { label: 'Knaufzylinder 30/30 mm', regel: 'knaufzylinderCents' },
    { label: 'Halbzylinder 30/10 mm', regel: 'halbzylinderCents' },
  ] as const;
  return (
    <table className="w-full border-collapse text-small">
      <caption className="sr-only">Grundpreise je Modell in Euro brutto</caption>
      <thead>
        <tr className="border-y border-border">
          <th scope="col" className="py-3 pr-3 text-left font-semibold text-foreground-muted">
            Grundpreis
          </th>
          {daten.modelle.map((m) => (
            <th key={m.id} scope="col" className="py-3 pl-3 text-right font-semibold text-foreground">
              {m.name.replace('ABUS ', '')}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {zeilen.map((zeile) => (
          <tr key={zeile.regel} className="border-b border-border">
            <th scope="row" className="py-3 pr-3 text-left font-normal text-foreground-muted">
              {zeile.label}
            </th>
            {daten.modelle.map((m) => (
              <td key={m.id} className="whitespace-nowrap py-3 pl-3 text-right font-semibold tabular-nums text-foreground">
                {formatCents(m.regeln[zeile.regel])}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Rahmen({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    // Eigenes Scrollfeld für schmale Bildschirme; per Tastatur erreichbar und benannt.
    <div role="region" aria-label={titel} tabIndex={0} className="mt-3 overflow-x-auto rounded-karte bg-surface-muted p-2 sm:p-3">
      {children}
    </div>
  );
}

function ModellTabellen({ daten }: { daten: AbusMagtecDaten }) {
  const mitInnen = daten.ausfuehrungen.filter((a) => a.innenMm);
  const halb = daten.ausfuehrungen.filter((a) => !a.innenMm);
  return (
    <div className="space-y-8 pb-8 pt-2">
      {mitInnen.map((a) => {
        const titel = `${daten.name}, ${ausfuehrungsName(a)}: Preise in Euro brutto`;
        return (
          <div key={a.id}>
            <h4 className="text-title-sm font-semibold text-foreground">{ausfuehrungsName(a)}</h4>
            <Rahmen titel={titel}>
              <table className="w-full min-w-[40rem] border-collapse text-left">
                <caption className="sr-only">{`${titel}. Zeilen: Außenmaß, Spalten: Innenmaß${a.bauform === 'knaufzylinder' ? ' (Knaufseite)' : ''}, je in Millimetern.`}</caption>
                <thead>
                  <tr className="border-b border-border">
                    <th scope="col" className={KOPF}>
                      <span className="whitespace-nowrap">Außen / Innen</span>
                    </th>
                    {(a.innenMm ?? []).map((innen) => (
                      <th key={innen} scope="col" className={`${KOPF} text-right`}>
                        {innen}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {a.aussenMm.map((aussen) => (
                    <tr key={aussen}>
                      <th scope="row" className={KOPF}>
                        {aussen}
                      </th>
                      {(a.innenMm ?? []).map((innen) => (
                        <td key={innen} className={ZELLE}>
                          {euro(stueckpreisCents(daten, { ausfuehrung: a.id, aussenMm: aussen, innenMm: innen }))}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Rahmen>
          </div>
        );
      })}
      {halb.map((a) => {
        const titel = `${daten.name}, ${ausfuehrungsName(a)}: Preise in Euro brutto`;
        const fest = a.festesInnenMm;
        return (
          <div key={a.id}>
            <h4 className="text-title-sm font-semibold text-foreground">{ausfuehrungsName(a)}</h4>
            <Rahmen titel={titel}>
              <table className="w-full min-w-[40rem] border-collapse text-left">
                <caption className="sr-only">{`${titel}, je Länge der Schlüsselseite${fest === undefined ? '' : ` (die andere Seite fest ${fest} mm)`}.`}</caption>
                <tbody className="divide-y divide-border">
                  <tr>
                    <th scope="row" className={KOPF}>
                      {fest === undefined ? 'Schlüsselseite' : 'Außen / Innen'}
                    </th>
                    {a.aussenMm.map((aussen) => (
                      <td key={aussen} className={`${ZELLE} font-mono font-normal text-foreground-muted`}>
                        {fest === undefined ? aussen : `${aussen}/${fest}`}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" className={KOPF}>
                      Preis
                    </th>
                    {a.aussenMm.map((aussen) => (
                      <td key={aussen} className={ZELLE}>
                        {euro(stueckpreisCents(daten, { ausfuehrung: a.id, aussenMm: aussen }))}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </Rahmen>
          </div>
        );
      })}
    </div>
  );
}

/** Alle Preistabellen, je Modell zum Aufklappen; das erste Modell steht offen. */
export function MagtecPreistabellen({ daten }: { daten: AbusMagtecDaten }) {
  return (
    <div className="border-t border-border">
      {daten.modelle.map((m, i) => (
        <details key={m.id} open={i === 0} className="border-b border-border">
          <summary className="min-h-touch cursor-pointer py-4 text-title-sm font-semibold text-foreground marker:text-foreground-muted hover:text-accent">
            Alle Preise {m.name}
          </summary>
          <ModellTabellen daten={fuerModell(daten, m.id)} />
        </details>
      ))}
    </div>
  );
}
