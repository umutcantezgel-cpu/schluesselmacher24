'use client';

import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';
import { useCartStore } from '@/lib/store/cart';
import type { InfoHint } from '@/lib/types';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import { useSystemAbschluss } from '@/components/zylindersystem/abschluss';
import type { SystemAnsicht } from '@/components/zylindersystem/ablauf';
import { SystemEinzelKonfigurator } from '@/components/zylindersystem/einzel-konfigurator';
import type { Sonderanfrage } from '@/components/zylindersystem/mengen-dialog';

/*
 * Konfigurator ABUS Magtec.1500 Einzelschließung (Paket B28-MAGTEC-01): gleiche Bedienung wie BKS PZ 88
 * (gemeinsamer Konfigurator der Zylindersysteme). Jeder Zylinder hat seine eigene Schließung mit drei
 * enthaltenen Schlüsseln. Am Ende der Warenkorb, bei verkürzten Zylindern, Sondermaßen oder Preisen in
 * Abstimmung die kostenlose Anfrage.
 */

const ANSICHT: SystemAnsicht = {
  flowId: 'abus-magtec-einzel',
  seite: {
    titel: 'Einzelschließung: jeder Zylinder für sich',
    text: 'Die Bürotür öffnet nicht mit dem Kellerschlüssel. Sollen mehrere Türen mit demselben Schlüssel schließen, wählen Sie die Sperrschließung.',
    href: '/abus-magtec/sperrschliessung',
    linkText: 'Zur Sperrschließung',
  },
  messhilfeHref: '/abus-magtec#messen',
  zurueck: { href: '/abus-magtec', label: 'Zurück zu ABUS Magtec.1500' },
};

export interface MagtecEinzelKonfiguratorProps {
  daten: AbusMagtecDaten;
  /** Erklärung zum Messen aus dem Zylinderkatalog. */
  messhilfe: InfoHint;
  hilfe?: HilfeKontakt;
  sonderanfrage?: Sonderanfrage;
}

export function MagtecEinzelKonfigurator(props: MagtecEinzelKonfiguratorProps) {
  const abschluss = useSystemAbschluss(useCartStore((state) => state.addMagtec));
  return <SystemEinzelKonfigurator {...props} ansicht={ANSICHT} abschluss={abschluss} />;
}
