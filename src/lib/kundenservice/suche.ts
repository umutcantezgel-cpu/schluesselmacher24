import type { ZusatzEintrag } from '@/lib/suche';

import { alleFragen, kundenserviceFragen, type FragenEinstellungen, type FragenOptionen } from './fragen';
import { KUNDENSERVICE_SEITEN, kundenservicePfad } from './seiten';

/**
 * Einträge des Kundenservice für die Seitensuche (M1-T04): die acht Unterseiten und jede häufige Frage mit Anker. Die
 * Übersicht steht schon über das Menü im Index. Fragen kommen aus denselben Einstellungen wie die Seite, also entfallen
 * hier dieselben Antworten, sobald der Inhaber eine eigene Fassung der AGB hinterlegt.
 */
export function kundenserviceSuchEintraege(settings: FragenEinstellungen, optionen: FragenOptionen): ZusatzEintrag[] {
  return [
    ...KUNDENSERVICE_SEITEN.map(
      (seite): ZusatzEintrag => ({ titel: seite.titel, bereich: 'Fragen', href: kundenservicePfad(seite.slug), zusatz: [seite.kurz], hinweis: 'Kundenservice' }),
    ),
    ...alleFragen(kundenserviceFragen(settings, optionen)).map(
      (frage): ZusatzEintrag => ({
        titel: frage.frage,
        bereich: 'Fragen',
        href: `${kundenservicePfad('haeufige-fragen')}#frage-${frage.id}`,
        zusatz: [],
        hinweis: 'Häufige Fragen',
      }),
    ),
  ];
}
