import type { ZusatzEintrag } from '@/lib/suche';

import { lexikon, lexikonAnker } from './lexikon';
import { normAnker, normen, normTitel } from './normen';
import { PORTAL_BEREICHE, PORTAL_PFAD } from './seiten';

/**
 * Einträge des Informationsportals für die Seitensuche (M1-T04): die Übersicht, die eigenen Bereiche, jeder
 * Lexikonbegriff und jede Norm mit Anker. Gesucht wird in Titel, gleichbedeutenden Begriffen und Kurztext, nicht im
 * ganzen Erklärtext, damit allgemeine Wörter wie „Zylinder“ die Vorschläge nicht mit Lexikoneinträgen füllen.
 */
export function portalSuchEintraege(): ZusatzEintrag[] {
  return [
    { titel: 'Informationsportal', bereich: 'Ratgeber', href: PORTAL_PFAD, zusatz: ['Ratgeber', 'Anleitungen', 'Lexikon', 'Normen'], hinweis: 'Übersicht' },
    ...PORTAL_BEREICHE.filter((bereich) => bereich.eigen).map(
      (bereich): ZusatzEintrag => ({ titel: bereich.titel, bereich: 'Ratgeber', href: bereich.href, zusatz: [bereich.kurz], hinweis: 'Informationsportal' }),
    ),
    ...lexikon().map(
      (eintrag): ZusatzEintrag => ({
        titel: eintrag.begriff,
        bereich: 'Ratgeber',
        href: `${PORTAL_PFAD}/lexikon#${lexikonAnker(eintrag.id)}`,
        zusatz: eintrag.auch ?? [],
        hinweis: 'Lexikon',
      }),
    ),
    ...normen().map(
      (eintrag): ZusatzEintrag => ({
        titel: eintrag.kennung,
        bereich: 'Ratgeber',
        href: `${PORTAL_PFAD}/normen#${normAnker(eintrag.id)}`,
        zusatz: [eintrag.kurz, normTitel(eintrag)],
        hinweis: eintrag.art === 'regel' ? 'Regel' : 'Norm',
      }),
    ),
  ];
}
