import { cn } from '@/lib/cn';

import { SchliessplanTabelle } from './schliessplan-tabelle';

/*
 * Muster-Schließanlage (REQ-38): ein kleiner Schließplan zum Verstehen, bevor jemand den Konfigurator öffnet. Türen,
 * Schlüssel und Zuordnung sind erfunden und so benannt; keine Marke (R12). `kompakt` steht im aufklappbaren Beispiel
 * über dem Konfigurator: Erklärung und Tabelle ohne die Merksätze.
 */

export const MUSTER_TITEL = 'So sieht eine Schließanlage aus';
export const MUSTER_TEXT =
  'Ein Beispiel mit fünf Türen und vier Schlüsseln. Links stehen die Türen, oben die Schlüssel. Ein Punkt heißt: '
  + 'Dieser Schlüssel öffnet diese Tür.';

export const MUSTER_TUEREN = ['Haustür', 'Keller', 'Büro', 'Werkstatt', 'Lager'];

/**
 * `tueren`: Nummern ab 1 in der Reihenfolge von `MUSTER_TUEREN`. Die Namen stehen über 50 px schmalen Spalten am
 * Telefon; weiche Trennstriche an der Silbe verhindern einen Umbruch mitten im Wort.
 */
export const MUSTER_SCHLUESSEL: Array<{ name: string; tueren: number[]; merksatz: string }> = [
  { name: 'Haupt\u00adschlüs\u00adsel', tueren: [1, 2, 3, 4, 5], merksatz: 'Der Hauptschlüssel öffnet alle fünf Türen.' },
  {
    name: 'Büro',
    tueren: [1, 3],
    merksatz: 'Der Schlüssel Büro öffnet Haustür und Büro. Keller, Werkstatt und Lager bleiben zu.',
  },
  {
    name: 'Werk\u00adstatt',
    tueren: [1, 4, 5],
    merksatz: 'Der Schlüssel Werkstatt öffnet Haustür, Werkstatt und Lager. In das Büro kommt man damit nicht.',
  },
  {
    name: 'Reini\u00adgung',
    tueren: [1, 2, 3],
    merksatz: 'Der Schlüssel Reinigung öffnet Haustür, Keller und Büro. In die Werkstatt kommt man damit nicht.',
  },
];

export function MusterAnlage({ kompakt = false, className }: { kompakt?: boolean; className?: string }) {
  const plan = (
    <div className="min-w-0 lg:col-span-7">
      {kompakt && <p className="mb-4 max-w-measure text-small leading-relaxed text-foreground-muted">{MUSTER_TEXT}</p>}
      <SchliessplanTabelle
        tueren={MUSTER_TUEREN}
        schluessel={MUSTER_SCHLUESSEL}
        beschriftung="Beispiel für einen Schließplan: welcher Schlüssel welche Tür öffnet"
        // Am Telefon bis an den Bildschirmrand (Hülle `shell`, px-rand): So passen die Namen der Schlüssel in die Spalten.
        className="-mx-rand rounded-none border-x-0 sm:mx-0 sm:rounded-feld sm:border-x"
      />
      <p className="mt-2 text-caption text-foreground-muted">Erfundenes Beispiel</p>
    </div>
  );
  if (kompakt) return <div className={className}>{plan}</div>;
  return (
    <div className={cn('grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-gutter', className)}>
      {plan}
      <dl className="border-t border-border lg:col-span-5">
        {MUSTER_SCHLUESSEL.map((s) => (
          <div key={s.name} className="border-b border-border py-4">
            <dt className="text-small font-semibold text-foreground">{s.name}</dt>
            <dd className="mt-1 text-small leading-relaxed text-foreground-muted">{s.merksatz}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
