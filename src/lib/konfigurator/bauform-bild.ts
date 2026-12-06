/**
 * Bild je Bauform aus dem Bildregister (Schlüssel: `forms[].id` des Zylinderkatalogs; Dokument 12, Nr. 15 und
 * Abschnitt 5.2: Formbilder K19 bis K21, Symbolbilder). Gilt für `/gleichschliessende-zylinder` und den
 * Konfigurator. Unbekannte Bauformen bleiben ohne Bild. Diese Datei lädt das Register nicht; die Bilddaten
 * reicht der Server (`registerbildDaten`), damit das Register nicht ins Client-Bündel gelangt.
 */
export const BAUFORM_BILD: Readonly<Partial<Record<string, string>>> = {
  doppelzylinder: 'K19',
  knaufzylinder: 'K20',
  halbzylinder: 'K21',
};
