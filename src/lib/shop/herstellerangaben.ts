import daten from '../../../content/artikel-herstellerangaben.json';

/*
 * Technische Angaben je Festartikel nach der Produktseite des Herstellers (M2-T02, A-149). Die Daten stehen im
 * Repo (`content/artikel-herstellerangaben.json`) mit Quelle und Stand; die Artikelseite hängt sie an die
 * Eigenschaften an und nennt den Hersteller als Quelle. Artikel ohne Eintrag bleiben unverändert.
 */
export interface Herstellerangaben {
  hersteller: string;
  quelle: string;
  angaben: ReadonlyArray<{ name: string; value: string }>;
}

const ARTIKEL: Readonly<Record<string, Herstellerangaben>> = daten.artikel;

/** Stand der Angaben als Monat und Jahr, etwa „Dezember 2026“. */
export const HERSTELLERANGABEN_STAND = new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  .format(new Date(`${daten.stand}T00:00:00Z`));

/** Angaben eines Artikels; ohne Eintrag `null`. */
export function herstellerangaben(slug: string): Herstellerangaben | null {
  return ARTIKEL[slug] ?? null;
}

/** Alle Einträge, für Tests und Prüfungen. */
export function alleHerstellerangaben(): ReadonlyArray<[string, Herstellerangaben]> {
  return Object.entries(ARTIKEL);
}
