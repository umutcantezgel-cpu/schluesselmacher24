import type { MenueBereich } from '@/components/layout/menue';
import { grossstaedteNachLand } from '@/lib/lokal/grossstaedte';

/**
 * Bereich „Großstädte“ im Menü (L-063): Bundesländer als Kategorien, darin die Städte. „Alle anzeigen“ führt zur
 * Übersicht der Einsatzgebiete. Der Zusatz sagt, was die Seiten bieten, ohne Einsätze vor Ort zu versprechen (R9).
 */
export const GROSSSTAEDTE_BEREICH: MenueBereich = {
  key: 'grossstaedte',
  label: 'Großstädte',
  href: '/standorte',
  zusatz: 'Vorgaben je Stadt, Lieferung per Paket',
  kategorien: grossstaedteNachLand().map(({ land, anker, staedte }) => ({
    key: `grossstaedte-${anker}`,
    label: land,
    links: staedte.map((stadt) => ({ href: `/standorte/${stadt.slug}`, label: stadt.name })),
  })),
};
