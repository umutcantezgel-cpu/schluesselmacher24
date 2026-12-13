/*
 * Großstädte für Menü und Fuß (L-063): Name und Bundesland jedes Hubs als kleine, statische Liste. Menü und Fuß
 * laden sie auf jeder Seite, das Menü sogar im Browser; die Hub-Texte und `content/cities.json` wären dafür zu
 * groß. Ein Test hält die Liste deckungsgleich mit `STADT_HUBS` und `content/cities.json`.
 */

export interface Grossstadt {
  slug: string;
  name: string;
  land: string;
}

export interface GrossstaedteLand {
  land: string;
  /** Anker der Gruppe auf der Übersicht `/standorte`. */
  anker: string;
  staedte: Grossstadt[];
}

/** Alle Hubs, nach Namen geordnet. */
export const GROSSSTAEDTE: readonly Grossstadt[] = [
  { slug: 'augsburg', name: 'Augsburg', land: 'Bayern' },
  { slug: 'bergisch-gladbach', name: 'Bergisch Gladbach', land: 'Nordrhein-Westfalen' },
  { slug: 'berlin', name: 'Berlin', land: 'Berlin' },
  { slug: 'bielefeld', name: 'Bielefeld', land: 'Nordrhein-Westfalen' },
  { slug: 'bochum', name: 'Bochum', land: 'Nordrhein-Westfalen' },
  { slug: 'bonn', name: 'Bonn', land: 'Nordrhein-Westfalen' },
  { slug: 'bottrop', name: 'Bottrop', land: 'Nordrhein-Westfalen' },
  { slug: 'braunschweig', name: 'Braunschweig', land: 'Niedersachsen' },
  { slug: 'dortmund', name: 'Dortmund', land: 'Nordrhein-Westfalen' },
  { slug: 'dresden', name: 'Dresden', land: 'Sachsen' },
  { slug: 'duisburg', name: 'Duisburg', land: 'Nordrhein-Westfalen' },
  { slug: 'duesseldorf', name: 'Düsseldorf', land: 'Nordrhein-Westfalen' },
  { slug: 'erlangen', name: 'Erlangen', land: 'Bayern' },
  { slug: 'essen', name: 'Essen', land: 'Nordrhein-Westfalen' },
  { slug: 'frankfurt-am-main', name: 'Frankfurt am Main', land: 'Hessen' },
  { slug: 'freiburg-im-breisgau', name: 'Freiburg im Breisgau', land: 'Baden-Württemberg' },
  { slug: 'goettingen', name: 'Göttingen', land: 'Niedersachsen' },
  { slug: 'hamburg', name: 'Hamburg', land: 'Hamburg' },
  { slug: 'hamm-nordrhein-westfalen', name: 'Hamm', land: 'Nordrhein-Westfalen' },
  { slug: 'hannover', name: 'Hannover', land: 'Niedersachsen' },
  { slug: 'heidelberg', name: 'Heidelberg', land: 'Baden-Württemberg' },
  { slug: 'heilbronn', name: 'Heilbronn', land: 'Baden-Württemberg' },
  { slug: 'ingolstadt', name: 'Ingolstadt', land: 'Bayern' },
  { slug: 'jena', name: 'Jena', land: 'Thüringen' },
  { slug: 'kaiserslautern', name: 'Kaiserslautern', land: 'Rheinland-Pfalz' },
  { slug: 'karlsruhe', name: 'Karlsruhe', land: 'Baden-Württemberg' },
  { slug: 'kiel', name: 'Kiel', land: 'Schleswig-Holstein' },
  { slug: 'koblenz', name: 'Koblenz', land: 'Rheinland-Pfalz' },
  { slug: 'koeln', name: 'Köln', land: 'Nordrhein-Westfalen' },
  { slug: 'krefeld', name: 'Krefeld', land: 'Nordrhein-Westfalen' },
  { slug: 'leipzig', name: 'Leipzig', land: 'Sachsen' },
  { slug: 'leverkusen', name: 'Leverkusen', land: 'Nordrhein-Westfalen' },
  { slug: 'mainz', name: 'Mainz', land: 'Rheinland-Pfalz' },
  { slug: 'mannheim', name: 'Mannheim', land: 'Baden-Württemberg' },
  { slug: 'moers', name: 'Moers', land: 'Nordrhein-Westfalen' },
  { slug: 'muelheim-an-der-ruhr', name: 'Mülheim an der Ruhr', land: 'Nordrhein-Westfalen' },
  { slug: 'muenchen', name: 'München', land: 'Bayern' },
  { slug: 'muenster-nordrhein-westfalen', name: 'Münster', land: 'Nordrhein-Westfalen' },
  { slug: 'neuss', name: 'Neuss', land: 'Nordrhein-Westfalen' },
  { slug: 'nuernberg', name: 'Nürnberg', land: 'Bayern' },
  { slug: 'oberhausen-nordrhein-westfalen', name: 'Oberhausen', land: 'Nordrhein-Westfalen' },
  { slug: 'oldenburg-oldb', name: 'Oldenburg (Oldb)', land: 'Niedersachsen' },
  { slug: 'osnabrueck', name: 'Osnabrück', land: 'Niedersachsen' },
  { slug: 'paderborn', name: 'Paderborn', land: 'Nordrhein-Westfalen' },
  { slug: 'pforzheim', name: 'Pforzheim', land: 'Baden-Württemberg' },
  { slug: 'potsdam', name: 'Potsdam', land: 'Brandenburg' },
  { slug: 'recklinghausen', name: 'Recklinghausen', land: 'Nordrhein-Westfalen' },
  { slug: 'regensburg', name: 'Regensburg', land: 'Bayern' },
  { slug: 'remscheid', name: 'Remscheid', land: 'Nordrhein-Westfalen' },
  { slug: 'rostock', name: 'Rostock', land: 'Mecklenburg-Vorpommern' },
  { slug: 'saarbruecken', name: 'Saarbrücken', land: 'Saarland' },
  { slug: 'salzgitter', name: 'Salzgitter', land: 'Niedersachsen' },
  { slug: 'siegen', name: 'Siegen', land: 'Nordrhein-Westfalen' },
  { slug: 'stuttgart', name: 'Stuttgart', land: 'Baden-Württemberg' },
  { slug: 'trier', name: 'Trier', land: 'Rheinland-Pfalz' },
  { slug: 'wiesbaden', name: 'Wiesbaden', land: 'Hessen' },
  { slug: 'wolfsburg', name: 'Wolfsburg', land: 'Niedersachsen' },
  { slug: 'wuppertal', name: 'Wuppertal', land: 'Nordrhein-Westfalen' },
];

/** Anker einer Bundesland-Gruppe, etwa `land-nordrhein-westfalen`. */
export function landAnker(land: string): string {
  const wort = land
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `land-${wort}`;
}

/** Städte nach Bundesland, Länder und Städte alphabetisch. */
export function grossstaedteNachLand(staedte: readonly Grossstadt[] = GROSSSTAEDTE): GrossstaedteLand[] {
  const laender = [...new Set(staedte.map((stadt) => stadt.land))].sort((a, b) => a.localeCompare(b, 'de'));
  return laender.map((land) => ({
    land,
    anker: landAnker(land),
    staedte: staedte.filter((stadt) => stadt.land === land).sort((a, b) => a.name.localeCompare(b.name, 'de')),
  }));
}
