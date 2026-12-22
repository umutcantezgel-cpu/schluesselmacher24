'use client';

import type { BksPz88Daten } from '@/lib/bks-pz88/typen';
import { useCartStore } from '@/lib/store/cart';
import type { InfoHint } from '@/lib/types';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import { useSystemAbschluss } from '@/components/zylindersystem/abschluss';
import type { SystemAnsicht } from '@/components/zylindersystem/ablauf';
import { SystemEinzelKonfigurator } from '@/components/zylindersystem/einzel-konfigurator';
import type { Sonderanfrage } from '@/components/zylindersystem/mengen-dialog';

/*
 * Konfigurator BKS PZ 88 Einzelschließung (Paket B28-PZ88-01): Jeder Zylinder hat seine eigene Schließung,
 * die Schlüssel gehören zum jeweiligen Zylinder. Zwei Schritte: Zylinder zusammenstellen, dann die
 * vollständige Übersicht und erst danach „In den Warenkorb“, bei einem Sondermaß die kostenlose Anfrage. Seit
 * B28-MAGTEC-01 teilt PZ 88 den Konfigurator mit den übrigen Zylindersystemen (`src/components/zylindersystem`);
 * hier steht nur, was PZ 88 eigen ist.
 */

const ANSICHT: SystemAnsicht = {
  flowId: 'bks-pz88-einzel',
  seite: {
    titel: 'Einzelschließung: jeder Zylinder für sich',
    text: 'Die Bürotür öffnet nicht mit dem Kellerschlüssel. Sollen mehrere Türen mit demselben Schlüssel schließen, wählen Sie die Gleichschließung.',
    href: '/bks-pz-88/gleichschliessend',
    linkText: 'Zur Gleichschließung',
  },
  messhilfeHref: '/bks-pz-88#messen',
  zurueck: { href: '/bks-pz-88', label: 'Zurück zu BKS PZ 88' },
};

export interface EinzelKonfiguratorProps {
  daten: BksPz88Daten;
  /** Erklärung zum Messen aus dem Zylinderkatalog. */
  messhilfe: InfoHint;
  hilfe?: HilfeKontakt;
  sonderanfrage?: Sonderanfrage;
}

export function EinzelKonfigurator(props: EinzelKonfiguratorProps) {
  const abschluss = useSystemAbschluss(useCartStore((state) => state.addPz88));
  return <SystemEinzelKonfigurator {...props} ansicht={ANSICHT} abschluss={abschluss} />;
}
