import type { ReactNode } from 'react';

import { SystemWege, type SystemWeg } from '@/components/zylindersystem/wege';
import { PZ88_POSITION } from '@/lib/bks-pz88/kern';

/*
 * BKS PZ 88: Einzelschließung oder Gleichschließung (Paket B28-PZ88-01) als große Schaltflächen mit dem Unterschied
 * in einem Satz und dem Beispiel des Briefings. „Sperrschließung“ heißt nur das System mit Sicherungskarte (ABUS
 * Magtec, REQ-22). Ohne Preise und ohne Daten: Die Seite rechnet nichts.
 */

const WEGE: readonly SystemWeg[] = [
  {
    art: 'einzel',
    titel: 'Jede Tür mit eigenem Schlüssel',
    satz: 'Einzelschließung: Jeder Zylinder hat seine eigene Schließung.',
    beispiel: 'Beispiel: Die Bürotür öffnet nicht mit dem Kellerschlüssel.',
    knopf: 'Einzelschließung zusammenstellen',
    href: PZ88_POSITION.einzel.konfigurator,
  },
  {
    art: 'sperr',
    titel: 'Mehrere Türen mit einem Schlüssel',
    satz: 'Gleichschließung: Alle Zylinder dieser Zusammenstellung schließen mit demselben Schlüssel. Ohne Sicherungskarte.',
    beispiel: 'Beispiel: Haustür, Garage und Nebentür mit einem Schlüssel.',
    knopf: 'Gleichschließung zusammenstellen',
    href: PZ88_POSITION.sperr.konfigurator,
  },
];

export function Pz88Wege({ mitSchema = false, preis, className }: { mitSchema?: boolean; preis?: ReactNode; className?: string }) {
  return <SystemWege wege={WEGE} mitSchema={mitSchema} gruppenWort="Gleichschließung" preis={preis} className={className} />;
}
