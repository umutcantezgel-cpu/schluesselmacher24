import { belegAnker, datumDeutsch, hostname, type NummerierterBeleg } from '@/lib/lokal/belege';

/*
 * Belege eines Großstadt-Hubs: Verweise hinter jeder Aussage und die Quellenliste am Seitenende. Die Verweise sind
 * eigene Ziele von mindestens 24 × 24 px (WCAG 2.5.8), der zugängliche Name nennt Nummer und Titel der Quelle.
 */

export function BelegVerweise({ ids, belege }: { ids: readonly string[]; belege: ReadonlyMap<string, NummerierterBeleg> }) {
  const eintraege = [...new Set(ids)].flatMap((id) => {
    const beleg = belege.get(id);
    return beleg ? [beleg] : [];
  });
  if (eintraege.length === 0) return null;
  return (
    <span className="ml-1 inline-flex flex-wrap gap-1 align-baseline">
      {eintraege
        .sort((a, b) => a.nummer - b.nummer)
        .map((beleg) => (
          <a
            key={beleg.id}
            href={`#${belegAnker(beleg.id)}`}
            aria-label={`Quelle ${beleg.nummer}: ${beleg.titel}`}
            className="inline-flex min-h-6 min-w-6 items-center justify-center rounded-sm border border-border px-1 text-caption font-semibold tabular-nums text-foreground-muted no-underline transition-colors duration-quick hover:border-accent hover:text-accent"
          >
            {beleg.nummer}
          </a>
        ))}
    </span>
  );
}

export function BelegListe({ belege }: { belege: readonly NummerierterBeleg[] }) {
  return (
    <ol className="border-t border-border">
      {belege.map((beleg) => (
        <li key={beleg.id} id={belegAnker(beleg.id)} className="flex scroll-mt-28 gap-4 border-b border-border py-4">
          <span aria-hidden className="w-6 shrink-0 text-caption font-semibold tabular-nums text-foreground-muted">
            {beleg.nummer}
          </span>
          <div className="min-w-0 text-small text-foreground-muted">
            <span className="sr-only">Quelle {beleg.nummer}: </span>
            <a href={beleg.url} rel="noopener noreferrer" className="font-semibold text-foreground underline [overflow-wrap:anywhere]">
              {beleg.titel}
            </a>
            <p className="mt-1 [overflow-wrap:anywhere]">
              {beleg.herausgeber}
              {beleg.stand ? `. ${beleg.stand}` : ''}. Nachgelesen am {datumDeutsch(beleg.abgerufen)} auf {hostname(beleg.url)}.
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
