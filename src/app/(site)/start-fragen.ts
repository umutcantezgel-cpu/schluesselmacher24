import type { AccordionItem } from '@/components/ui/accordion';
import { getPageContent } from '@/lib/data';
import { erreichbarkeit, erreichbarkeitSatz } from '@/lib/erreichbarkeit';
import type { Settings } from '@/lib/types';

import { AUTOSCHLUESSEL_FAQ } from './autoschluessel/faq';
import { GLEICHSCHLIESSUNG_FAQ } from './gleichschliessende-zylinder/faq';
import { SCHLIESSANLAGEN_FAQ } from './schliessanlagen/faq';

/*
 * Häufige Fragen der Startseite (Dokument 08, Abschnitt 15). Die Startseite schreibt keine eigenen
 * Antworten: Sie zeigt fünf vorhandene Fragen der Leistungsseiten wörtlich, so wie die jeweilige
 * Seite sie gerade zeigt (gepflegte Fragen der Datenschicht, sonst die Fragen aus der Quelldatei).
 * Fehlt eine Frage dort, entfällt sie hier. Die sechste Antwort ist die Erreichbarkeit im Wortlaut
 * der Einstellungen (R9). Keine FAQPage-Strukturdaten auf der Startseite.
 */

const ERSATZ = {
  autoschluessel: AUTOSCHLUESSEL_FAQ,
  'gleichschliessende-zylinder': GLEICHSCHLIESSUNG_FAQ,
  schliessanlagen: SCHLIESSANLAGEN_FAQ,
} as const satisfies Record<string, AccordionItem[]>;

type QuellRoute = keyof typeof ERSATZ;

/** Auswahl in fester Reihenfolge: Route der Leistungsseite und Fragetext im Wortlaut. */
export const STARTSEITEN_AUSWAHL: { route: QuellRoute; frage: string }[] = [
  { route: 'autoschluessel', frage: 'Was kostet ein neuer Autoschlüssel?' },
  { route: 'autoschluessel', frage: 'Muss mein Fahrzeug für einen neuen Autoschlüssel vor Ort sein?' },
  { route: 'gleichschliessende-zylinder', frage: 'Was bedeutet „gleichschließend“ genau?' },
  { route: 'schliessanlagen', frage: 'Was ist der Unterschied zwischen einer Gleichschließung und einer Schließanlage?' },
  { route: 'schliessanlagen', frage: 'Wer darf Nachschlüssel bestellen?' },
];

export const ERREICHBARKEIT_FRAGE = 'Wann erreiche ich Sie?';

/** Wählt aus den Fragen je Leistungsseite die fünf Startseiten-Fragen und hängt die Erreichbarkeit an. */
export function fragenAuswahl(
  listen: Record<QuellRoute, AccordionItem[]>,
  settings: Pick<Settings, 'reachability'>,
): AccordionItem[] {
  const gewaehlt = STARTSEITEN_AUSWAHL.flatMap(({ route, frage }) => {
    const treffer = listen[route].find((eintrag) => eintrag.question.trim() === frage);
    return treffer ? [treffer] : [];
  });
  return [...gewaehlt, { question: ERREICHBARKEIT_FRAGE, answer: erreichbarkeitSatz(erreichbarkeit(settings)) }];
}

/** Liest je Leistungsseite die Fragen, die sie zeigt, und wählt daraus die Fragen der Startseite. */
export async function startseitenFragen(settings: Pick<Settings, 'reachability'>): Promise<AccordionItem[]> {
  const routen = Object.keys(ERSATZ) as QuellRoute[];
  const eintraege = await Promise.all(
    routen.map(async (route) => {
      const seite = await getPageContent(route);
      return [route, seite?.faq?.length ? seite.faq : ERSATZ[route]] as const;
    }),
  );
  return fragenAuswahl(Object.fromEntries(eintraege) as Record<QuellRoute, AccordionItem[]>, settings);
}
