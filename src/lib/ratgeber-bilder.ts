/* ==========================================================================
   Bild-IDs der Ratgeber-Beiträge und Tutorials (Dokument 12, Abschnitt 5.2; Dokument 15, R01 bis R18).

   Schlüssel ist der Slug aus `content/guides.json` bzw. `content/tutorials.json`, Wert die ID im
   Bildregister (`src/bilder/register.ts`). Fehlt das Bild im Register, zeigt der Bildrahmen seinen
   ruhigen Platzhalter; ein Foto der Bildstelle geht immer vor.
   ========================================================================== */

import { gelieferteBildId } from '@/bilder/medienstellen';

/** Beitragsbild je Ratgeber (R01 bis R08). */
export const RATGEBER_BILD: Readonly<Record<string, string>> = {
  'autoschluessel-verloren-was-tun': 'R01',
  'unterschied-kopie-und-programmierung': 'R02',
  'zylinder-richtig-ausmessen': 'R03',
  'welche-schliessanlage-passt': 'R04',
  'schluesselcode-finden': 'R05',
  'einbruchschutz-wo-anfangen': 'R06',
  'schluessel-verloren-wohnung': 'R07',
  'mechanisch-oder-elektronisch': 'R08',
};

/** Vorschaubild je Tutorial (R09 bis R18). */
export const TUTORIAL_BILD: Readonly<Record<string, string>> = {
  'schluessel-richtig-fotografieren': 'R09',
  'autoschluessel-richtig-fotografieren': 'R10',
  'angaben-im-fahrzeugschein': 'R11',
  'so-funktioniert-schluessel-nach-code': 'R12',
  'schluessel-richtig-einschicken': 'R13',
  'profilzylinder-messen': 'R14',
  'not-und-gefahrenfunktion': 'R15',
  'was-bedeutet-gleichschliessend': 'R16',
  'hs-und-ghs': 'R17',
  gehaeuseumbau: 'R18',
};

/*
 * Beitragsbild je Ratgeber aus dem Repo (M6, A-156): ein vorhandenes Foto aus dem Bildregister, das den Gegenstand
 * des Beitrags zeigt. Keine R-ID (die gehören Backend-Ratgebern und Tutorials), jede ID nur einmal.
 */
export const BEITRAG_BILD: Readonly<Record<string, string>> = {
  'schliessanlage-planen': 'C01',
  'schliessanlage-mehrfamilienhaus': 'L28',
  'schluessel-einer-schliessanlage-nachbestellen': 'K08',
  'schliessanlagenschluessel-verloren': 'L29',
  'zylinder-sicherheitsmerkmale': 'L30',
  'gleichschliessend-haus-und-garage': 'L19',
  'knaufzylinder-oder-doppelzylinder': 'K20',
  'profilzylinder-wechseln': 'L39',
  'fluchttuer-richtig-ausstatten': 'L38',
  'panikfunktionen-erklaert': 'K10',
  // Bis das Panik-Einsteckschloss P01 aus dem Medien-Paket geliefert ist, die Wechselgarnitur (Funktion E).
  'panikschloss-welche-funktion': gelieferteBildId('P01') ?? 'K40',
  'brandschutztuer-offen-halten': 'L57',
  'tuerschliesser-auswaehlen': 'L35',
  'wohnungstuer-nachruesten': 'L34',
  'schutzbeschlag-auswaehlen': 'L33',
  'einsteckschloss-tauschen': 'L31',
  'mehrfachverriegelung-erklaert': 'L37',
  'elektronischen-zylinder-nachruesten': 'L21',
  'transponder-verloren': 'L25',
  'zeitprofile-und-berechtigungsgruppen': 'L22',
  'tuer-elektrisch-oeffnen': 'K28',
  'briefkastenschluessel-nachbestellen': 'C05',
  'moebelschluessel-und-spindschluessel': 'L16',
  'schluessel-nachmachen-lassen': 'L17',
  'schluessel-einschicken-ablauf': 'L18',
  'zweitschluessel-auto': 'L52',
  'funkschluessel-reagiert-nicht': 'L13',
  'autoschluessel-gehaeuse-kaputt': 'L05',
  'keyless-smart-key-ersetzen': 'L12',
  'motorradschluessel-verloren': 'L47',
  'fahrradschluessel-nachmachen': 'L51',
  'e-scooter-und-seniorenmobil-schluessel': 'L49',
  'auto-zugefallen-schluessel-drin': 'L14',
};

/** Bild-ID eines Ratgebers, gleich ob aus dem Backend oder aus dem Repo. */
export function ratgeberBild(slug: string): string | undefined {
  return RATGEBER_BILD[slug] ?? BEITRAG_BILD[slug];
}
