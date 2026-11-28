'use client';

import { useRouter } from 'next/navigation';

import type { BksPz88Daten } from '@/lib/bks-pz88/typen';
import { useCartStore } from '@/lib/store/cart';
import type { InfoHint } from '@/lib/types';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import type { SystemAnsicht } from '@/components/zylindersystem/einzel-konfigurator';
import { SystemGruppenKonfigurator } from '@/components/zylindersystem/gruppen-konfigurator';

/*
 * Konfigurator BKS PZ 88 Sperrschließung (Paket B28-PZ88-01): Zylinder einer Schließgruppe schließen mit
 * denselben Schlüsseln; die Schlüssel zählen einmal je Gruppe. Mehrere getrennte Gruppen sind möglich.
 * Zwei Schritte: Gruppen zusammenstellen, dann die vollständige Übersicht und erst danach „In den Warenkorb“.
 * Seit B28-MAGTEC-01 teilt PZ 88 den Konfigurator mit den übrigen Zylindersystemen.
 */

const ANSICHT: SystemAnsicht = {
  flowId: 'bks-pz88-sperr',
  seite: {
    titel: 'Sperrschließung: ein Schlüssel je Gruppe',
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
}

export function SperrKonfigurator({ daten, messhilfe, hilfe }: SperrKonfiguratorProps) {
  const router = useRouter();
  const addPz88 = useCartStore((state) => state.addPz88);
  return (
    <SystemGruppenKonfigurator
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
