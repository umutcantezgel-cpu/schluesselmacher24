import { wissenAus, type WissenZuordnung } from '@/lib/leistungen/wissen';

/*
 * Fachbegriffe je Festartikel (M2-T02, A-148). Zugeordnet ist nur, was Name, Beschreibung, Merkmale oder
 * Schlagworte des Artikels selbst nennen. Normen stehen hier bewusst nicht: Auf einer Produktseite läse sich eine Norm wie eine
 * Prüfung genau dieses Produkts, und das belegen wir nicht (R4). Artikel ohne passenden Begriff bleiben ohne Abschnitt.
 */
export const ARTIKEL_WISSEN: Readonly<Record<string, WissenZuordnung>> = {
  'bks-janus8000': { normen: [], begriffe: ['wendeschluessel'] },
  'bks-helius4000': { normen: [], begriffe: ['wendeschluessel'] },
  'bks-detect3000': { normen: [], begriffe: ['schliessanlage'] },
  'bks-nuvius': { normen: [], begriffe: ['doppelzylinder', 'halbzylinder', 'knaufzylinder'] },
  'bks-pz66': { normen: [], begriffe: ['stiftzuhaltung', 'doppelzylinder', 'halbzylinder', 'knaufzylinder'] },
  'abus-ec550': { normen: [], begriffe: ['wendeschluessel'] },
  'abus-ec660': { normen: [], begriffe: ['doppelzylinder', 'sicherungskarte', 'bohrschutz'] },
  // Der Antrieb sitzt auf dem vorhandenen Profilzylinder; der braucht dafür eine Not- und Gefahrenfunktion (Lexikon).
  'abus-hometec-pro-cfa3100': { normen: [], begriffe: ['profilzylinder', 'not-und-gefahrenfunktion'] },
  'burg-waechter-secuentry-home-5000-cyl': { normen: [], begriffe: ['elektronischer-zylinder', 'profilzylinder'] },
};

/** Begriffe eines Artikels; ohne Eintrag `null`. */
export function artikelWissen(slug: string) {
  return wissenAus(ARTIKEL_WISSEN[slug]);
}
