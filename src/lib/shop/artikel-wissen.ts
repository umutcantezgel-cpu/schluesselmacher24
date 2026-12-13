import { wissenAus, type WissenZuordnung } from '@/lib/leistungen/wissen';

/*
 * Normen und Fachbegriffe je Festartikel (M2-T02, A-148, A-149). Zugeordnet ist nur, was Name, Beschreibung, Merkmale,
 * Schlagworte oder die Herstellerangaben des Artikels selbst nennen. Eine Norm steht nur dort, wo der Hersteller sie für
 * das Produkt angibt (`content/artikel-herstellerangaben.json`); sonst läse sie sich wie eine Prüfung, die wir nicht
 * belegen (R4). Artikel ohne passenden Eintrag bleiben ohne Abschnitt.
 */
const EN1303 = ['din-en-1303', 'din-18252'];
export const ARTIKEL_WISSEN: Readonly<Record<string, WissenZuordnung>> = {
  'bks-janus8000': { normen: EN1303, begriffe: ['wendeschluessel', 'verschlusssicherheit', 'not-und-gefahrenfunktion'] },
  'bks-helius4000': { normen: EN1303, begriffe: ['wendeschluessel', 'not-und-gefahrenfunktion', 'schliessanlage'] },
  'bks-detect3000': { normen: EN1303, begriffe: ['schliessanlage', 'verschlusssicherheit', 'transponder'] },
  'bks-nuvius': {
    normen: EN1303,
    begriffe: ['wendeschluessel', 'doppelzylinder', 'halbzylinder', 'knaufzylinder', 'not-und-gefahrenfunktion'],
  },
  'bks-pz66': {
    normen: ['din-en-1303'],
    begriffe: ['stiftzuhaltung', 'doppelzylinder', 'halbzylinder', 'knaufzylinder', 'bohrschutz', 'ziehschutz'],
  },
  'abus-ec550': { normen: [], begriffe: ['wendeschluessel'] },
  'abus-ec660': { normen: [], begriffe: ['doppelzylinder', 'sicherungskarte', 'bohrschutz'] },
  // Der Antrieb sitzt auf dem vorhandenen Profilzylinder; der braucht dafür eine Not- und Gefahrenfunktion (Lexikon).
  'abus-hometec-pro-cfa3100': { normen: [], begriffe: ['profilzylinder', 'not-und-gefahrenfunktion'] },
  // App, PIN-Tastatur und Funkschlüssel nennen die Herstellerangaben (A-164). Ohne „Codetastatur“: Der Eintrag nennt
  // 999 Nutzercodes eines Funksystems, dieser Zylinder hat mit Tastatur einen (Gegenprüfung H4b).
  'burg-waechter-secuentry-home-5000-cyl': {
    normen: [],
    begriffe: ['elektronischer-zylinder', 'profilzylinder', 'smartphone-als-schluessel', 'zutrittsmedium'],
  },
  // Fenster-Zusatzsicherung: Der Lexikoneintrag Zusatzschloss beschreibt diese Bauart (A-164).
  'burg-waechter-winsafe-ws-22': { normen: [], begriffe: ['zusatzschloss', 'gleichschliessend'] },
  // Panikschlösser (A-164): Funktion, Fluchttür und Dornmaß nennt der Text selbst. Die Normen stehen schon als
  // Merkmal „laut Hersteller“ auf der Seite; Herstellerangaben je Produkt fehlen dafür, daher hier ohne Normen.
  ...Object.fromEntries(
    ['bks-panikschloss-serie-18', 'bks-panikschloss-serie-19', 'bks-panikschloss-serie-21', 'bks-panikschloss-serie-23'].map((slug) => [
      slug,
      { normen: [], begriffe: ['panikschloss', 'panikfunktion', 'fluchttuer', 'dornmass'] },
    ]),
  ),
  // Fenster-Zusatzschloss und -Zusatzsicherung: Der Lexikoneintrag beschreibt genau diese Bauart (A-164).
  'abus-fts88': { normen: [], begriffe: ['zusatzschloss'] },
  'abus-fts96': { normen: [], begriffe: ['zusatzschloss'] },
};

/** Begriffe eines Artikels; ohne Eintrag `null`. */
export function artikelWissen(slug: string) {
  return wissenAus(ARTIKEL_WISSEN[slug]);
}
