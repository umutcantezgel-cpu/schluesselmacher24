import roh from '../../../content/ratgeber-vertiefung.json';

/*
 * Vertiefung der Ratgeber (M2-T03, A-147): weitere Abschnitte nach dem Text aus dem Backend, je Aussage mit Quelle
 * im Repo (R4). Die Seite zeigt sie im selben Fluss und im selben Inhaltsverzeichnis wie den Grundtext.
 */
export interface VertiefungsAbschnitt {
  heading: string;
  text: string;
  /** Pfad im Repo mit Anker (`content/lexikon.json#halbzylinder`) oder Adresse einer amtlichen Quelle. */
  quelle: string[];
}

const DATEN = roh as unknown as Record<string, VertiefungsAbschnitt[] | string>;

/** Abschnitte eines Ratgebers; ohne Vertiefung leer. */
export function vertiefungFuer(slug: string): VertiefungsAbschnitt[] {
  const abschnitte = DATEN[slug];
  return Array.isArray(abschnitte) ? abschnitte : [];
}

/** Alle Ratgeber mit Vertiefung (für Tests und Auswertung). */
export function ratgeberMitVertiefung(): string[] {
  return Object.keys(DATEN).filter((slug) => Array.isArray(DATEN[slug]));
}
