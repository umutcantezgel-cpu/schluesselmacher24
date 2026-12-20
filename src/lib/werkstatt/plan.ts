/*
 * Werkstatt-Spiel (A-190), Plan ohne Lexikon (läuft auch im Browser): sechs Rätsel auf sechs Übersichtsseiten, je
 * Rätsel ein Teil auf der Konsole und ein Fundstück fürs Werkstattregal im Fuß. Die Belegsätze aus dem Lexikon baut
 * `raetsel.ts` auf dem Server.
 */

export const TEIL_IDS = ['buntbart', 'wende', 'profilzylinder', 'rohling', 'wandleser', 'funk'] as const;
export type TeilId = (typeof TEIL_IDS)[number];

/** Name je Teil, wie er auf dem Antwortknopf steht (Lexikonbegriff bzw. Name aus dem Spiel am Schlüsselbrett). */
export const TEIL_NAMEN: Record<TeilId, string> = {
  buntbart: 'Buntbartschlüssel',
  wende: 'Wendeschlüssel',
  profilzylinder: 'Profilzylinder',
  rohling: 'Schlüsselrohling',
  wandleser: 'Wandleser',
  funk: 'Funkschlüssel',
};

/** Fundstücke in der Reihenfolge im Regal, von links nach rechts; die Mitte hält das Werkstattschloss. */
export const FUND_IDS = ['werkzeugkasten', 'lupe', 'schild', 'haustuer', 'elektronikschloss', 'briefkasten'] as const;
export type FundId = (typeof FUND_IDS)[number];

export const FUND_NAMEN: Record<FundId, string> = {
  werkzeugkasten: 'Werkzeugkasten',
  lupe: 'Lupe',
  schild: 'Schild',
  haustuer: 'Haustür',
  elektronikschloss: 'Elektronikschloss',
  briefkasten: 'Briefkasten',
};

export interface RaetselPlan {
  /** Seite mit dem Rätsel im Kopf. */
  pfad: string;
  seite: string;
  teil: TeilId;
  /** Drei Namen zur Wahl, in Anzeigereihenfolge; der richtige steht je Seite an anderer Stelle. */
  wahl: readonly [TeilId, TeilId, TeilId];
  fund: FundId;
}

export const RAETSEL_IDS = ['informationsportal', 'ratgeber', 'tutorials', 'kundenservice', 'branchen', 'ki-berater'] as const;
export type RaetselId = (typeof RAETSEL_IDS)[number];

export const RAETSEL: Record<RaetselId, RaetselPlan> = {
  informationsportal: { pfad: '/informationsportal', seite: 'Informationsportal', teil: 'buntbart', wahl: ['buntbart', 'wende', 'rohling'], fund: 'lupe' },
  ratgeber: { pfad: '/ratgeber', seite: 'Ratgeber', teil: 'wende', wahl: ['rohling', 'wende', 'buntbart'], fund: 'schild' },
  tutorials: { pfad: '/tutorials', seite: 'Tutorials', teil: 'profilzylinder', wahl: ['wandleser', 'funk', 'profilzylinder'], fund: 'werkzeugkasten' },
  kundenservice: { pfad: '/kundenservice', seite: 'Kundenservice', teil: 'rohling', wahl: ['rohling', 'buntbart', 'wende'], fund: 'briefkasten' },
  branchen: { pfad: '/branchen', seite: 'Branchen', teil: 'wandleser', wahl: ['profilzylinder', 'wandleser', 'funk'], fund: 'haustuer' },
  'ki-berater': { pfad: '/ki-berater', seite: 'KI-Berater', teil: 'funk', wahl: ['rohling', 'wandleser', 'funk'], fund: 'elektronikschloss' },
};

/** Anker des Rätselbretts im Seitenkopf (Ziel des Hinweises im Regal). */
export const RAETSEL_ANKER = 'werkstatt-raetsel';

/** Rätsel, das ein Fundstück vergibt. */
export function raetselZuFund(fund: FundId): RaetselId {
  return RAETSEL_IDS.find((id) => RAETSEL[id].fund === fund)!;
}

/** Nächstes offenes Rätsel in Seitenfolge, `null` wenn alle gelöst sind. */
export function naechstesRaetsel(geloest: readonly RaetselId[]): RaetselId | null {
  return RAETSEL_IDS.find((id) => !geloest.includes(id)) ?? null;
}
