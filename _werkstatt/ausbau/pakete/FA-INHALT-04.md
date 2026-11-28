# FA-INHALT-04 · Bilder: eigene Fotos schnell und sauber einsetzen (Logo unten rechts, Alt-Text, Datenschutz-Haken, Bildstellen aus dem Admin füllen)

Kopf: Etappe FA Priorität 5 · Rolle Baumeister · Modell Opus · Stufe 3 (Medienablage, Datenmodell) · Kostenklasse M bis L · ändert das Datenschema und nutzt `sicher.sh --pg` · Anforderungen FA-20-01 bis FA-20-07, FA-04 (Bilder mit Branding), FA-25-14, FA-22-31 · Befunde: `berichte/FA-ABGLEICH.md` Block 09, `berichte/FA-BLINDPRUEFUNG-09.md`.

## Aufgabe in einem Satz
Bereite die Seite so vor, dass der Betreiber echte Fotos aus Werkstatt und Büro im Admin hochlädt und sie ohne Entwickler an den vorgesehenen Bildstellen erscheinen: optimiert, mit Alt-Text, auf Wunsch dezent mit der Wortmarke unten rechts, und mit einer Prüfung auf Kennzeichen und Personen.

## Vorgabe des Inhabers (wörtlich, Abschnitte 20 und 04)
„Auf der Seite fehlen deutlich zu viele Bilder. Sie darf nicht hauptsächlich aus Text, Icons und Formularen bestehen. Echte Bilder aus Werkstatt und Büro. Maschinen, Fräsarbeiten, Programmiergeräte, Schlüssel, Gehäuse, Zylinder und Schließanlagen. Fahrzeuge und Arbeitssituationen, soweit datenschutzrechtlich sauber. Vorher Nachher Bilder bei Gehäuseumbauten und Reparaturen. Hochwertige Bilder aus eigenem Bestand können dezent mit Logo unten rechts versehen werden. Bilder technisch für schnelle Ladezeiten optimieren und mit sinnvollen Alt Texten versehen.“ · „Bilder aus dem eigenen Betrieb können dezent mit Schlüsselmacher24 Branding beziehungsweise Logo unten rechts versehen werden, sofern das Bild dadurch nicht unruhig wirkt.“

## Zuschnitt (vom Orchestrator, 16.11.2026)
Das Paket ist geteilt. Du baust Teil A (dieser Auftrag): die Punkte 1, 2 und 5 unter „So bauen“ (Bildstellen-Verzeichnis mit `BILDBEDARF.md`, jede Bildstelle aus dem Admin füllbar, Ladezeit). Wortmarke unten rechts (Punkt 3), Alt-Text und Datenschutz-Angaben an der Medienablage (Punkt 4) und die Betreiberanleitung (Punkt 6) gehören zu Teil B (`pakete/FA-INHALT-04B.md`); `src/payload/collections/Medien.ts` und die Hooks der Medienablage fasst du in Teil A nicht an. Schreibe am Ende des Berichts einen Abschnitt „Stand für Teil B“.

Stand des Bestands seit dem Brief: Produkte haben `produktbild` und `weitereBilder` (Codeprodukte zeigen beide seit FA-SHOP-01B), Hersteller ein Logo-Feld mit Freigabe-Haken (FA-SHOP-01), Umbau-Beispiele mit Vorher- und Nachher-Bild kommen aus FA-SHOP-02, Tutorials mit Bildern je Schritt aus FA-INHALT-01 (prüfe, was davon schon abgenommen ist, und zähle diese Stellen als „füllbar“). Die Beispielzeilen der Uploads heißen ohne echtes Foto „Darauf muss zu sehen sein“ (FA-QA-02); mit einem echten Beispielfoto aus dem Admin darf dort wieder ein Bild stehen.

## Nachtrag des Orchestrators (28.11.2026, 23:10 MEZ)
- Punkt 1 ist erledigt: `_werkstatt/ausbau/BILDBEDARF.md` (274 sichtbare Bildstellen, 171 schon aus dem Admin füllbar, 103 nur gezeichnet: 69 fest im Code, 34 Beispielbilder in Formularen; dazu 39 Vorschaubilder über das SEO-Feld). Lies die Datei zuerst; prüfe ihre als „unklar“ markierten Stellen nach und berichtige sie in der Datei, wo du es sicher weißt.
- Punkt 2 bezieht sich damit auf die 69 fest im Code gezeichneten Stellen (Teil B der Datei). Die 34 Beispielbilder in Formularen haben ihren eigenen Weg über das echte Beispielfoto (MA-05, FA-QA-02) und bleiben, wie sie sind.
- Neu seit dem Paketentwurf (B28, 28.11.): Seiten `/bks-pz-88`, `/abus-magtec`, Objektseiten unter `/elektronische-zutrittsloesungen/*`, Artikel mit Varianten (Variante mit eigenem Foto). Ihre Bildstellen stehen in BILDBEDARF.md. Für `/abus-magtec` gilt die Notiz am Bildplatz: nur ein Herstellerfoto mit Nutzungsrechten oder ein eigenes Foto.
- Die Redaktionsnotizen `note` am Bildplatz (etwa „Echtes Foto aus der eigenen Werkstatt“) erscheinen nicht auf der Seite (geprüft: `image-placeholder.tsx` liest `note` nicht). So bleibt es.
- Die Erklärtexte auf `/schliessanlagen` und `/elektronische-zutrittsloesungen` stellt gerade FA-INHALT-06 auf ein Global um; arbeite auf dem Stand nach dessen Abnahme und fasse `system-erklaerung.tsx` und die `BLOCKS` nur für die Bildübergabe an.

## Lage
Es liegen keine Fotos vor (MA-05). Die Seite hat Bildstellen (`ImageSlot` mit `motif`), die sich aus Daten zeichnen, solange kein Foto hinterlegt ist. Erfundene oder generierte Bilder, die als echte Werkstatt gelten könnten, sind ausgeschlossen (R4).

## So bauen
1. Bildstellen-Verzeichnis: Erhebe alle Bildstellen der Seite (jede `ImageSlot`- und Platzhalter-Verwendung in `src` und `content`) mit Seite, Motivbeschreibung, Seitenverhältnis und ob sie im Admin schon ein Foto annehmen kann. Schreibe daraus `_werkstatt/ausbau/BILDBEDARF.md` als Aufnahmeliste für den Inhaber (nach Seiten geordnet, je Motiv ein Satz, Querformat oder Hochformat, Hinweis zu Kennzeichen und Personen) und nenne die Zahl.
2. Jede Bildstelle wird aus dem Admin füllbar: Wo eine Bildstelle heute nur gezeichnet wird und kein Feld hat, bekommt der zugehörige Datensatz (Seite, Leistungsseite, Rubrik, Produkt, Ratgeber, Tutorial) ein Bildfeld aus der Medienablage, oder es entsteht eine kleine Sammlung „Bildstellen“ mit Schlüssel und Bild, die der Betreiber nach Liste füllt. Wähle den Weg mit den wenigsten Feldern und beschreibe ihn. Ohne Foto bleibt die Zeichnung.
3. Wortmarke unten rechts: In der Medienablage ein Haken „Mit Wortmarke versehen“ (Standard aus) und beim Hochladen eine zweite, gebrandete Fassung des Bildes: Wortmarke „SCHLÜSSELMACHER24“ mit orangefarbener 24 als Vektor in der Seitenschrift, unten rechts, mit Abstand zum Rand, halbtransparent auf einer ruhigen Fläche, Breite höchstens ein Fünftel des Bildes. Nutze die Bildverarbeitung, die der Bestand für die Größen der Medienablage schon einbindet (keine neue Bibliothek). Das Original bleibt unverändert gespeichert; die Seite nimmt die gebrandete Fassung nur, wenn der Haken gesetzt ist. Test mit einem erfundenen Testbild.
4. Alt-Text und Datenschutz: Alt-Text bleibt Pflicht, mit Hilfetext und Beispiel. Neu ein Pflichtfeld „Auf dem Bild sind“ (nichts davon · Fahrzeug mit Kennzeichen · Personen) und, wenn Kennzeichen oder Personen gewählt sind, die Bestätigungen „Kennzeichen unkenntlich gemacht“ beziehungsweise „Einwilligung der abgebildeten Personen liegt vor“; ohne Bestätigung lässt sich das Bild nicht auf der Seite verwenden. Kurzer Hinweistext, keine Rechtsberatung.
5. Ladezeit: Bilder über die Bildkomponente von Next mit festen Seitenverhältnissen, passenden Größenangaben und modernen Formaten; lies die Anleitung in `node_modules/next/dist/docs` zu Bildern und prüfe die erlaubten Quellen in `next.config.ts` (Datei nur ändern, wenn nötig; nenne es im Bericht). Bilder unterhalb des ersten Bildschirms werden nachgeladen; das größte Bild im ersten Bildschirm wird vorrangig geladen.
6. Betreiberanleitung `docs/betrieb/bilder-pflegen.md`: Foto aufnehmen (Querformat, Licht, ruhiger Hintergrund), hochladen, Alt-Text schreiben, Wortmarke, Bildstelle zuordnen.

## Stand der Regeln (vom Orchestrator, 16.11.2026, A-068 bis A-071)
- Schrift: Die kleinste Textstufe ist 14 px (`text-caption`); jede Beschriftung in einer Zeichnung ist auf dem Bildschirm mindestens 14 px groß. `src/app/(site)/schriftstufen.test.ts` und die Tests der Zeichnungen prüfen das; `src/components/visual/generators/**` fasst du nicht an.
- Überlauf: Freier Text in schmalen Zellen muss umbrechen können (kein `whitespace-nowrap` auf Text, dessen Länge der Betrieb bestimmt; lange Wörter mit `[overflow-wrap:anywhere]` oder genug Platz). Die Abnahme sucht auf allen Seiten bei sieben Fensterbreiten nach überlaufendem Text.
- Statische Seiten und Daten: Liest eine statisch erzeugte Seite Daten einer Sammlung oder eines Globals, braucht diese Sammlung die Erneuerungs-Hooks (`src/payload/hooks/revalidate.ts`), und ein Test hält das fest. Fehlt der Hook an einer Sammlung außerhalb deiner Schreibrechte, melde das als OFFENE FRAGE.
- Erzeugte Folgedateien: `src/payload-types.ts` und, bei neuen Admin-Bausteinen, `src/app/(payload)/admin/importMap.js` darfst du neu erzeugen; nenne die Änderung im Bericht.
- Migration: nur additiv; im `down` zuerst Fremdschlüssel, Indizes und Spalten mit `IF EXISTS`, dann Tabellen. Die Abnahme spielt `down` und `up` an einer Wegwerf-Datenbank zurück und vor.
- Was im Browser landet (A-071): Eine Datei, die ein Baustein mit „use client“ importiert, bekommt keine Importe von Serverlogik (Partner, Prüfliste, Ortsstamm, Datenbank). Eine Datei, aus der Serverbausteine vieler Seiten lesen, bindet keinen Client-Baustein ein: Werte und Hilfsfunktionen gehören in eine eigene Datei ohne Client-Baustein. Die Abnahme misst das Skript-Gewicht der Seiten gegen den Stand davor; jede Zunahme braucht einen Grund im Bericht.
- Texte im Admin (Feldbeschreibungen, Meldungen): ohne die Wörter, die das Prüfwerkzeug `werkzeuge/reste.mjs` als Entwurfsrest meldet (zum Beispiel „Platzhalter“, „Demo“, „Muster“), außer sie sind selbst das Thema; dann nenne die Stelle im Bericht.

## Schreibrechte
src/payload/collections/Medien.ts und die betroffenen Sammlungen (nur Bildfelder), neue Migration (`sicher.sh --pg -- npx payload migrate:create bilder`), src/migrations/index.ts, src/payload-types.ts, src/payload/hooks/** (Medien), src/lib/data/** (Mapping der Bildfelder), src/lib/types.ts (nur Bildtypen), src/components/ui/image-placeholder.tsx und die Bildkomponenten unter src/components/visual, Seiten nur für die Übergabe des Bildes an die Bildstelle, docs/betrieb/bilder-pflegen.md, _werkstatt/ausbau/BILDBEDARF.md, zugehörige Tests, _werkstatt/ausbau/berichte/FA-INHALT-04.md.
Nicht anfassen: Texte, Preise, Navigation, Rechtstexte.

## Prüfen
`_werkstatt/ausbau/werkzeuge/sicher.sh --json -- npx vitest run`, `… -- npm run typecheck`, `… -- npm run lint`, `… --pg -- npx vitest run -c vitest.db.config.ts`, `… --json -- npm run build`. Kein Server, kein git.

## Grenzen
G4, G6, G7, G8, G13 (keine Fotos ohne Freigabe committen; Testbilder sind erkennbar erfunden), R4, R10, R11. Texte kurz, ohne Gedankenstriche.

## Ausgabeformular
GEÄNDERTE DATEIEN · WAS UND WARUM · PRÜFUNG UND ERGEBNIS · BELEGE · OFFENE FRAGEN · FÜR MENSCHEN (Aufnahmeliste).
Markiere Unsicheres als OFFENE FRAGE statt zu raten, und erfülle nur deinen Auftrag.
=== ENDE FA-INHALT-04 · BEREIT ZUR RÜCKGABE ===
