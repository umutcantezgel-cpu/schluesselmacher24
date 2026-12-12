import 'server-only';

import { AUTOSCHLUESSEL_FAQ } from '@/app/(site)/autoschluessel/faq';
import { GLEICHSCHLIESSUNG_FAQ } from '@/app/(site)/gleichschliessende-zylinder/faq';
import { SCHLIESSANLAGEN_FAQ } from '@/app/(site)/schliessanlagen/faq';
import { SERVICE_FAQ } from '@/app/(site)/service-und-termin/faq';
import { magtecFakten, magtecFragen } from '@/lib/abus-magtec/fragen';
import { getAbusMagtec, getPageContent } from '@/lib/data';
import { enthaeltPlatzhalter, istPlatzhalter } from '@/lib/platzhalter';

import { SEITEN_MIT_EINLEITUNG } from './seiten';
import type { SeitenEinleitung, SeitenFragen } from './wissen';

/*
 * Häufige Fragen der Wegseiten für das Gedächtnis des KI-Beraters (A-141). Dieselbe Wahl wie in den Seiten:
 * gepflegte Fragen aus der Datenschicht, sonst die Vorgabe der Seite (`page?.faq?.length ? page.faq : …`).
 * Seiten mit festen Fragen (`fest`) zeigen immer ihre Vorgabe, unabhängig von der Datenschicht.
 */
const SEITEN = [
  { route: 'autoschluessel', titel: 'Autoschlüssel', anker: 'fragen-titel', vorgabe: AUTOSCHLUESSEL_FAQ },
  { route: 'gleichschliessende-zylinder', titel: 'Gleichschließende Zylinder', anker: 'fragen-titel', vorgabe: GLEICHSCHLIESSUNG_FAQ },
  { route: 'schliessanlagen', titel: 'Schließanlagen', anker: 'fragen-titel', vorgabe: SCHLIESSANLAGEN_FAQ },
  { route: 'service-und-termin', titel: 'Service und Termin', anker: 'fragen-titel', vorgabe: SERVICE_FAQ, fest: true },
] as const;

const MAGTEC = { route: 'abus-magtec', titel: 'ABUS Magtec.1500', anker: 'fragen-titel' } as const;

export async function seitenfragen(): Promise<SeitenFragen[]> {
  const [seiten, magtecSeite, magtec] = await Promise.all([
    Promise.all(
      SEITEN.map(async (eintrag) => {
        const { vorgabe, route, titel, anker } = eintrag;
        if ('fest' in eintrag) return { route, titel, anker, fragen: vorgabe };
        const page = await getPageContent(route);
        return { route, titel, anker, fragen: page?.faq?.length ? page.faq : vorgabe };
      }),
    ),
    getPageContent(MAGTEC.route),
    getAbusMagtec(),
  ]);
  // Wie die Seite: gepflegte Fragen, sonst die Fragen aus den Magtec-Daten mit den Preisen der Seite.
  return [...seiten, { ...MAGTEC, fragen: magtecSeite?.faq?.length ? magtecSeite.faq : magtecFragen(magtec) }];
}

function zeigbar(text: string | null | undefined): text is string {
  return Boolean(text?.trim()) && !istPlatzhalter(text) && !enthaeltPlatzhalter(text);
}

/** Überschrift, Unterzeile und Einleitung der Seiten aus `SEITEN_MIT_EINLEITUNG`, dazu die Eckdaten von ABUS Magtec. */
export async function seiteneinleitungen(): Promise<SeitenEinleitung[]> {
  const [seiten, magtecSeite, magtec] = await Promise.all([
    Promise.all(
      SEITEN_MIT_EINLEITUNG.map(async ({ route, felder }): Promise<SeitenEinleitung | null> => {
        const page = await getPageContent(route);
        if (!page || !zeigbar(page.headline)) return null;
        return { route, titel: page.headline, texte: felder.map((feld) => page[feld]).filter(zeigbar) };
      }),
    ),
    getPageContent(MAGTEC.route),
    getAbusMagtec(),
  ]);
  const magtecTitel = magtecSeite?.headline ?? `${MAGTEC.titel}: Einzelschließung oder gleichschließend`;
  return [
    ...seiten.filter((seite): seite is SeitenEinleitung => seite !== null),
    {
      route: MAGTEC.route,
      titel: magtecTitel,
      texte: [`${magtec.angebot}.`, ...magtecFakten(magtec).map(({ label, value }) => `${label}: ${value}.`)],
    },
  ];
}
