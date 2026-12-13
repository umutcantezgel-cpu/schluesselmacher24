import roh from '../../../content/ratgeber-beitraege.json';

import type { Guide } from '@/lib/types';

/*
 * Ratgeber aus dem Repo (M6, A-156): Die Ratgeber aus dem Backend bleiben, wie sie sind; diese Beiträge kommen dazu,
 * ohne die Datenbank zu ändern (G3). Jeder Abschnitt trägt seine Quellen (R4); die Seite zeigt nur Überschrift und Text.
 */

export interface BeitragsAbschnitt {
  heading: string;
  text: string;
  /** Pfad im Repo mit Anker (`content/lexikon.json#halbzylinder`) oder Adresse einer amtlichen Quelle. */
  quelle: string[];
}

export type RatgeberBeitrag = Omit<Guide, 'body'> & { body: BeitragsAbschnitt[] };

/** Beiträge mit Quellen (für Tests und Auswertung). */
export const RATGEBER_BEITRAEGE_ROH: readonly RatgeberBeitrag[] = (roh as unknown as { beitraege: RatgeberBeitrag[] }).beitraege;

/** Beiträge in der Form der Ratgeber aus dem Backend. */
export const RATGEBER_BEITRAEGE: readonly Guide[] = RATGEBER_BEITRAEGE_ROH.map(({ body, ...rest }) => ({
  ...rest,
  body: body.map(({ heading, text }) => ({ heading, text })),
}));
