# FA-INHALT-04B · Bericht · Wortmarke unten rechts, Angaben zu Kennzeichen und Personen, Betreiberanleitung

Anforderungen FA-20-05 bis FA-20-07, FA-04 (Bilder mit Branding), FA-22-31 · Stand 29.11.2026, gegen 01:00 MEZ · Worktree `/home/user/sm24-magtec`, Branch `fa-inhalt04b` auf f318279 · kein Commit, kein Server, kein Browser

## GEÄNDERTE DATEIEN

Neu:
- `src/payload/hooks/wortmarke.ts`: Bildgröße `wortmarke` (960 px, ohne Vergrößern, eigener Dateiname), Farben, Lage, SVG aus Pfaden, `wortmarkeAuftragen` (sharp), Hooks `wortmarkeAnbringen` (beforeChange) und `wortmarkeAblegen` (afterChange, nur lokale Ablage).
- `src/payload/hooks/wortmarke-pfade.ts`: Umrisse von „SCHLÜSSELMACHER“ und „24“ in IBM Plex Sans Bold (Schrifteinheiten, 6,5 KB). Erzeugt aus der Schriftdatei; der Test erzeugt sie neu und vergleicht.
- `src/migrations/20261129_003304_medien_wortmarke.ts` und `.json` (erzeugt mit `sicher.sh --pg -- npx payload migrate:create medien_wortmarke` an `sm24_inhalt04b`; Kopfkommentar, Startwert, Wiederholbarkeit und `down` von Hand).
- `docs/betrieb/bilder-pflegen.md`: Betreiberanleitung.
- Tests: `src/payload/hooks/wortmarke.test.ts` (17), `src/lib/data/medien.db.test.ts` (5).

Geändert:
- `src/payload/collections/Medien.ts`: Felder „Auf dem Bild sind“ (Mehrfachauswahl, Pflicht), „Kennzeichen unkenntlich gemacht“, „Einwilligung der abgebildeten Personen liegt vor“ (nur zur passenden Auswahl sichtbar), „Mit Wortmarke versehen“ (Standard aus); Hilfetexte mit Beispiel; Bildgröße `wortmarke`; Hooks; Spalte „Auf dem Bild sind“ in der Liste. Kommentar ohne „Platzhalter“ (offene Frage 6 aus Teil A).
- `src/lib/data/medien.ts`: die eine Prüfung `fuerSeiteFreigegeben` um genau eine Bedingung ergänzt (`datenschutzGeklaert`), Wahl der Fassung in `fassungFuerSeite`, genutzt von `medienFuerSeite`.
- `src/migrations/index.ts`: neue Migration.
- `src/payload-types.ts`: neu erzeugt (`sicher.sh --json -- npx payload generate:types`): +40 Zeilen (vier Felder, `sizes.wortmarke`, Select-Typen), zwei geänderte Kommentarzeilen (Beschreibungen der Sammlung und des Alternativtexts).
- `src/lib/data/medien.test.ts`: von 8 auf 17 Fälle.
- Testbilder um die Angabe `aufDemBild: ['nichts']` ergänzt (wie Teil A sie um den Alternativtext ergänzt hat; keine Prüfung gelockert): `src/lib/data/payload-mapping.test.ts` (8 Testbilder, ein Kommentar), `src/lib/data/bildstellen.test.ts` (Helfer `foto`), `src/lib/data/bildstellen.db.test.ts` (2 Uploads), `src/components/hersteller/hersteller-bereich.test.tsx`, `src/lib/konfigurator/hersteller-angabe.test.ts`, `src/app/(site)/schluessel-nach-code/shop-seiten.test.tsx` (je 1 Logo). Diese Tests liegen außerhalb der genannten Schreibrechte, brachen aber an der neuen Pflichtangabe; geändert ist nur das Testbild.

Nicht angefasst: `image-placeholder.tsx` und `src/lib/types.ts` (die Wahl der Fassung steht ganz in `medienFuerSeite`, `MediaImage` bleibt), `importMap.js` (keine neuen Admin-Bausteine), `next.config.ts`, Kundendateien, interne Dateien und ihre Upload-Strecke, Texte, Preise, Navigation, Rechtstexte, das alte Logo, `BILDBEDARF.md`.

## WAS UND WARUM

1. **Wortmarke unten rechts (Punkt 3).**
   - Haken „Mit Wortmarke versehen“, Standard aus. Beim Hochladen entsteht **immer** eine weitere Bildgröße `wortmarke`: das Foto in der Größe, die die Seite zeigt (höchstens 960 px breit wie `mittel`, kleinere Fotos in Originalgröße), unten rechts die Wortmarke. Die Seite nimmt sie nur mit Haken (`fassungFuerSeite`). Warum immer: Der Haken wirkt dann ohne neues Hochladen, und der Betrieb kann die Fassung vorher ansehen („Bildgrößen anzeigen“ › „wortmarke“), um zu entscheiden, ob das Bild unruhig wirkt. Kosten: eine Datei mehr je Foto.
   - Das Original bleibt Byte für Byte, wie hochgeladen (Payload kodiert es ohne `resizeOptions`/`formatOptions` nicht neu; DB-Test vergleicht die Datei).
   - Gestaltung: helle Fläche (`--surface`, Deckkraft 0,72) mit runden Ecken, darauf „SCHLÜSSELMACHER“ in `--foreground` und „24“ in der Farbe der „24“ im Seitenkopf (Deckkraft 0,88); Breite der Fläche genau `floor(Breite/5)`, Abstand zum Rand 3 % der kürzeren Bildseite; unter 24 px Breite keine Wortmarke. Gleiche Laufweite (`tracking-tight`) und gleicher Abstand vor der „24“ (`gap-1.5` bei `text-title`) wie im Seitenkopf.
   - **Farbe der „24“ (Nachtrag):** `oklchZuHex(DEFAULT_AREA_THEME.accent)` aus `src/lib/visual/area-theme.ts`. Das ist genau der Wert, den `tailwind.config.ts` als `:root --area` setzt und den `text-area` der „24“ in `site-header.tsx` zeigt; heute das Markenblau #2e62c9. Kehrt die Marke zu Orange zurück (MA-65), wirkt die Änderung in `area-theme.ts` an einer Stelle auf Seitenkopf und neue Wortmarken. Kein fester Farbwert im Code oder Test.
   - **Schrift (Nachtrag), geprüft:**
     - `sharp` mit `text` und `fontfile`: nicht sicher. Mit der variablen WOFF2 aus `src/fonts`, der statischen WOFF2 und der statischen WOFF (`@fontsource/ibm-plex-sans`) entsteht jeweils ein Bild, das Pixel für Pixel dem ohne `fontfile` gleicht: Pango nimmt still die Systemschrift (hier Inter Bold, `fc-match`). Die Schriftdatei wird nicht geladen, ohne Fehlermeldung. TTF oder OTF von IBM Plex gibt es weder im Projekt noch in `node_modules`.
     - SVG mit `<text>` hinge ebenso an Systemschriften.
     - **Gewählt: SVG mit Pfaden.** Die Umrisse stehen als Konstante in `wortmarke-pfade.ts`; `sharp` (librsvg, aus der Payload-Konfiguration, G7) zeichnet sie ohne jede Schrift des Servers. Quelle der Umrisse: IBM Plex Sans **Bold** aus `node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-700-normal.woff` (Abhängigkeit des Projekts, 5.3.0, OFL; dieselbe Quelle nutzt schon das Vorschaubild), dieselbe Schrift und Stärke wie `font-display font-bold` im Seitenkopf. Die variable WOFF2 aus `src/fonts` bei Stärke 700 ließ sich nicht auslesen: fontkit 2.0.4 bricht bei zusammengesetzten Glyphen (Ü) mit Variation ab (`_getPhantomPoints is not a function`), passend zu A-015.
     - Der Test `wortmarke.test.ts` öffnet die Schriftdatei mit fontkit (liegt über pdfkit im Projekt, nur im Test, keine neue Abhängigkeit), prüft Familie und Schnitt („IBM Plex Sans“, „Bold“), erzeugt die Pfade neu und vergleicht sie Zeichen für Zeichen mit der Konstante. Ein zweiter Test rendert die Wortmarke auf erfundene Testbilder: außerhalb der Fläche 0 geänderte Pixel, innerhalb über 90 %, rechts Pixel im Markenblau (die „24“ ist da), SVG ohne `<text>` und ohne Schriftangabe.
   - **Ablage:** Payload erzeugt die Größe `wortmarke` wie jede andere. `wortmarkeAnbringen` ersetzt vor dem Speichern ihren Inhalt durch die Fassung mit Wortmarke (`req.payloadUploadSizes`, daraus lädt die S3-Ablage hoch) und setzt `filesize`. Bei lokaler Ablage hat Payload die Datei vor `afterChange` schon ohne Wortmarke geschrieben; `wortmarkeAblegen` überschreibt sie dort. Ausgeliefert, zugriffsgeprüft und mitgelöscht wird sie als normale Bildgröße.
   - Bildformat bleibt (JPEG, PNG, WebP, AVIF). Bei verlustbehafteten Formaten wird die 960er Größe dafür ein zweites Mal mit den Standardwerten von sharp kodiert; das Original ist davon nicht berührt.

2. **Alt-Text und Datenschutz (Punkt 4).**
   - Alt-Text bleibt Pflicht, Hilfetext mit Beispiel: „Schlüsselfräse fräst einen Autoschlüssel nach Code.“
   - „Auf dem Bild sind“: Mehrfachauswahl (Nichts davon · Fahrzeug mit Kennzeichen · Personen), Pflicht. Mehrfach, weil ein Foto Fahrzeug und Personen zeigen kann; „Nichts davon“ steht allein (eigene Prüfung, danach die Standardprüfung von Payload für Pflicht und gültige Werte).
   - Bestätigungen erscheinen nur zur passenden Auswahl, Standard aus. Speichern geht ohne Bestätigung (Einwilligung kann nachkommen), die Seite zeigt das Foto aber nicht.
   - **Die eine Prüfung:** `fuerSeiteFreigegeben` = Alternativtext **und** `datenschutzGeklaert` (Angabe vorhanden; bei Kennzeichen `kennzeichenUnkenntlich === true`; bei Personen `einwilligungLiegtVor === true`). Jede Bildstelle läuft über `medienFuerSeite` (Aufrufer siehe Bericht Teil A); geprüft, dass kein anderer Pfad Mediendateien an die Seite gibt und keine Abfrage die geladenen Medienfelder einschränkt.
   - Hinweistext kurz, endet mit „Keine Rechtsberatung.“
   - **Gewählte Regel für den Bestand:** Die Migration setzt „Nichts davon“ nur für Fotos, die heute schon auf der Seite stehen: Alternativtext nicht leer (ohne Leerraum) und Verweis aus einer öffentlichen Stelle: Global „Bildstellen“, Zylinderkatalog (Messgrafik, Infografiken, Bauformen), Kategorien (nicht gelöscht), Herstellerlogo nur mit Haken „Freigabe liegt vor“, sonst nur veröffentlichte und nicht gelöschte Datensätze (Einsatzgebiete, Fahrzeugmarken samt Modellen, Leistungsseiten, Produkte samt weiteren Bildern und Varianten, Ratgeber, Seiten samt Abschnitten, Tutorials samt Schritten und Vorschaubild, Umbau-Beispiele), Fassungstabellen und Sperrvermerke nicht. Die 30 Spalten habe ich aus den Fremdschlüsseln auf `medien` erhoben und fest in die Migration geschrieben. Jedes andere Foto bleibt ohne Angabe: nicht auf der Seite, Pflicht beim nächsten Speichern. Der Startwert ist wiederholbar (nur Fotos ohne Angabe). Heute gibt es keine Fotos (MA-05); die Regel greift also erst, wenn bis zum Einspielen welche dazukommen.
   - Kundenuploads (Kundendateien, interne Dateien) haben keines der Felder und keine Wortmarke (Test).

3. **Betreiberanleitung (Punkt 6):** `docs/betrieb/bilder-pflegen.md`: aufnehmen (Querformat, Licht, ruhiger Hintergrund, Platz unten rechts, keine Kundendaten), hochladen und zuschneiden, Alt-Text mit guten und schlechten Beispielen, Kennzeichen und Personen, Wortmarke (ansehen, wann nicht), Bildstelle zuordnen (Global, Datensatz, Modell; Verweis auf BILDBEDARF.md), „Warum ein Foto nicht erscheint“. Beschriftungen der Knöpfe aus den deutschen Payload-Übersetzungen („Neu erstellen“, „Bild bearbeiten“, „Zuschneiden“, „Fokuspunkt setzen“, „Bildgrößen anzeigen“, „Datei auswählen“).

4. **Migration:** nur additiv: Typ `enum_medien_auf_dem_bild`, Tabelle `medien_auf_dem_bild` (Fremdschlüssel mit `ON DELETE cascade`, zwei Indizes), drei Haken-Spalten (Standard false), sechs Spalten `sizes_wortmarke_*` mit Index, danach der Startwert. Das erzeugte `up` enthielt nur diese Änderungen; herausnehmen musste ich nichts. `up` ist wiederholbar (`IF NOT EXISTS`, Typ und Fremdschlüssel in `DO`-Blöcken): Der bestehende Test `tutorials.db.test.ts` spielt spätere Migrationen, deren Text Tutorials-Tabellen nennt, ein zweites Mal vor, und der Startwert nennt `"tutorials"`. `down` von Hand: Fremdschlüssel, Indizes, Spalten (`IF EXISTS`), Tabelle, zuletzt der Typ.

5. **Statische Seiten:** Medien behält `nachAenderung` und `nachLoeschen` (Test); Haken und Angaben erneuern die Seiten wie jede Änderung an einem Foto.

6. **JSON-Fallback (G6):** Ohne Datenbank gibt es keine Medienablage und keine Fotos; die Seite zeigt ihre Zeichnungen wie bisher. Es gibt keinen neuen Datentyp außerhalb der Medienablage.

## PRÜFUNG UND ERGEBNIS

| Prüfung | Befehl | Ergebnis |
|---|---|---|
| Typprüfung | `sicher.sh --json -- npm run typecheck` | ohne Fehler |
| Lint | `sicher.sh --json -- npm run lint` | ohne Fehler |
| Unit-Tests | `sicher.sh --json -- npx vitest run` | 335 Dateien, **5622 grün**, 2 übersprungen (Bestand); vorher 5596 (+9 `medien.test.ts`, +17 `wortmarke.test.ts`) |
| DB-Tests | `sicher.sh --pg -- env SM24_TEST_PG_PORT=5437 npx vitest run --config vitest.db.config.ts` | 40 Dateien, **232 grün**; vorher 227 (+5 `medien.db.test.ts`) |
| Build | `sicher.sh --json -- npm run build` (ohne Datenbank) | ohne Fehler, **206/206** Seiten |
| Migration | an `sm24_inhalt04b` (5433) mit fünf erfundenen Medienzeilen (an Bildstelle mit und ohne Alternativtext, ohne Stelle, Logo mit und ohne Freigabe): `migrate`, `migrate:down`, `migrate`, `up`-SQL ein zweites Mal per psql, `migrate:down`, `down`-SQL ein zweites Mal, `migrate`, `migrate:down`, `migrate` | jeweils ohne Fehler. Nach `up`: 167 Tabellen, 1 Typ, 9 Spalten, 4 Indizes, 1 Fremdschlüssel; Startwert genau für die Zeile an der Bildstelle und das Logo mit Freigabe. Nach `down`: 166 Tabellen, nichts davon übrig. Zweites `up` und zweites `down` nur Hinweise „already exists / does not exist, skipping“ |
| Entwurfsreste | `reste.mjs --quellen code,quelltext` (Protokoll im Notizordner) | keine Funde in neuen oder geänderten Dateien; alle Funde sind Bestand (Partnervertrag, Firmendaten-Defaults, Rechtsseiten, Fußzeile) |
| Skript-Gewicht (A-071) | Build vorher (f318279, im Worktree vor jeder Änderung gebaut) gegen nachher; Skripte der 168 vorgerenderten Seiten und Client-Chunks der 96 Routen aus `.next`, Größe roh und gzip (Skript im Notizordner, kein Server) | **168 von 168 Seiten und 96 von 96 Routen Byte für Byte gleich** (gleiche Dateien, Summe 123 733 330 B über alle Seiten vorher und nachher; Startseite 713 677 B roh, 223 462 B gzip). Alles Neue ist Serverlogik der Medienablage und der Datenschicht. |

Pflicht-Tests aus der Paketdatei:
- **Original bleibt bytegleich:** `medien.db.test.ts`, nach dem Hochladen und nach dem Umschalten des Hakens.
- **Gebrandete Fassung nur mit Haken:** `medien.db.test.ts` (Bildstelle zeigt `mittel`, mit Haken `wortmarke`, ohne Haken wieder `mittel`), `medien.test.ts` (auch: Haken ohne Fassung bleibt bei `mittel`).
- **Bild mit Personen ohne Bestätigung erscheint nicht:** `medien.db.test.ts` (Personen, dann Einwilligung; Fahrzeug und Personen, dann Kennzeichen), `medien.test.ts`.
- **Bestand bleibt sichtbar:** `medien.db.test.ts` spielt den Stand vor der Migration nach (Angaben gelöscht), führt den Startwert zweimal aus: Foto an der Bildstelle bekommt „Nichts davon“ und ist wieder auf der Seite, Foto ohne Stelle bleibt ohne Angabe, Speichern ohne Angabe wird abgelehnt, mit Angabe angenommen.
- **Wortmarke mit der Projektschrift, nicht leer:** `wortmarke.test.ts` (Pfade aus der Schriftdatei, Pixelvergleich) und `medien.db.test.ts` (Größe `wortmarke` gegen `mittel`: außerhalb der Fläche 0 Pixel anders, innerhalb über 90 %).

Testbilder: Farbverlauf mit Gitterlinien, im Test mit `sharp` erzeugt; Dateien in der Medienablage löscht der Test wieder. Kein Foto im Repo.

Aufgeräumt: Wegwerf-Datenbank `sm24_inhalt04b` gelöscht, andere Datenbanken auf 5433 nicht berührt; leerer Ordner `media/` entfernt; 18 Test-PNG (93 B), die bestehende DB-Tests mit Kundendateien bei meinen drei vollen DB-Läufen in `private-uploads/` (ignoriert) liegen ließen, entfernt; Protokoll von `reste.mjs` in den Notizordner verschoben. `.next` enthält den Build vom Endstand.

Hinweis zur Arbeitsweise: Zu Beginn habe ich `git log`, `git status` und einmal `git diff` nur lesend aufgerufen; danach kein git mehr.

## OFFENE FRAGEN

1. **Schriftdatei der Wortmarke:** Die Umrisse stammen aus dem statischen Bold-Schnitt von `@fontsource/ibm-plex-sans` 5.3.0, nicht aus der variablen Datei in `src/fonts` bei 700 (fontkit kann sie dort nicht lesen, siehe oben). Gleiche Schrift und Stärke; reicht das als „Seitenschrift“?
2. **Farbwechsel und schon erzeugte Fassungen:** Die Wortmarke ist in die Datei eingebrannt. Ändert sich die Farbe der „24“ (MA-65), tragen nur neu hochgeladene Fotos die neue Farbe; ältere Fassungen bleiben, bis die Datei neu hochgeladen ist. Soll es dafür später einen Lauf geben, der die Fassungen neu erzeugt?
3. **Zuschnitt auf der Seite:** Bildstellen zeigen Fotos mit `object-cover` in festem Format. Hat ein Foto ein anderes Format als die Stelle (etwa 4:3 an einer 16:9-Stelle), schneidet die Seite oben und unten ab, und die Wortmarke kann angeschnitten sein. Die Anleitung sagt deshalb: vorher auf das Format der Stelle zuschneiden. Eine Prüfung im Admin gibt es nicht (das Foto kennt seine Stelle nicht).
4. **Ältere Fotos ohne Fassung mit Wortmarke:** Setzt jemand bei einem vor diesem Paket hochgeladenen Foto den Haken, bleibt die Seite beim Foto ohne Wortmarke, bis die Datei neu hochgeladen ist (Hilfetext und Anleitung sagen das). Heute gibt es keine solchen Fotos (MA-05).
5. **Auswahl nicht freigegebener Fotos:** Das Feld `bild` im Global „Bildstellen“ und am Modell hat weiter keine `filterOptions` (außerhalb meiner Schreibrechte); ein Foto ohne Angaben lässt sich zuordnen und erscheint nicht. Die Anleitung erklärt das in Abschnitt 7. Ein Filter oder Hinweis dort wäre ein eigenes kleines Paket.
6. **BILDBEDARF.md:** Teil C sagt noch „Die Medienablage (`Medien.ts`) selbst wurde nicht geändert“; das stimmt seit diesem Paket nicht mehr (außerhalb meiner Schreibrechte). Die Datei liegt unter `_werkstatt/`, das beim Abschluss entfällt; die Anleitung verweist darauf. Soll die Aufnahmeliste nach `docs/` umziehen?
7. **Testreste im Bestand:** Die DB-Tests mit Kundendateien (`kundendateien.db.test.ts`, `create-record.db.test.ts`, `vorgaenge.db.test.ts`, `vorgang-aendern.db.test.ts`) hinterlassen je Lauf sechs 93-Byte-PNG in `private-uploads/` (ignoriert; 60 ältere liegen noch dort). Bestand, nicht geändert.

## FÜR MENSCHEN

Anleitung: `docs/betrieb/bilder-pflegen.md`.

Kurz:
1. Inhalte › Medien › Neu erstellen, Foto wählen (Querformat, höchstens 4 MB).
2. Bildbeschreibung als ganzen Satz, etwa „Schlüsselfräse fräst einen Autoschlüssel nach Code.“
3. „Auf dem Bild sind“ wählen. Bei Kennzeichen: erst unkenntlich machen, dann Haken setzen. Bei Personen: nur mit deren Einwilligung, dann Haken setzen. Ohne Haken erscheint das Foto nicht.
4. Wortmarke: „Bildgrößen anzeigen“ › „wortmarke“ ansehen; wirkt das Bild ruhig, „Mit Wortmarke versehen“ setzen. Das Original bleibt, wie es ist.
5. Foto der Bildstelle zuordnen: Inhalte › Bildstellen, im Datensatz oder am Modell.

Entscheidung des Inhabers, die hier ankommt: Die Farbe der „24“ folgt der „24“ im Seitenkopf (heute Markenblau). Fällt die Entscheidung zu MA-65 auf Orange, genügt die Änderung in `area-theme.ts`; neue Fassungen tragen dann Orange (ältere siehe offene Frage 2).

## Abnahme durch den Orchestrator (29.11.2026, gegen 02:15 MEZ)
- Übernommen als a55f8b8. Gemeinsamer Stand: Typprüfung, Lint, Unit 5622, DB 232 grün; Build mit neuer, leerer Datenbank `sm24_schluss` in der Prüfkopie: Migrationen bis `20261129_003304_medien_wortmarke`, Livegang-Prüfung ohne Fund, 206/206.
- Offene Fragen: (1) statischer Bold-Schnitt von @fontsource ist dieselbe Schrift: genügt; (2) Neuerzeugen vorhandener Fassungen nach einem Farbwechsel: erst, wenn es Fotos gibt und MA-65 entschieden ist; (3) Zuschnitt: Hinweis in der Anleitung genügt; (4) ältere Fotos: es gibt keine; (5) `filterOptions` am Feld `bild`: Anleitung genügt vorerst; (6) BILDBEDARF.md: Aufnahmeliste zieht beim Abschluss nach `docs/` um (vorgemerkt), Teil C wird dabei berichtigt; (7) Testreste in `private-uploads/`: vom Werkzeug ignoriert, vorgemerkt.
