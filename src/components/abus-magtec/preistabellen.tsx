import type { ReactNode } from 'react';

import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';
import { ausfuehrungsName, stueckpreisCents } from '@/lib/zylindersystem/kern';

/*
 * Preistabellen ABUS Magtec.1500 (Paket B28-MAGTEC-01) als lesbare Tabellen wie im Briefing: je Ausführung
 * mit Innenmaß Zeilen Außenmaß, Spalten Innenmaß; beim Halbzylinder eine Zeile von 30/10 bis 70/10. Jede
 * Zelle rechnet der Fachkern aus den Daten; hier steht keine Zahl. Breite Tabellen scrollen in ihrem
 * eigenen Feld, die Seite selbst nicht.
 */

const BETRAG = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const euro = (cents: number | null) => (cents === null ? '–' : BETRAG.format(cents / 100));

const KOPF = 'px-3 py-2 font-mono text-caption uppercase tracking-label text-foreground-muted';
const ZELLE = 'px-3 py-2 text-right font-mono text-small tabular-nums text-foreground';

function Rahmen({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    // Eigenes Scrollfeld für schmale Bildschirme; per Tastatur erreichbar und benannt.
    <div role="region" aria-label={titel} tabIndex={0} className="mt-3 overflow-x-auto rounded-lg border border-border bg-surface">
      {children}
    </div>
  );
}

export function MagtecPreistabellen({ daten }: { daten: AbusMagtecDaten }) {
  const mitInnen = daten.ausfuehrungen.filter((a) => a.innenMm);
  const halb = daten.ausfuehrungen.filter((a) => !a.innenMm);
  return (
    <div className="space-y-8">
      {mitInnen.map((a) => {
        const titel = `${ausfuehrungsName(a)}: Preise in Euro brutto`;
        return (
          <div key={a.id}>
            <h3 className="text-title-sm font-semibold text-foreground">{ausfuehrungsName(a)}</h3>
            <Rahmen titel={titel}>
              <table className="w-full min-w-[40rem] border-collapse text-left">
                <caption className="sr-only">{`${titel}. Zeilen: Außenmaß, Spalten: Innenmaß${a.bauform === 'knaufzylinder' ? ' (Knaufseite)' : ''}, je in Millimetern.`}</caption>
                <thead>
                  <tr className="border-b border-border bg-surface-muted">
                    <th scope="col" className={KOPF}>
                      Außen / Innen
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
                      <th scope="row" className={`${KOPF} bg-surface-muted`}>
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
        const titel = `${ausfuehrungsName(a)}: Preise in Euro brutto`;
        const fest = a.festesInnenMm;
        return (
          <div key={a.id}>
            <h3 className="text-title-sm font-semibold text-foreground">{ausfuehrungsName(a)}</h3>
            <Rahmen titel={titel}>
              <table className="w-full min-w-[40rem] border-collapse text-left">
                <caption className="sr-only">{`${titel}, je Länge der Schlüsselseite${fest === undefined ? '' : ` (die andere Seite fest ${fest} mm)`}.`}</caption>
                <tbody className="divide-y divide-border">
                  <tr>
                    <th scope="row" className={`${KOPF} bg-surface-muted`}>
                      {fest === undefined ? 'Schlüsselseite' : 'Außen / Innen'}
                    </th>
                    {a.aussenMm.map((aussen) => (
                      <td key={aussen} className={`${ZELLE} text-foreground-muted`}>
                        {fest === undefined ? aussen : `${aussen}/${fest}`}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" className={`${KOPF} bg-surface-muted`}>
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
