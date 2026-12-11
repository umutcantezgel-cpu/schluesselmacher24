# FA-SEO-01D · Canonical im Admin, Haken „Nicht in Suchmaschinen aufnehmen“ in jeder Sammlung, Länge und Breite der SEO-Texte

Rolle Baumeister · Stand 2026-11-28 · Worktree `/home/user/sm24-magtec` (Branch fa-seo01d auf a300613) · ändert das Datenschema (ein Feld) · ohne git, ohne Server · Anforderungen FA-22-42 bis FA-22-45, FA-25-04, Zusatz FA-25-00

## GEÄNDERTE DATEIEN

Neu
- `src/lib/seo/kanonisch.ts`: die eine Stelle für die Entscheidung. Feldprüfung (`canonicalLesen`, `canonicalPruefen`, `canonicalZumSpeichern`), Entscheidung (`kanonischeAdresse`, `istZweitfassung`) und `seoAdresse` für `generateMetadata`. Reine Funktionen, keine Datenzugriffe.
- `src/lib/seo/seiten-seo.ts`: `seoDerSeite(pfad)` liest die SEO-Angaben eines Seitentexts zur Adresse (nur für die neun Seiten der Fahrzeugklassen, deren Metadaten aus einer gemeinsamen Vorlage kommen).
- `src/lib/seo/kanonisch.test.ts` (17 Tests)
- `src/payload/components/seo-laenge.ts` (Rechnung) und `src/payload/components/SeoLaenge.tsx` (Anzeige im Admin, „use client“), `src/payload/components/seo-laenge.test.ts` (9 Tests)
- `src/migrations/20261128_224250_seo_canonical.ts` und `.json`
- `src/app/(site)/seo-canonical.test.ts` (16 Tests)
- `src/payload/seo-canonical.db.test.ts` (5 DB-Tests)
- dieser Bericht

Geändert
- `src/payload/fields/gemeinsam.ts`, nur `seoFeld()`: Feld `canonical`, Hilfetext am Haken, Hinweis zum Titel, Anzeige unter Titel und Beschreibung
- `src/lib/types.ts`, nur `SeoFields`: `canonical?: string`
- `src/lib/data/payload-mapping.ts`, nur SEO-Abbildung: `seoZuSeite`, `eigeneSeoZuSeite`, `seoZuPayload`
- `src/app/sitemap.ts`
- 69 Seitenvorlagen unter `src/app/(site)`: je die Zeile der Canonical-Adresse (bei `schluessel-nach-code/page.tsx` zwei Zeilen) und der Import, mit dem Edit-Werkzeug
- `src/migrations/index.ts`, `src/payload-types.ts` (neu erzeugt: Feld `canonical` in acht Sammlungen, neue Hinweistexte), `src/app/(payload)/admin/importMap.js` (neu erzeugt: zwei Einträge für `SeoLaenge`)
- Tests: `src/app/sitemap.test.ts` (+5), `src/lib/data/payload-mapping.test.ts` (+3), `src/payload/tutorials.db.test.ts` (Nachzug, siehe OFFENE FRAGEN 1)
- `docs/betrieb/admin-alltag.md`: ein Absatz „Suchmaschinen: Titel, Beschreibung, Canonical und Haken“ in Abschnitt 7, dazu ein berichtigter Satz bei den Partnerseiten (siehe OFFENE FRAGEN 2)

## WAS UND WARUM

1. Erhebung neu (Stand 28.11.). `seoFeld()` nutzen heute **acht** Sammlungen, nicht sieben: Seiten, Leistungsseiten, Ratgeber, Produkte, Kategorien, Einsatzgebiete, Fahrzeugmarken und neu **Tutorials** (FA-INHALT-01). Alle acht bekommen das Feld.
   - 82 Seitenvorlagen setzen eine eigene canonical. **69 davon lesen SEO-Angaben aus einer der acht Sammlungen und sind umgestellt (70 Zeilen)**:
     - Seiten: 59 Vorlagen. 45 lesen `page?.seo` direkt (darunter die neuen `/bks-pz-88/**`, `/abus-magtec/**`, die vier Objektseiten unter `/elektronische-zutrittsloesungen/`, `/artikel`, Startseite), die Auffangroute für eigene Inhaltsseiten, die vier Partnerseiten (über `getPageContent(ROUTE)`) und die neun Seiten der Fahrzeugklassen (über `seoDerSeite`).
     - Leistungsseiten 2 (`tuer-und-schliesstechnik/[slug]`, `sicherheitstechnik/[slug]`), Ratgeber 1, Produkte 2 (Codelinie, Artikel samt Varianten unter `/artikel/[slug]`), Kategorien 2 (Artikelliste, Code-Kategorie), Einsatzgebiete 1, Fahrzeugmarken 1, Tutorials 1.
   - **13 bleiben, wie sie sind**, weil ihre Metadaten keine SEO-Angaben aus den Sammlungen lesen: `beratung`, `ratgeber` (Übersicht), `rechtliches/versand-und-zahlung`, `schliessanlagen/konfigurator/schliessplan`, `service-und-termin/{anfrage,kontakt,terminstatus,vor-ort}`, `shop`, `standorte` (Übersicht), `tutorials` (Übersicht), `schluessel-nach-code/hersteller/[hersteller]` (Stammliste ohne seoFeld) und die Modellseite (eigene SEO-Felder der Modelle ohne seoFeld). Ein Quelltext-Test hält beide Listen fest.
2. Feld „Canonical (nur bei Bedarf)“ in `seoFeld()`, Text, freiwillig, nach dem Haken.
   - Angenommen: ein Pfad ab `/` (Kleinbuchstaben, Ziffern, Bindestriche; Schrägstrich am Ende wird entfernt) oder eine volle `https`-Adresse auf `schluesselmacher24.de` oder `www.schluesselmacher24.de`, auch ohne `https://`. Beim Speichern (Hook `beforeValidate` und `beforeChange`) wird sie auf den Pfad gekürzt, leer wird `null`.
   - Abgelehnt, mit Meldung in Alltagssprache: fremde Domains (auch `//host`, Rückstrich, Nutzerteil, anderer Port, Subdomain-Tricks), andere Protokolle (`http`, `javascript`, `mailto` …), `/admin`, `/api`, `/kasse`, `/warenkorb`, `/bestellung`, `/auftrag-bestaetigen`, `/autoschluessel/termin-buchen`, `/service-und-termin/terminstatus` samt allem darunter, Suchteil und Sprungmarke, Großbuchstaben und Umlaute, und Pfade, deren erster Abschnitt keine Route der Website ist (Liste `VORHANDENE_ROUTEN`; ein einzelner Abschnitt darf die Adresse einer eigenen Inhaltsseite sein).
   - Hilfetext: wann man das Feld braucht (zwei Seiten mit fast gleichem Inhalt, Eintrag bei der Nebenseite), dass es sonst leer bleibt, dass die Nebenseite aus der Sitemap fällt und dass der Haken gewinnt. Der Haken hat jetzt selbst einen Hilfetext.
3. Lesemodell und Abbildung: `SeoFields.canonical?: string`, hin und zurück in den drei Abbildungsfunktionen. Ein Canonical allein zählt bei Kategorien und Marken als gepflegte Angabe. Im JSON-Rückfall erlaubt; kein Bestandseintrag in `content/*.json` oder in den Defaults bekommt einen Wert (Test).
4. Eine Stelle für die Entscheidung: `kanonischeAdresse(seo, berechnet)` nimmt den Eintrag, wenn er gültig ist, sonst die berechnete Adresse. Mit Haken gilt die berechnete Adresse. Ein Eintrag auf die eigene Adresse gilt als leer. Ein ungültiger Eintrag (etwa von Hand in einer JSON-Datei) wird übergangen. `seoAdresse(seo, { canonical: berechnet })` gibt `alternates.canonical` und, nur mit Haken, `robots: { index: false, follow: true }` zurück; ohne Haken fehlt `robots` ganz, damit die eigene Regel der Seite und die Umgebungssperre des Layouts gelten. Seiten mit eigener robots-Regel (Beispiele, Ortsseite ohne Substanz, pausierte Rubrik, Leistungsseiten mit `follow: false`) setzen sie wie bisher danach und behalten sie.
5. Folgen:
   - Sitemap: Eine Zweitfassung (Canonical auf eine andere Adresse) fehlt, in allen acht Sammlungen, auch bei den festen Seiten über ihren Seitentext. Dieselbe Regel wie in den Metadaten (`eigeneHauptadresse` in `sitemap.ts`).
   - Strukturdaten und Brotkrumen lesen den Eintrag nicht und behalten die eigene Adresse (Test über `src/components/seo/**`).
   - noindex und Canonical zugleich: noindex gewinnt (Metadaten und Sitemap), der Hilfetext sagt es.
6. Der Haken „Nicht in Suchmaschinen aufnehmen“ je Sammlung geprüft (Meta-Angabe und Sitemap):
   - **Wirkte nicht und ist an der Quelle behoben:**
     - **Seiten**, feste Seiten: 56 der 59 Vorlagen beachteten den Haken weder in der Meta-Angabe noch in der Sitemap (nur Auffangroute, `/artikel` und `/autoschluessel/gehaeuse/teile` taten es). Jetzt über `seoAdresse` und die Sitemap-Regel. Bestand: kein Seitentext trägt den Haken, es ändert sich also nichts an der heutigen Indexierung.
     - **Ratgeber**: weder Meta-Angabe noch Sitemap (bekannt aus FA-SEO-01 Punkt 5). Jetzt beides. Kein Ratgeber trägt den Haken.
   - **Wirkte schon**: Leistungsseiten, Produkte (Codelinie, Artikel), Kategorien (beide Listen), Einsatzgebiete, Fahrzeugmarken, Tutorials. Unverändert, jetzt mit Test.
   - Je Sammlung ein Test in der Sitemap (`sitemap.test.ts`) und in den Metadaten (`seo-canonical.test.ts`).
7. FA-25-00, Länge und Breite im Admin: Unter Seitentitel und Beschreibung steht eine Anzeige (`afterInput`, Client-Baustein `SeoLaenge.tsx`). Titel: Zeichen und Breite samt Zusatz „| SCHLÜSSELMACHER24“, gemessen mit `src/lib/titelbreite.ts`, gelb über 580 px; ein Titel, der die Marke schon enthält (Startseite), wird so gemessen, wie er steht. Beschreibung: Zeichen, gelb unter 120 und über 160. Nur Hinweis, speichern geht immer; die alten Höchstlängen 90 und 320 bleiben. Der Hinweistext zum Titel nennt jetzt „Mit Zusatz höchstens 580 px breit, das sind etwa 60 Zeichen“ statt „höchstens 40 Zeichen“. Die Rechnung liegt in `seo-laenge.ts` ohne Client-Baustein; der Client-Baustein importiert nur `@payloadcms/ui` und diese Rechnung (A-071, Test).
8. Migration `20261128_224250_seo_canonical` (nach `20261128_215901_systemerklaerungen`): `up` nur die eigenen Spalten, `ADD COLUMN IF NOT EXISTS` für `seo_canonical` in `produkte`, `kategorien`, `fahrzeugmarken`, `seiten`, `leistungsseiten`, `ratgeber`, `tutorials`, `einsatzgebiete` und `version_seo_canonical` in den acht Versionstabellen `_…_v` (16 Spalten). Der Generator hat nichts Fremdes erzeugt. `down`: nur `DROP COLUMN IF EXISTS` dieser 16 Spalten. `up` ist wiederholbar (nötig für den Tutorials-Test, siehe OFFENE FRAGEN 1).
9. Skript-Gewicht: Auf den Seiten der Website kommt kein Client-Code dazu; `kanonisch.ts` und `seiten-seo.ts` werden nur von Serverbausteinen, der Sitemap und der Payload-Konfiguration geladen. Nur der Admin bekommt die kleine Anzeige `SeoLaenge`. Gemessen habe ich das nicht (keine Vergleichsmessung im Worktree, kein Server).

## PRÜFUNG UND ERGEBNIS

Alle Läufe über die Datenweiche im Worktree.
- Typprüfung (`--json -- npm run typecheck`): ohne Fehler.
- Lint (`--json -- npm run lint`): ohne Befund.
- Unit (`--json -- npx vitest run`): 332 Dateien, **5551 grün**, 2 übersprungen (vorher 5501; +50 neue Tests: 17 kanonisch, 9 seo-laenge, 16 Seiten, 5 Sitemap, 3 Abbildung).
- DB (`--pg -- env SM24_TEST_PG_PORT=5437 npx vitest run --config vitest.db.config.ts`): 38 Dateien, **223 grün** (vorher 218; +5 in `seo-canonical.db.test.ts`). Belegt: Spalte in allen 16 Tabellen, Seed lässt sie leer, volle eigene Adresse wird beim Speichern zum Pfad, fremde Domain, `http`, `/kasse`, `/admin/…` und Suchteil werden mit der jeweiligen Meldung abgelehnt und nicht gespeichert, gleiches im Seitentext.
- Build (`--json -- npm run build`): **206/206 Seiten**. Stichprobe im HTML: canonical unverändert, robots wie bisher (lokal `noindex, nofollow` aus der Umgebungssperre), Sitemap 154 Adressen.
- Migration an der Wegwerf-Datenbank `sm24_seo01d` (Port 5433): alle bisherigen Migrationen, `migrate:create`, dann `up` (16 Spalten), `migrate:down` (0), `up` (16), das `up`-SQL ein zweites Mal ohne Fehler, Seed wie im Build (39 Seitentexte, 8 Ratgeber, 10 Tutorials, kein Wert im neuen Feld). Datenbank danach gelöscht.
- `reste.mjs` (demo, platzhalter über Quelltext und Code): kein Fund in meinen Dateien; keine Gedankenstriche in meinen Texten. Die vom Werkzeug abgelegte Protokolldatei habe ich wieder entfernt.

Im ersten DB-Lauf scheiterten 8 Tests in vier Dateien: `tutorials.db.test.ts` spielt zum Schluss die Tutorials-Migration zurück und wieder vor, danach fehlte in `tutorials` die neue Spalte. Behoben wie unter OFFENE FRAGEN 1.

## OFFENE FRAGEN

1. OFFENE FRAGE: `src/payload/tutorials.db.test.ts` steht nicht ausdrücklich in meinen Schreibrechten. Ich habe ihn als zugehörigen Test nachgezogen, ohne etwas zu lockern: Nach seinem `down` und `up` der Tutorials-Migration spielt er jetzt jede spätere Migration, die die Tutorials-Tabellen berührt, wieder vor und prüft, dass `seo_canonical` da ist. Folge für künftige Pakete: Eine Migration an `tutorials` oder `_tutorials_v` muss wiederholbar sein (`IF NOT EXISTS`). Bitte bestätigen oder an das Paket der Tutorials geben.
2. OFFENE FRAGE: In `docs/betrieb/admin-alltag.md` habe ich neben dem neuen Absatz einen bestehenden Satz bei den Partnerseiten berichtigt. Er sagte, der Haken nehme die Partnerseite selbst nicht aus den Suchmaschinen. Das stimmt nach diesem Paket nicht mehr: Er nimmt sie aus Suchmaschinen, Sitemap und Rückverweisen.
3. OFFENE FRAGE: „Nicht anfassen: robots“. Die Behebung aus Punkt 5 des Auftrags setzt bei gesetztem Haken `robots: { index: false, follow: true }` über `seoAdresse` in der Zeile der Canonical-Adresse. `robots.ts`, die Umgebungssperre und die Kopfzeilen sind unberührt. Ich lese „robots“ in der Verbotsliste als robots.txt und Umgebungsregel; bitte bestätigen.
4. OFFENE FRAGE: `/llms.txt` (`src/app/llms.txt/route.ts`) und die Gegenrichtung in „Passt dazu“ (`src/components/seo/verweise.ts`) beachten den Haken, führen eine Zweitfassung aber weiter auf. Beides liegt außerhalb meiner Schreibrechte. Vorschlag: dort zusätzlich `istZweitfassung(seo, pfad)` aus `src/lib/seo/kanonisch.ts` abfragen.
5. OFFENE FRAGE: Die Prüfung kennt nur den ersten Abschnitt eines Pfads. Ein Tippfehler weiter hinten (etwa `/autoschluessel/nachmachn`) wird angenommen und ergäbe eine canonical auf eine 404-Seite. Eine volle Prüfung gegen die Sitemap bräuchte Datenzugriff in der Feldprüfung. Lohnt sich das?
6. OFFENE FRAGE: Nur der Haken schaltet den Eintrag ab. Steht eine Seite aus eigenen Gründen auf noindex (Beispielartikel, Ortsseite ohne Substanz, pausierte Rubrik), meldet sie einen gesetzten Canonical trotzdem. Sie steht dann ohnehin nicht in der Sitemap. Soll der Eintrag dort ebenfalls entfallen?
7. Volle Adressen nimmt das Feld nur für `schluesselmacher24.de` und `www.schluesselmacher24.de` an, nicht für Vorschau-Adressen auf `vercel.app` (bewusst: eine Vorschau ist keine eigene Hauptadresse). Der Pfad ab `/` geht überall.

## FÜR MENSCHEN

- Im Admin gibt es in jeder Sammlung mit dem Bereich **Suchmaschinen** das neue Feld **Canonical (nur bei Bedarf)**. Meist bleibt es leer. Nur wenn zwei Seiten fast den gleichen Inhalt haben, steht bei der Nebenseite die Adresse der Hauptseite, etwa `/autoschluessel/nachmachen`. Die Nebenseite fällt dann aus der Sitemap. Ist **Nicht in Suchmaschinen aufnehmen** angehakt, gilt nur der Haken.
- Der Haken wirkt jetzt überall, auch bei Ratgebern, bei den festen Seiten (Seitentexte), bei Partnerseiten und den Seiten der Fahrzeugklassen. Heute ist er bei keinem dieser Einträge gesetzt; an der Indexierung ändert sich nichts.
- Unter Seitentitel und Beschreibung steht, wie lang der Text ist. Gelb ist ein Hinweis, kein Fehler.
- Beim nächsten Deployment mit Datenbank läuft die Migration `20261128_224250_seo_canonical` mit (nur neue, leere Spalten).
- Nach dem Livegang: in der Search Console unter „Seiten“ prüfen, welche canonical Google für eine Nebenseite wählt, sobald ein Eintrag gesetzt ist.

=== ENDE FA-SEO-01D · BEREIT ZUR RÜCKGABE ===

## Abnahme durch den Orchestrator (29.11.2026, gegen 00:30 MEZ)
- Migration gelesen: nur `ADD COLUMN IF NOT EXISTS` und im `down` `DROP COLUMN IF EXISTS` der 16 Spalten. Stichprobe der Seitenvorlagen: je eine Zeile `...seoAdresse(page?.seo, { canonical })` statt `alternates`, sonst unverändert. Übernommen als e545e3d.
- Gemeinsamer Stand: Typprüfung, Lint, Unit 5553, DB 223 grün; Build mit neuer, leerer Datenbank `sm24_frisch_4`: Migrationen bis `20261128_224250_seo_canonical`, Livegang-Prüfung ohne Fund, 206/206 Seiten; Stichprobe im laufenden Server: canonical auf fünf Seiten je die eigene Adresse, Sitemap 154 Adressen (wie vorher). Datenbank gelöscht.
- Offene Fragen: (1) Nachzug in `tutorials.db.test.ts` bestätigt; (2) berichtigter Satz in der Anleitung bestätigt; (3) noindex bei gesetztem Haken über `seoAdresse` ist gemeint (robots.txt und Umgebungssperre unberührt); (4) `llms.txt` und „Passt dazu“ ohne Zweitfassungen: vorgemerkt als kleiner Nachzug; (5) volle Prüfung gegen die Sitemap: nicht nötig, die Search Console zeigt eine falsche Canonical; (6) eigenes noindex mit Canonical: so lassen, noindex gewinnt; (7) bestätigt.
