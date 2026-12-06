/* ==========================================================================
   Bild-IDs der Ratgeber-Beiträge und Tutorials (Dokument 12, Abschnitt 5.2; Dokument 15, R01 bis R18).

   Schlüssel ist der Slug aus `content/guides.json` bzw. `content/tutorials.json`, Wert die ID im
   Bildregister (`src/bilder/register.ts`). Fehlt das Bild im Register, zeigt der Bildrahmen seinen
   ruhigen Platzhalter; ein Foto der Bildstelle geht immer vor.
   ========================================================================== */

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
