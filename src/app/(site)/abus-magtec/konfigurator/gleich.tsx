'use client';

import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';
import type { InfoHint } from '@/lib/types';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import type { SystemAnsicht } from '@/components/zylindersystem/einzel-konfigurator';
import { SystemGruppenKonfigurator } from '@/components/zylindersystem/gruppen-konfigurator';

import { useMagtecAbschluss } from './abschluss';

/*
 * Konfigurator ABUS Magtec.1500 gleichschließend (Paket B28-MAGTEC-01): gleiche Bedienung wie die
 * Sperrschließung bei BKS PZ 88. Je bestelltem Zylinder sind drei Schlüssel enthalten, alle für die Gruppe
 * passend; mehrere getrennte Gruppen sind möglich. Am Ende Warenkorb oder, solange die Preise in
 * Abstimmung sind, die kostenlose Anfrage.
 */

const ANSICHT: SystemAnsicht = {
  flowId: 'abus-magtec-gleich',
  seite: {
    titel: 'Gleichschließend: ein Schlüssel je Gruppe',
    text: 'Haustür, Garage und Nebentür mit einem Schlüssel. Soll jede Tür ihren eigenen Schlüssel haben, wählen Sie die Einzelschließung.',
    href: '/abus-magtec/einzelschliessung',
    linkText: 'Zur Einzelschließung',
  },
  messhilfeHref: '/abus-magtec#messen',
  zurueck: { href: '/abus-magtec', label: 'Zurück zu ABUS Magtec.1500' },
};

export interface MagtecGleichKonfiguratorProps {
  daten: AbusMagtecDaten;
  /** Erklärung zum Messen aus dem Zylinderkatalog. */
  messhilfe: InfoHint;
  hilfe?: HilfeKontakt;
}

export function MagtecGleichKonfigurator({ daten, messhilfe, hilfe }: MagtecGleichKonfiguratorProps) {
  const abschluss = useMagtecAbschluss(daten);
  return <SystemGruppenKonfigurator daten={daten} messhilfe={messhilfe} hilfe={hilfe} ansicht={ANSICHT} abschluss={abschluss} />;
}
