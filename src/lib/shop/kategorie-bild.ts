/*
 * Kategoriebilder der Familie K je Kategorie (Dokument 10, Abschnitt 3.2; Dokument 12): Schlüssel ist der
 * Slug aus content/kategorien.json. Ohne Eintrag oder ohne freigegebenes Bild zeigt die Kachel den ruhigen
 * Platzhalter. Kategoriebilder stehen nur auf Kacheln, nie in Produktkarten (Dokument 10, Abschnitt 4.2).
 */
export const KATEGORIE_BILD: Readonly<Record<string, string>> = {
  'schluessel-nach-code': 'K01',
  'schluessel-nach-vorlage': 'K02',
  'autoschluessel-produkte': 'K03',
  autoschluesselgehaeuse: 'K04',
  'gehaeuseumbau-und-reparaturservice': 'K05',
  'customizing-und-modifikation': 'K06',
  'gleichschliessende-zylinder': 'K07',
  // Rubrik aus M5 (A-155): das freie Kategoriebild mit vier Profilzylindern.
  schliesszylinder: 'K08',
  'elektronische-zutrittsloesungen': 'K09',
  panikschloesser: 'K10',
  tuergarnituren: 'K11',
  sicherheitsbeschlaege: 'K12',
  'schliesstechnik-und-zubehoer': 'K13',
  'weitere-sicherheitstechnik': 'K14',
  // Rubriken aus M5 (A-155) mit eigenem quadratischem Kategoriebild aus Runde 9 (A-162).
  einsteckschloesser: 'K45',
  zusatzschloesser: 'K46',
  tuerschliesser: 'K47',
  vorhangschloesser: 'K48',
  schluesseltresore: 'K49',
};

/**
 * Formbilder der gleichschließenden Systeme auf Kachel und Karte (A-110): Symbolbilder einer Bauform, die das
 * System führt (K19 Doppelzylinder, K20 Knaufzylinder), keine Kategoriebilder. Ein Produktfoto aus den
 * Bildstellen geht vor. Zwei verschiedene Bilder, damit die Systeme nebeneinander nicht gleich aussehen.
 */
export const SYSTEM_BILD = { 'bks-pz-88': 'K19', 'abus-magtec': 'K20' } as const;

/** Bild-ID der Kategorie oder `undefined`. */
export function kategorieBildId(slug: string): string | undefined {
  return Object.hasOwn(KATEGORIE_BILD, slug) ? KATEGORIE_BILD[slug] : undefined;
}

/** Symbolbild der Position „Gleichschließende Zylinder“ aus dem Konfigurator im Warenkorb. */
export const GLEICHSCHLIESSEND_BILD = 'K07';
