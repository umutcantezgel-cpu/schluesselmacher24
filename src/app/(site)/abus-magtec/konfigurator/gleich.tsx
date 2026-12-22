'use client';

import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';
import { useCartStore } from '@/lib/store/cart';
import type { InfoHint } from '@/lib/types';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import { useSystemAbschluss } from '@/components/zylindersystem/abschluss';
import type { SystemAnsicht } from '@/components/zylindersystem/ablauf';
import { SystemGruppenKonfigurator } from '@/components/zylindersystem/gruppen-konfigurator';
import type { Sonderanfrage } from '@/components/zylindersystem/mengen-dialog';

/*
 * Konfigurator ABUS Magtec.1500 Sperrschließung (Paket B28-MAGTEC-01, Name seit REQ-22): gleiche Bedienung wie die
 * Gleichschließung bei BKS PZ 88, dazu gehört eine Sicherungskarte. Je bestelltem Zylinder sind drei Schlüssel
 * enthalten, alle passen zu allen Zylindern. Am Ende der Warenkorb, bei verkürzten Zylindern, Sondermaßen oder
 * Preisen in Abstimmung die kostenlose Anfrage. Die Kennung „gleich“ bleibt für alte Vorgänge.
 */

const ANSICHT: SystemAnsicht = {
  flowId: 'abus-magtec-gleich',
  seite: {
    titel: 'Sperrschließung: ein Schlüssel für alle Türen',
    text: 'Haustür, Garage und Nebentür mit einem Schlüssel, dazu eine Sicherungskarte. Soll jede Tür ihren eigenen Schlüssel haben, wählen Sie die Einzelschließung.',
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
  sonderanfrage?: Sonderanfrage;
}

export function MagtecGleichKonfigurator(props: MagtecGleichKonfiguratorProps) {
  const abschluss = useSystemAbschluss(useCartStore((state) => state.addMagtec));
  return <SystemGruppenKonfigurator {...props} ansicht={ANSICHT} abschluss={abschluss} />;
}
