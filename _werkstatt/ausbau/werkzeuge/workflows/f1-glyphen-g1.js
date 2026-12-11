export const meta = {
  name: 'f1-glyphen-g1',
  description: 'F1 Haiku-Paket G1: neun fehlende Umriss-Glyphen im Stil der vorhandenen Familie',
  phases: [{ title: 'G1 Glyphen', detail: 'neun neue Dateien, Test ergänzen' }],
}

const AUFTRAG = `
Repository: /home/user/schluesselmacher24 (Next.js 16, React, Vitest). Andere Pakete arbeiten gleichzeitig an ANDEREN Dateien.
Regeln: Nur die genannten Dateien anlegen oder ändern. Nie committen, nie pushen. Jeder Projektbefehl über die Datenweiche: _werkstatt/ausbau/werkzeuge/sicher.sh -- <befehl>. Keine Icon-Bibliothek, keine fremden SVG-Dateien kopieren, keine Pfade aus fremden Sets nachbauen: eigene Zeichnung.

ZIEL (Paket G1): Neun neue UI-Glyphen in src/components/visual/glyphen/, im Stil der vorhandenen (Umriss, runde Enden, ruhig, funktional; Vorbild P&M-Stil: klare Linien, wenige Elemente, 24er Raster = bei uns 48er viewBox, Stützpunkte auf geraden Werten):
1. versand.tsx → GlyphVersand: Lieferwagen von der Seite (Kasten + Kabine + zwei Räder).
2. paket.tsx → GlyphPaket: Karton in Schrägansicht oder frontal mit Klebeband-Linie.
3. werkzeug.tsx → GlyphWerkzeug: Schraubenschlüssel diagonal.
4. schild.tsx → GlyphSchild: Schutzschild (Sicherheit), Umriss, optional innerer Haken nicht nötig.
5. fahrzeug.tsx → GlyphFahrzeug: Pkw von der Seite (Dachlinie, Fenster, zwei Räder).
6. zylinder.tsx → GlyphZylinder: Profilzylinder frontal (Schließzylinder-Silhouette: Kreis oben, Steg nach unten, Schlüsselkanal als Linie).
7. schluessel-plus.tsx → GlyphSchluesselPlus: Schlüssel mit kleinem Plus rechts oben (Schlüssel nachmachen/hinzufügen).
8. karte.tsx → GlyphKarte: Kartenblatt gefaltet (drei Felder) mit Ortsmarke ODER gefaltete Karte allein.
9. warenkorb-plus.tsx → GlyphWarenkorbPlus: Warenkorb wie warenkorb.tsx mit Plus darüber.

FORM: Jede Datei genau wie src/components/visual/glyphen/pfeil-rechts.tsx und warenkorb.tsx gebaut:
  import { IconBase, type IconProps } from '../icons/icon-base';
  /** Ein Satz, wofür der Glyph steht. */
  export function GlyphName({ size = 20, ...props }: IconProps) { return (<IconBase size={size} {...props}> …nur <path>, <circle>, <rect>, <line>, <polyline>… </IconBase>); }
Lies vorher 5 vorhandene Glyphen (warenkorb.tsx, schluessel.tsx, ort.tsx, kalender.tsx, telefon.tsx) und halte Maß: Zeichnung innerhalb 6..42 im 48er viewBox, keine Füllungen (fill bleibt none), keine Farben, keine ids, kein <text>, keine Verläufe/Masken/Filter/url().

TEST: src/components/visual/glyphen/glyphen.test.tsx findet Glyphen selbst (jede .tsx ist ein Glyph). Ergänze dort EINEN neuen it-Block im passenden describe: „die Glyphen des Fusionslaufs sind vorhanden“, der prüft, dass genau diese neun Dateinamen existieren und je einen Export Glyph<PascalCase> haben. Nichts an den vorhandenen Prüfungen ändern oder lockern.

PRÜFEN: _werkstatt/ausbau/werkzeuge/sicher.sh -- npx vitest run src/components/visual/glyphen/ und _werkstatt/ausbau/werkzeuge/sicher.sh -- npx eslint src/components/visual/glyphen/ müssen grün sein. Falls es Prüfwerkzeuge für SVG gibt (_werkstatt/ausbau/werkzeuge/svg-pruefung.mjs), führe es über die Datenweiche für die neuen Dateien aus, wenn es ohne weitere Einrichtung läuft.

ANTWORT (knapp, Deutsch): neue Dateien, Testergebnis, Lint-Ergebnis.`

phase('G1 Glyphen')
const ergebnis = await agent(AUFTRAG, { label: 'G1 neun Glyphen', phase: 'G1 Glyphen', model: 'haiku' })
return ergebnis