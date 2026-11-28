'use client';

import { useRouter } from 'next/navigation';

import type { BksPz88Daten } from '@/lib/bks-pz88/typen';
import { useCartStore } from '@/lib/store/cart';
import type { InfoHint } from '@/lib/types';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import { SystemEinzelKonfigurator, type SystemAnsicht } from '@/components/zylindersystem/einzel-konfigurator';

/*
 * Konfigurator BKS PZ 88 Einzelschließung (Paket B28-PZ88-01): Jeder Zylinder hat seine eigene Schließung,
 * die Schlüssel gehören zum jeweiligen Zylinder. Zwei Schritte: Zylinder zusammenstellen, dann die
 * vollständige Übersicht und erst danach „In den Warenkorb“. Seit B28-MAGTEC-01 teilt PZ 88 den
 * Konfigurator mit den übrigen Zylindersystemen (`src/components/zylindersystem`); hier steht nur, was
 * PZ 88 eigen ist.
 */

const ANSICHT: SystemAnsicht = {
  flowId: 'bks-pz88-einzel',
  seite: {
    titel: 'Einzelschließung: jeder Zylinder für sich',
    text: 'Die Bürotür öffnet nicht mit dem Kellerschlüssel. Sollen mehrere Türen mit demselben Schlüssel schließen, wählen Sie die Sperrschließung.',
    href: '/bks-pz-88/sperrschliessung',
    linkText: 'Zur Sperrschließung',
  },
  messhilfeHref: '/bks-pz-88#messen',
  zurueck: { href: '/bks-pz-88', label: 'Zurück zu BKS PZ 88' },
};

export interface EinzelKonfiguratorProps {
  daten: BksPz88Daten;
  /** Erklärung zum Messen aus dem Zylinderkatalog. */
  messhilfe: InfoHint;
  hilfe?: HilfeKontakt;
}

export function EinzelKonfigurator({ daten, messhilfe, hilfe }: EinzelKonfiguratorProps) {
  const router = useRouter();
  const addPz88 = useCartStore((state) => state.addPz88);
  return (
    <SystemEinzelKonfigurator
      daten={daten}
      messhilfe={messhilfe}
      hilfe={hilfe}
      ansicht={ANSICHT}
      abschluss={{
        art: 'warenkorb',
        inDenWarenkorb: (bestellung, summeCents) => {
          addPz88(bestellung, summeCents);
          router.push('/warenkorb');
        },
      }}
    />
  );
}
