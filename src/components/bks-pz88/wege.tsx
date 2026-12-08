import type { ReactNode } from 'react';

import { SystemWege, type SystemWeg } from '@/components/zylindersystem/wege';

/*
 * Die zwei Bestellwege für BKS PZ 88 (Paket B28-PZ88-01) als große Schaltflächen mit dem Unterschied in
 * einem Satz und dem Beispiel des Briefings. Auf der Übersicht `/bks-pz-88` mit Schema, auf der Seite
 * der gleichschließenden Zylinder kompakt. Ohne Preise und ohne Daten: Die Seite rechnet nichts.
 */

const WEGE: readonly SystemWeg[] = [
  {
    art: 'einzel',
    nummer: 'Weg 1',
    titel: 'Einzelschließung',
    satz: 'Jeder Zylinder hat seine eigene Schließung. Zusatzschlüssel gehören zum jeweiligen Zylinder.',
    beispiel: 'Beispiel: Die Bürotür öffnet nicht mit dem Kellerschlüssel.',
    knopf: 'Einzelschließung zusammenstellen',
    href: '/bks-pz-88/einzelschliessung',
  },
  {
    art: 'sperr',
    nummer: 'Weg 2',
    titel: 'Sperrschließung',
    satz:
      'Mehrere Zylinder einer Gruppe schließen mit demselben Schlüssel. Zusatzschlüssel gehören zur Gruppe; mehrere getrennte Gruppen sind möglich.',
    beispiel: 'Beispiel: Haustür, Garage und Nebentür mit einem Schlüssel.',
    knopf: 'Sperrschließung zusammenstellen',
    href: '/bks-pz-88/sperrschliessung',
  },
];

export function Pz88Wege({ mitSchema = false, preis, className }: { mitSchema?: boolean; preis?: ReactNode; className?: string }) {
  return <SystemWege wege={WEGE} mitSchema={mitSchema} preis={preis} className={className} />;
}
