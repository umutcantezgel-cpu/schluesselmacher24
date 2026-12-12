import 'server-only';

import { AUTOSCHLUESSEL_FAQ } from '@/app/(site)/autoschluessel/faq';
import { GLEICHSCHLIESSUNG_FAQ } from '@/app/(site)/gleichschliessende-zylinder/faq';
import { SCHLIESSANLAGEN_FAQ } from '@/app/(site)/schliessanlagen/faq';
import { getPageContent } from '@/lib/data';

import type { SeitenFragen } from './wissen';

/*
 * Häufige Fragen der Wegseiten für das Gedächtnis des KI-Beraters (A-141). Dieselbe Wahl wie in den Seiten:
 * gepflegte Fragen aus der Datenschicht, sonst die Vorgabe der Seite (`page?.faq?.length ? page.faq : …`).
 */
const SEITEN = [
  { route: 'autoschluessel', titel: 'Autoschlüssel', anker: 'fragen-titel', vorgabe: AUTOSCHLUESSEL_FAQ },
  { route: 'gleichschliessende-zylinder', titel: 'Gleichschließende Zylinder', anker: 'fragen-titel', vorgabe: GLEICHSCHLIESSUNG_FAQ },
  { route: 'schliessanlagen', titel: 'Schließanlagen', anker: 'fragen-titel', vorgabe: SCHLIESSANLAGEN_FAQ },
] as const;

export async function seitenfragen(): Promise<SeitenFragen[]> {
  return Promise.all(
    SEITEN.map(async ({ vorgabe, ...seite }) => {
      const page = await getPageContent(seite.route);
      return { ...seite, fragen: page?.faq?.length ? page.faq : vorgabe };
    }),
  );
}
