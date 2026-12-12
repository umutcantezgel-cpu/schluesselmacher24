/*
 * Nummerierung der Belege eines Hubs in der Reihenfolge, in der die Seite sie zeigt (Gewichtung der Stadt), damit die
 * Verweise im Text von 1 an aufsteigen. Reine Funktionen, nur relative Importe.
 */

import type { Beleg, HubAbschnitt, StadtHub } from './typen';

/** Belege eines Abschnitts in Anzeigereihenfolge (Einleitung, dann Tabellen und Listen). */
export function belegeImAbschnitt(hub: StadtHub, abschnitt: HubAbschnitt): string[] {
  switch (abschnitt) {
    case 'leistungen':
      return [];
    case 'bestaende':
      return hub.bestaende.eintraege.flatMap((eintrag) => eintrag.belege);
    case 'brandschutz':
      return [
        ...hub.brandschutz.einleitung.flatMap((aussage) => aussage.belege),
        ...hub.brandschutz.zustaendigkeiten.flatMap((zustaendigkeit) => zustaendigkeit.belege),
      ];
    case 'rettungswege':
      return [...hub.rettungswege.regeln.flatMap((regel) => regel.belege), ...hub.rettungswege.denkmal.flatMap((aussage) => aussage.belege)];
    case 'versand':
      return hub.versand.aussagen.flatMap((aussage) => aussage.belege);
    case 'umland':
      return hub.umland.aussagen.flatMap((aussage) => aussage.belege);
  }
}

export interface NummerierterBeleg extends Beleg {
  nummer: number;
}

/** Belege mit fortlaufender Nummer nach erstem Auftreten; nicht verwendete Belege hängen hinten an (die Prüfung meldet sie). */
export function belegeNummeriert(hub: StadtHub): NummerierterBeleg[] {
  const reihenfolge: string[] = [];
  for (const abschnitt of hub.gewichtung) {
    for (const id of belegeImAbschnitt(hub, abschnitt)) {
      if (!reihenfolge.includes(id)) reihenfolge.push(id);
    }
  }
  for (const beleg of hub.belege) {
    if (!reihenfolge.includes(beleg.id)) reihenfolge.push(beleg.id);
  }
  return reihenfolge.flatMap((id, index) => {
    const beleg = hub.belege.find((eintrag) => eintrag.id === id);
    return beleg ? [{ ...beleg, nummer: index + 1 }] : [];
  });
}

/** Anker eines Belegs in der Quellenliste. */
export function belegAnker(id: string): string {
  return `beleg-${id}`;
}

/** ISO-Datum als deutsches Datum („2026-12-12“ zu „12.12.2026“); anderes bleibt, wie es ist. */
export function datumDeutsch(iso: string): string {
  const treffer = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return treffer ? `${treffer[3]}.${treffer[2]}.${treffer[1]}` : iso;
}

/** Hostname einer Adresse für die Anzeige („www.stadt-koeln.de“); ohne gültige Adresse die Adresse selbst. */
export function hostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}
