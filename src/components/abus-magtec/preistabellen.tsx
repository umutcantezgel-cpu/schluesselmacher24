import type { ReactNode } from 'react';

import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';
import { formatCents } from '@/lib/format';
import { ausfuehrungsName, stueckpreisCents } from '@/lib/zylindersystem/kern';

/*
 * Preistabellen ABUS Magtec.1500 (Paket B28-MAGTEC-01) als lesbare Tabellen wie im Briefing: je Ausführung
 * mit Innenmaß Zeilen Außenmaß, Spalten Innenmaß; beim Halbzylinder eine Zeile von 30/10 bis 70/10. Jede
 * Zelle rechnet der Fachkern aus den Daten; hier steht keine Zahl. Breite Tabellen scrollen in ihrem
 * eigenen Feld, die Seite selbst nicht.
 */

const BETRAG = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const euro = (cents: number | null) => (cents === null ? '–' : BETRAG.format(cents / 100));

/**
 * Verkürzte Maße einer Ausführung als Satzteile, je Preis zusammengefasst (REQ-24): „28/32, 28/37, 28/42 und 28/47 mm“
 * mit „Preis auf Anfrage“, solange kein Preis in den Daten steht. Ohne verkürzte Maße leer.
 */
export function kurzmassPreise(daten: AbusMagtecDaten, a: AbusMagtecDaten['ausfuehrungen'][number]): { masse: string; preis: string }[] {
  const jePreis = new Map<string, string[]>();
  for (const { aussenMm, innenMm } of a.kurzmasse ?? []) {
    const cents = stueckpreisCents(daten, { ausfuehrung: a.id, aussenMm, innenMm });
    const preis = cents === null ? 'Preis auf Anfrage' : formatCents(cents);
    jePreis.set(preis, [...(jePreis.get(preis) ?? []), `${aussenMm}/${innenMm}`]);
  }
  const liste = new Intl.ListFormat('de-DE');
  return [...jePreis].map(([preis, masse]) => ({ masse: `${liste.format(masse)}\u00a0mm`, preis }));
}

const KOPF = 'px-3 py-2 text-left text-caption font-semibold text-foreground-muted';
const ZELLE = 'px-3 py-2 text-right text-small font-semibold tabular-nums text-foreground';

function Rahmen({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    // Eigenes Scrollfeld für schmale Bildschirme; per Tastatur erreichbar und benannt.
    <div role="region" aria-label={titel} tabIndex={0} className="mt-3 overflow-x-auto rounded-karte bg-surface-muted p-2 sm:p-3">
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
                  <tr className="border-b border-border">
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
            {kurzmassPreise(daten, a).map(({ masse, preis }) => (
              <p key={preis} className="mt-3 text-small text-foreground-muted">
                Verkürzt {masse}: <span className="font-semibold tabular-nums text-foreground">{preis}</span>
              </p>
            ))}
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
