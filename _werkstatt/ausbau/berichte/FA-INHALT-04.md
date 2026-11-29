# FA-INHALT-04 · Bericht Teil A · Bildstellen aus dem Admin füllbar, Alt-Text als Bedingung, Ladezeit

Anforderungen FA-20-01 bis FA-20-04 (Teil A: Punkte 1, 2 und 5) · Stand 29.11.2026 · Worktree `/home/user/sm24-magtec`, Branch `fa-inhalt04` auf 661ad8b · kein Commit, kein Server, kein Browser

## GEÄNDERTE DATEIEN

Neu:
- `src/lib/data/bildstellen-liste.ts`: Liste der 57 Bildstellen mit fester Zeichnung (Schlüssel, Seite, Lage, Motiv, Format, Foto oder Zeichnung), Beschriftung für den Admin, `istBildstelle`. Ohne Importe.
- `src/lib/data/bildstellen.ts`: Global lesen (`bildstellenAusGlobal`), gelesene Zuordnung prüfen (`bildstellenGeprueft`), doppelte Stellen finden.
- `src/lib/data/medien.ts`: die eine Prüfung, ob ein Foto auf die Seite darf (`fuerSeiteFreigegeben`), `medienFuerSeite`, `medienPfad` (aus `payload-mapping.ts` hierher verlegt, dort weiter exportiert).
- `src/components/ui/bildstelle.ts`: Übergabe an die Bildstelle (`mitFoto`, `hinweisMitFoto`, `fotosFuer`); nur Typ-Importe, kein Bezug zur Datenschicht, damit Client-Bausteine sie nutzen dürfen.
- `src/components/ui/kopf-bildstelle.tsx`: Serverbaustein für das Bild im Kopf der Seite (Foto lädt sofort und mit hoher Priorität, sonst genau `ImagePlaceholder`).
- `src/payload/globals/Bildstellen.ts`: Global „Bildstellen“, Gruppe Inhalte.
- `src/migrations/20261128_234244_bilder.ts` und `.json` (erzeugt mit `sicher.sh --pg -- npx payload migrate:create bilder` an der Wegwerf-Datenbank `sm24_inhalt04`; Kopfkommentar und `down` von Hand).
- Tests: `src/lib/data/bildstellen.test.ts` (25), `src/lib/data/medien.test.ts` (8), `src/lib/data/bildstellen.db.test.ts` (4).

Geändert, Datenmodell und Datenschicht:
- `src/payload/collections/Fahrzeugmarken.ts`: je Modell ein freiwilliges Feld „Foto der Modellseite“ (Upload, Medienablage). Sonst nichts.
- `src/payload.config.ts`: Global eingetragen (nach den Erklärtexten). Nicht in den Schreibrechten genannt, für ein Global aber nötig.
- `src/lib/livegang-pruefung.ts`: `bildstellen` in `NICHT_GEPRUEFT` (kein eigener Text). Nicht in den Schreibrechten genannt; der DB-Test `livegang-kontakte.db.test.ts` verlangt für jedes Global genau eine Liste.
- `src/lib/types.ts`: `ImageSlot.stelle`, `Bildstellenfotos`, `VehicleModel.bild`, Weitergabe des Typs `BildstellenSchluessel`.
- `src/lib/data/payload-mapping.ts`: alle Bildfelder über `medienFuerSeite`; Modellfoto in `fahrzeugmarkeZuSeite`.
- `src/lib/data/adapter.ts`, `json-adapter.ts`, `payload-adapter.ts`, `index.ts`, `defaults/index.ts`: Sammlung `bildstellen` der Datenschicht, `getBildstellen()`.
- `src/migrations/index.ts`: neue Migration.
- `src/payload-types.ts`: neu erzeugt (`sicher.sh --json -- npx payload generate:types`), nur Ergänzungen (+107 Zeilen: `Bildstellen`, `BildstellenSelect`, `bild` am Modell).
- `src/components/ui/image-placeholder.tsx`: nur Kommentar (Rangfolge und Herkunft des Fotos). Code unverändert.

Geändert, Übergabe des Fotos an die Bildstelle (Seiten und Bausteine):
- Startseite `src/app/(site)/page.tsx` (Kopfbild; die Legende „Rohling / gefrästes Profil“ unter 640 px nur zur Zeichnung).
- Autoschlüssel: `autoschluessel/page.tsx`, `fahrzeugoeffnung`, `funkschluessel`, `kopieren`, `nachmachen`, `programmieren`, `schluesselbart-fraesen`, `schluesselverlust`, `smart-key`, `marken/page.tsx`, `marken/[make]/page.tsx`, `marken/[make]/[model]/page.tsx`, `anfrage/page.tsx` und `anfrage/assistent.tsx` (dort die Schlüssel der fünf Infokästen „Schlüsselart“ in `SCHLUESSELART_STELLE`).
- `schluessel-nach-vorlage/page.tsx`, `gleichschliessende-zylinder/page.tsx`, `bks-pz-88/page.tsx`, `abus-magtec/page.tsx`, `warenkorb/page.tsx` und `warenkorb-ansicht.tsx`.
- `schliessanlagen/page.tsx`, `schliessanlagen/konfigurator/page.tsx` und `projekt-konfigurator.tsx`, `src/components/schliessanlagen/system-erklaerung.tsx` (nur `stelle` an den Zeichnungen und `schliesssystemeMit(texte, fotos)`).
- `elektronische-zutrittsloesungen/page.tsx` und die vier Objektseiten, `src/components/zutritt/objekte.ts`, `objekt-seite.tsx`, `buero-beispiel.tsx`.
- `sicherheitstechnik/page.tsx`, `sicherheitstechnik/sicherheitscheck/page.tsx` und `sicherheitscheck.tsx`, `tuer-und-schliesstechnik/page.tsx`, `standorte/page.tsx`, `service-und-termin/kontakt/page.tsx`, `service-und-termin/vor-ort/page.tsx`.
- `src/components/autoschluessel/key-kinds.tsx`: nur `stelle` an der Grafik des Infokastens „Schlüsselarten“. `optionen.ts` bleibt unverändert (siehe WAS UND WARUM, Punkt 5).
- Nur Kopfbild mit Vorrang (Punkt 5), ohne neue Bildstelle: `ratgeber/[slug]/page.tsx`, `schluessel-nach-code/[slug]/page.tsx`.

Geändert, bestehende Tests:
- Datenschicht-Attrappe um `getBildstellen` ergänzt (leere Zuordnung): `abus-magtec/page.test.tsx`, `abus-magtec/verlinkung.test.tsx`, `bks-pz-88/page.test.tsx`, `gleichschliessende-zylinder/page.test.tsx`, `gleichschliessende-zylinder/bks-pz88-abschnitt.test.tsx`, `elektronische-zutrittsloesungen/{anfrage-hinweis,bausteine,produkte-abschnitt,systeme}.test.tsx`.
- Neue Fälle: `schliessanlagen/page.test.tsx` (+2, Foto statt Zeichnung auf der Seite), `elektronische-zutrittsloesungen/objektseiten.test.tsx` (+1), `src/components/ui/image-placeholder.test.tsx` (+5).
- Testbilder mit Alternativtext statt leer (siehe WAS UND WARUM, Punkt 3): `src/lib/data/payload-mapping.test.ts` (4 Fixtures), `schluessel-nach-code/shop-seiten.test.tsx` (1 Fixture).

Dokumentation: `_werkstatt/ausbau/BILDBEDARF.md` (Spalte „füllbar“, geklärte Stellen, neue Zählung), dieser Bericht.

Nicht angefasst: `src/payload/collections/Medien.ts` und die Hooks der Medienablage, `next.config.ts`, `src/app/(payload)/admin/importMap.js` (keine neuen Admin-Bausteine), `src/components/visual/generators/**`, `bild-flaeche.tsx`, `info-tip.tsx`, Texte, Preise, Navigation, Rechtstexte, die 34 Beispielbilder der Formulare, `docs/betrieb/bilder-pflegen.md` (Teil B).

## WAS UND WARUM

1. **Bildstellen-Verzeichnis (Punkt 1)** lag vor. Nachgezogen: Spalte „füllbar“ für alle 69 Positionen in Teil B1, Fundstellen auf den neuen Stand, „unklar“ markierte Renderstellen geklärt (Glossar /schliessanlagen, Infokästen der Markenseiten und des Assistenten, Objektseiten, Fotobeispiele der Fahrzeugklassen, `planungBild`, Leistungsseiten, Tutorials, Messfoto im Konfigurator, `infoFeld`). Neue Zählung: 269 sichtbare Bildstellen, davon 235 aus dem Admin füllbar, 34 Beispielbilder in Formularen; 39 Vorschaubilder; gesamt 308. Fünf Positionen fallen aus der ersten Zählung (274) heraus: vier Zeichnungen in `system-erklaerung.tsx` stehen nicht auf der Seite (die vier Systeme zeigt der interaktive Plan), und die Ausweichstelle der Markenseite ist dieselbe Stelle wie das bestehende Feld `Fahrzeugmarken.bild`. Nr. 4 (Funkschlüssel, Infokasten) war als Zeichnung geführt, die Notiz verlangt ein eigenes Foto; jetzt in der Aufnahmeliste.

2. **Jede Bildstelle aus dem Admin füllbar (Punkt 2), Weg mit den wenigsten Feldern:**
   - **Global „Bildstellen“** (Inhalte) mit einer Liste „Fotos“ aus genau zwei Feldern: `stelle` (Pflichtauswahl aus `bildstellen-liste.ts`, Beschriftung „Seite › Lage: Motiv (Format)“, bei Zeichnungen mit dem Wort „Zeichnung“) und `bild` (Pflicht, Medienablage). Damit sind 63 sichtbare Positionen mit 57 Schlüsseln füllbar; gleiche Motive teilen sich einen Schlüssel (Transponder, Schlüsselbart, Smart Key mit Notschlüssel, Schließstelle, Sicherungskarte; der Warenkorb nimmt das Produktfoto von BKS PZ 88 und ABUS Magtec.1500).
   - **Warum Global und nicht Sammlung, warum nicht je Seite ein Feld:** Ein Feld je Stelle wären 57 Upload-Felder an zehn Sammlungen und Seiten ohne Datensatz (Startseite, Konfiguratoren, Warenkorb haben keinen). Eine Sammlung bräuchte zusätzlich eine Spalte in `payload_locked_documents_rels`, eine eindeutige Spalte und Hooks für Ändern und Löschen. Das Global hat eine Seite mit allen Zuordnungen, einen Erneuerungs-Hook und dieselbe Prüfung „nur einmal“ wie die Erklärtexte (FA-INHALT-06).
   - **Keine verwaisten Einträge:** Der Schlüssel ist eine Auswahl aus der Liste im Code (Postgres-Typ). Im Code trägt jede Bildstelle denselben Schlüssel (`ImageSlot.stelle`). Ein Test liest den Quelltext: jeder Schlüssel der Liste steht an einer Bildstelle, jede Bildstelle nennt einen Schlüssel der Liste, jede Datei mit Bildstelle reicht das Foto weiter (oder ihr Verbraucher), und jede Seite gibt ihren Client-Bausteinen genau die Fotos ihrer Stellen. Doppelte Stellen lehnt das Speichern mit Klartextmeldung ab, unbekannte lässt die Auswahl nicht zu, `maxRows` begrenzt die Zeilen.
   - **Modellseiten (Nr. 8):** Die Stelle gibt es je Modell, ein fester Schlüssel passt nicht. Deshalb ein freiwilliges Upload-Feld am Modell (Fahrzeugmarken › Modelle › „Foto der Modellseite“), ohne Motiv- und Formatfeld (Format 16:9 aus dem Code).
   - **Übergabe:** Die Seiten lesen `getBildstellen()` einmal (je Anfrage zwischengespeichert) und reichen das Foto mit `mitFoto(slot, fotos)` bzw. `hinweisMitFoto(hint, fotos)` an die Bildstelle. Client-Bausteine (Assistent, Konfigurator Schließanlage, Sicherheitscheck, Warenkorb) bekommen über `fotosFuer` nur die Fotos ihrer Stellen. Ein Foto aus dem Datensatz bleibt vorn.
   - **Ohne Foto bleibt die Zeichnung, die Seite bricht nie:** Ohne Zeile, ohne Datenbank (JSON-Modus: leere Zuordnung aus den Defaults, keine Datei unter `content/` nötig) oder bei einem Lesefehler (Warnung im Protokoll) ist die Zuordnung leer.
   - **Statische Seiten werden erneuert:** Global `afterChange: nachGlobalAenderung`; Fahrzeugmarken und Medien hatten `erneuernHooks` schon. Tests halten alle drei fest.
   - **Migration** nur additiv: Typ `enum_bildstellen_fotos_stelle`, Tabellen `bildstellen` und `bildstellen_fotos` (Fremdschlüssel auf `medien`, `ON DELETE set null`), Spalte `bild_id` in `fahrzeugmarken_modelle` und `_fahrzeugmarken_v_version_modelle` mit Fremdschlüssel und Index. Das erzeugte `up` enthielt nur diese Änderungen (gegen den Schnappschuss von `20261128_224250_seo_canonical`); herausnehmen musste ich nichts. `down` von Hand: Fremdschlüssel, Indizes, Spalten mit `IF EXISTS`, dann Tabellen, zuletzt der Typ.

3. **Foto nur mit Alternativtext:** Geprüft: `Medien.alt` ist Pflicht (`required: true`). Payload lehnt einen leeren Text ab, nimmt aber einen Text nur aus Leerzeichen an. Die eine Prüfung `fuerSeiteFreigegeben` (`src/lib/data/medien.ts`) verlangt deshalb einen Text nach dem Abschneiden der Ränder. Jedes Foto der Seite läuft über `medienFuerSeite`: alle Bildfelder der Sammlungen, Galerien, Varianten, Umbau-Beispiele, Herstellerlogos, Vorschaubild der Tutorials, Vorschaubilder für soziale Netzwerke, das Global und das Modellfoto. Verhaltensänderung: Bisher stand bei leerem Alternativtext das Motiv als Ersatz; jetzt erscheint ohne Alternativtext kein Foto, die Stelle zeigt ihre Zeichnung. Fünf bestehende Test-Fixtures hatten `alt: ''` und den Ersatz erwartet; sie haben jetzt einen Alternativtext (keine Prüfung gelockert, die alte Ersatzregel ist entfallen). Die Bestätigungen zu Kennzeichen und Personen baut Teil B (siehe „Stand für Teil B“).

4. **Ladezeit (Punkt 5):** Fotos laufen über `next/image` mit `fill` in einer Fläche mit festem Seitenverhältnis (kein Springen), mit `sizes` und `srcSet`, ausgeliefert über die Bildoptimierung (Next 16 Standard `formats: ['image/webp']`). Unterhalb des ersten Bildschirms lädt `next/image` erst beim Scrollen (Standard `loading="lazy"`). Das größte Bild im ersten Bildschirm (Kopf der Seite) lädt über den neuen Serverbaustein `KopfBildstelle` sofort und mit hoher Priorität (`loading="eager"`, `fetchPriority="high"`; laut `node_modules/next/dist/docs/01-app/03-api-reference/02-components/image.md` ist `priority` seit Next 16 abgelöst, `preload` nur in Ausnahmefällen; React setzt dazu einen Vorlade-Hinweis in den Kopf). Eingesetzt an zehn Kopfbildern: Startseite, Gleichschließende Zylinder, BKS PZ 88, ABUS Magtec.1500, Schließanlagen, Tür- und Schließtechnik, Standorte, Modellseiten, Ratgeber-Beitrag, Codeprodukt mit Foto. Vorschaubilder im Warenkorb mit `sizes="9rem"` statt halber Bildschirmbreite. `next.config.ts` unverändert: Fotos sind lokale Pfade unter `/api/medien/file/` ohne Suchparameter (`medienPfad`), dafür braucht es keine Freigabe.

5. **Skript-Gewicht (A-071):** Die Bildstelle bleibt Serverbaustein ohne Datenzugriff; `ImagePlaceholder` und `FotoFlaeche` sind im Code unverändert, weil Client-Bausteine sie laden (`InfoTip`, `photo-upload-voll.tsx`). Zwei Zwischenstände habe ich nach Messung zurückgenommen: `vorrang` in `FotoFlaeche` (+60 B im gemeinsamen Client-Chunk von 118 Seiten) und die fünf Schlüssel in `optionen.ts` (+190 B auf sieben Anfrageseiten, die das Modul nur für die Fotoplätze laden). Jetzt steht das vorrangige Laden nur im Serverbaustein `KopfBildstelle`, den kein Client-Baustein lädt (Test), und die Schlüssel der Schlüsselarten stehen im Assistenten. Übrig bleibt eine Zunahme nur auf den vier Routen, deren Client-Bausteine Fotos aus „Bildstellen“ zeigen; Zahlen unter PRÜFUNG.

## PRÜFUNG UND ERGEBNIS

| Prüfung | Befehl | Ergebnis |
|---|---|---|
| Typprüfung | `sicher.sh --json -- npm run typecheck` | ohne Fehler |
| Lint | `sicher.sh --json -- npm run lint` | ohne Fehler |
| Unit-Tests | `sicher.sh --json -- npx vitest run` | 334 Dateien, **5594 grün**, 2 übersprungen (Bestand in `scripts/`); vorher 5553 |
| DB-Tests | `sicher.sh --pg -- env SM24_TEST_PG_PORT=5437 npx vitest run --config vitest.db.config.ts` | 39 Dateien, **227 grün**; vorher 223 (+4 aus `bildstellen.db.test.ts`) |
| Build | `sicher.sh --json -- npm run build` (ohne Datenbank, Inhalte aus content/*.json) | ohne Fehler, **206/206** Seiten erzeugt |
| Migration | an `sm24_inhalt04` (5433): `migrate`, `migrate:down`, `migrate`, `migrate:down`, das `down`-SQL ein zweites Mal auf leerem Stand, `migrate` | jeweils ohne Fehler; nach `up` 166 Tabellen, 1 Typ, 2 Modellspalten; nach `down` 164 Tabellen, kein Typ, keine Spalte; zweites `down` nur Hinweise „does not exist, skipping“ |
| Entwurfsreste | `reste.mjs --quellen code,quelltext` (Protokoll im Notizordner) | keine Funde in neuen oder geänderten Dateien; die 10 Funde des Laufs sind Bestand in `src/lib/pdf/partnervertrag.ts` |
| Skript-Gewicht | Build vorher (Stand 661ad8b, im Worktree gebaut) gegen nachher; Skripte der 168 vorgerenderten Seiten und Client-Chunks der 96 Routen aus den Manifesten (Skript im Notizordner, kein Server) | 165 von 168 Seiten und 92 von 96 Routen Byte für Byte gleich. Zunahme mit Grund: `/autoschluessel/anfrage` +651 B (gzip +231), `/schliessanlagen/konfigurator` +498 B (+161), `/warenkorb` +462 B (+169), `/sicherheitstechnik/sicherheitscheck` +321 B (+149). Grund jeweils: die Übergabe (`mitFoto`/`hinweisMitFoto`, rund 150 B), die Schlüssel der eigenen Bildstellen und die neue Eigenschaft `bildstellen`; nur diese Client-Bausteine zeigen Fotos aus dem Global. Anzahl der Skripte überall gleich. |

Die Wegwerf-Datenbank `sm24_inhalt04` ist gelöscht. Andere Datenbanken auf 5433 habe ich nicht berührt. Der leere Ordner `media/` (vom DB-Test, Testbilder dort wieder gelöscht) ist entfernt.

## BELEGE

- Liste ↔ Code: `bildstellen.test.ts` findet 57 Schlüssel in der Liste und 57 im Code, keinen unbekannten; fünf Schlüssel stehen an zwei Stellen (gleiches Motiv).
- Foto statt Zeichnung auf der Seite: `schliessanlagen/page.test.tsx` rendert die Seite mit drei erfundenen Testbildern: Kopfbild mit `fetchPriority="high" loading="eager"`, die beiden anderen mit `loading="lazy"`, ohne Eintrag kein Foto. `objektseiten.test.tsx`: Foto an Bereich und Planung der Hotelseite, nicht auf der Klinikseite.
- Alternativtext: `medien.test.ts` (leer, nur Leerzeichen, fehlend: kein Foto; Bildfeld einer Sammlung ohne Alternativtext zeigt die Zeichnung); `bildstellen.db.test.ts`: die Medienablage lehnt ein Bild ohne Alternativtext ab, ein Bild mit Alternativtext aus Leerzeichen speichert sie, die Seite bekommt es nicht.
- DB: Global speichert eine Stelle, die Datenschicht liefert Pfad `/api/medien/file/testbild-bildstelle….png` und Alternativtext; doppelte Stelle: „Jede Bildstelle darf es nur einmal geben. Doppelt: Kontakt › neben der Anfahrt: …“; unbekannte Stelle und Zeile ohne Foto abgelehnt; Modellfoto kommt nur am ersten Modell an.
- Testbild: einfarbig graues PNG 64 × 48, im Test mit `sharp` erzeugt, danach gelöscht. Kein Foto im Repo.

## OFFENE FRAGEN

1. **Infokästen:** `InfoTip` zeigt ein Foto mit der Größenangabe des Standards (halbe bzw. ganze Bildschirmbreite), obwohl der Kasten schmal ist. Eine passende Angabe kostet etwa 40 B im gemeinsamen Client-Chunk aller Seiten (A-071). Soll ich das nachziehen, sobald Fotos da sind?
2. **Bildgröße im Kopf:** `medienFuerSeite` nimmt wie bisher die mittlere Größe (960 px) als Quelle. Für große Kopfbilder auf hochauflösenden Bildschirmen wäre die große Größe (1600 px) schärfer, aber schwerer. Bestand, nicht geändert.
3. **AVIF:** Nicht eingeschaltet (`next.config.ts` unverändert, WebP ist Standard). AVIF wäre kleiner, kostet aber Rechenzeit und Speicher je Format. Entscheidung des Inhabers bzw. des Orchestrators.
4. **Zeichnungen durch Fotos ersetzen:** 23 der 57 Stellen sind Zeichnungen (Messzeichnungen, Schemata, Einsatzgebiete). Der Admin lässt dort ein Foto zu und kennzeichnet sie als „Zeichnung“. Unter der Stifte-Zeichnung auf /gleichschliessende-zylinder bleibt die Bildunterschrift „Im Zylinder: Der passende Schlüssel hebt jeden Stift bis an die Trennlinie“ stehen; sie passt nur zu einem Schnittfoto.
5. **Vier Zeichnungen ohne Anzeige** in `system-erklaerung.tsx` (Feld `figure` der vier Systeme): toter Code, nicht entfernt (außerhalb des Auftrags).
6. **Texte in `Medien.ts`** („ersetzt es den Platzhalter“) gehören zu Teil B.

## FÜR MENSCHEN

Aufnahmeliste: `_werkstatt/ausbau/BILDBEDARF.md`, Teil A (nach Seiten, je Motiv ein Satz, Format, Hinweis zu Kennzeichen und Personen). Neu darin: das Foto der Bauteile eines Funkschlüssels.

So kommt ein Foto auf die Seite (bis zur Anleitung aus Teil B):
1. Foto hochladen unter Inhalte › Medien, mit Bildbeschreibung (Alternativtext). Ohne Beschreibung erscheint es nicht.
2. Bei Produkten, Ratgebern, Leistungsseiten, Tutorials, Marken und im Zylinderkatalog: Foto direkt am Datensatz wählen. Bei Modellen: Fahrzeugmarken › Marke › Modelle › „Foto der Modellseite“.
3. Für alle anderen Stellen: Inhalte › Bildstellen › Foto hinzufügen, Stelle wählen (Seite, Lage, Motiv, Format), Foto wählen, speichern. Die Seite zeigt das Foto statt der Zeichnung, zugeschnitten auf das Format. Zeile löschen bringt die Zeichnung zurück.

Zahlen: 269 sichtbare Bildstellen, 235 davon aus dem Admin füllbar (57 Stellen über „Bildstellen“), 34 Beispielbilder in Formularen bleiben, wie sie sind.

## Stand für Teil B

- **Die eine Prüfung:** `fuerSeiteFreigegeben(bild: MedienFreigabe)` in `src/lib/data/medien.ts`, heute `MedienFreigabe = Pick<Medien, 'alt'>` und nur die Bedingung „Alternativtext nach dem Abschneiden der Ränder nicht leer“. Teil B erweitert den `Pick` um die neuen Felder („Auf dem Bild sind“, „Kennzeichen unkenntlich gemacht“, „Einwilligung liegt vor“) und ergänzt genau eine Bedingung. Sonst muss nichts geändert werden.
- **Jedes Foto der Seite läuft darüber:** `medienFuerSeite` ruft die Prüfung auf; Aufrufer sind `bildZuSeite` (alle `bildFeld`-Gruppen: Produkte, Fahrzeugmarken, Kategorien, Leistungsseiten, Ratgeber, Seitenabschnitte, Tutorial-Schritte, Zylinderkatalog, `seo.socialBild`), `weitereBilder` (Codeprodukte, Artikel), Variantenbild, Umbau vorher/nachher, Herstellerlogo, Tutorial-Vorschaubild, `bildstellenAusGlobal` (Global „Bildstellen“) und das Modellfoto in `fahrzeugmarkeZuSeite`. Alle lesen mit `depth: 1`, haben also das volle Medien-Dokument mit den neuen Feldern. `bildstellenGeprueft` prüft danach nur noch die Form des fertigen Bildes und muss nicht angepasst werden.
- **Gebrandete Fassung:** Die Wahl der Datei steht ebenfalls nur in `medienFuerSeite` (`sizes.mittel ?? url`); dort kann Teil B die Fassung mit Wortmarke wählen, wenn der Haken gesetzt ist.
- **Bestand „heute schon auf der Seite“:** Ein Medien-Eintrag steht auf der Seite, wenn er an einer der Relationen hängt, die BILDBEDARF.md Teil C nennt; neu dazu `bildstellen_fotos.bild_id` und `fahrzeugmarken_modelle.bild_id` (Fassungen: `_fahrzeugmarken_v_version_modelle.bild_id`). Fotos gibt es heute keine (MA-05).
- **Kundenuploads** (`kundendateien`, `interne-dateien`) laufen nicht über `medienFuerSeite` (`medienPfad` nimmt nur `/api/medien/file/`).
- **Tests zum Anknüpfen:** `src/lib/data/medien.test.ts` (Block „fuerSeiteFreigegeben: die eine Prüfung“), `src/lib/data/bildstellen.db.test.ts` (erzeugt ein einfarbiges PNG mit `sharp`, legt es in der Medienablage an und löscht es wieder; Muster für „Original bleibt bytegleich“ und „Bild mit Personen ohne Bestätigung erscheint nicht“).
- **Admin:** Das Feld `bild` im Global und am Modell hat keine `filterOptions`; ein nicht freigegebenes Foto lässt sich zuordnen, erscheint aber nicht. Teil B kann dort einen Hinweis oder einen Filter ergänzen.
- **Migration:** Die von Teil B kommt nach `20261128_234244_bilder`.
- `Medien.ts` und die Hooks der Medienablage sind unverändert.

## Abnahme durch den Orchestrator (29.11.2026, gegen 01:25 MEZ)
- Migration gelesen: nur neuer Typ, zwei neue Tabellen, je eine freiwillige Spalte `bild_id` am Fahrzeugmodell und in dessen Versionstabelle, Fremdschlüssel und Indizes; `down` mit `IF EXISTS` in richtiger Reihenfolge. Übernommen als 36662d9 auf dem Stand 390d334.
- Gemeinsamer Stand: Typprüfung, Lint, Unit 5596, DB 227 grün; Build mit neuer, leerer Datenbank `sm24_frisch_5`: Migrationen bis `20261128_234244_bilder`, Livegang-Prüfung ohne Fund, 206/206. Browser (iPhone 13, Desktop) auf zwölf betroffenen Seiten: 200, keine Konsolenfehler, kein seitliches Überlaufen; Sichtprobe `/schliessanlagen`: Zeichnungen unverändert. Datenbank gelöscht.
- Offene Fragen: (1) `sizes` im Infokasten erst, wenn Fotos da sind; (2) Kopfbild bleibt bei 960 px; (3) AVIF bleibt aus; (4) Bildunterschrift der Stifte-Zeichnung: vorgemerkt für den Tag, an dem dort ein Foto eingesetzt wird; (5) toter Code `figure`: bleibt bis zu einem Aufräumpaket.
