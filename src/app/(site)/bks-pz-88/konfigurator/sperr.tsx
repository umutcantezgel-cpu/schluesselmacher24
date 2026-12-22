'use client';

import type { BksPz88Daten } from '@/lib/bks-pz88/typen';
import { useCartStore } from '@/lib/store/cart';
import type { InfoHint } from '@/lib/types';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import { useSystemAbschluss } from '@/components/zylindersystem/abschluss';
import type { SystemAnsicht } from '@/components/zylindersystem/ablauf';
import { SystemGruppenKonfigurator } from '@/components/zylindersystem/gruppen-konfigurator';
import type { Sonderanfrage } from '@/components/zylindersystem/mengen-dialog';

/*
 * Konfigurator BKS PZ 88 Gleichschließung (Paket B28-PZ88-01, Name seit REQ-22): Alle Zylinder einer Zusammenstellung
 * schließen mit denselben Schlüsseln, ohne Sicherungskarte. Zwei Schritte: Zylinder zusammenstellen, dann die
 * vollständige Übersicht und erst danach „In den Warenkorb“. Die Kennung „sperr“ bleibt für alte Vorgänge.
 */

const ANSICHT: SystemAnsicht = {
  flowId: 'bks-pz88-sperr',
  seite: {
    titel: 'Gleichschließung: ein Schlüssel für alle Türen',
    text: 'Haustür, Garage und Nebentür mit einem Schlüssel. Soll jede Tür ihren eigenen Schlüssel haben, wählen Sie die Einzelschließung.',
    href: '/bks-pz-88/einzelschliessung',
    linkText: 'Zur Einzelschließung',
  },
  messhilfeHref: '/bks-pz-88#messen',
  zurueck: { href: '/bks-pz-88', label: 'Zurück zu BKS PZ 88' },
};

export interface SperrKonfiguratorProps {
  daten: BksPz88Daten;
  /** Erklärung zum Messen aus dem Zylinderkatalog. */
  messhilfe: InfoHint;
  hilfe?: HilfeKontakt;
  sonderanfrage?: Sonderanfrage;
}

export function SperrKonfigurator(props: SperrKonfiguratorProps) {
  const abschluss = useSystemAbschluss(useCartStore((state) => state.addPz88));
  return <SystemGruppenKonfigurator {...props} ansicht={ANSICHT} abschluss={abschluss} />;
}
