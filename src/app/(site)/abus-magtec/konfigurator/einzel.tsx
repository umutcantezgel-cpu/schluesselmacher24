'use client';

import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';
import type { InfoHint } from '@/lib/types';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import { SystemEinzelKonfigurator, type SystemAnsicht } from '@/components/zylindersystem/einzel-konfigurator';

import { useMagtecAbschluss } from './abschluss';

/*
 * Konfigurator ABUS Magtec.1500 Einzelschließung (Paket B28-MAGTEC-01): gleiche Bedienung wie BKS PZ 88
 * (gemeinsamer Konfigurator der Zylindersysteme). Jeder Zylinder hat seine eigene Schließung mit drei
 * enthaltenen Schlüsseln. Am Ende Warenkorb oder, solange die Preise in Abstimmung sind, die Anfrage.
 */

const ANSICHT: SystemAnsicht = {
  flowId: 'abus-magtec-einzel',
  seite: {
    titel: 'Einzelschließung: jeder Zylinder für sich',
    text: 'Die Bürotür öffnet nicht mit dem Kellerschlüssel. Sollen mehrere Türen mit demselben Schlüssel schließen, wählen Sie die gleichschließende Gruppe.',
    href: '/abus-magtec/gleichschliessend',
    linkText: 'Zur gleichschließenden Gruppe',
  },
  messhilfeHref: '/abus-magtec#messen',
  zurueck: { href: '/abus-magtec', label: 'Zurück zu ABUS Magtec.1500' },
};

export interface MagtecEinzelKonfiguratorProps {
  daten: AbusMagtecDaten;
  /** Erklärung zum Messen aus dem Zylinderkatalog. */
  messhilfe: InfoHint;
  hilfe?: HilfeKontakt;
}

export function MagtecEinzelKonfigurator({ daten, messhilfe, hilfe }: MagtecEinzelKonfiguratorProps) {
  const abschluss = useMagtecAbschluss(daten);
  return <SystemEinzelKonfigurator daten={daten} messhilfe={messhilfe} hilfe={hilfe} ansicht={ANSICHT} abschluss={abschluss} />;
}
