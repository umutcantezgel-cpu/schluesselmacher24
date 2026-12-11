# FA-INHALT-06 · Bericht · Erklärtexte zu Schließsystemen und Zutrittsbausteinen im Admin pflegbar

Anforderung FA-16-21 · Stand 28.11.2026 · Worktree `/home/user/sm24-magtec`, Branch `fa-inhalt06` · kein Commit, kein Server, kein Browser

## GEÄNDERTE DATEIEN

Neu:
- `src/payload/globals/Systemerklaerungen.ts`: Global „Erklärtexte Schließanlagen und Zutritt“, Gruppe Inhalte, zwei Reiter (Schließsysteme, Zutrittsbausteine)
- `src/lib/data/systemerklaerungen.ts`: Kennungen, Typen, Regel „gepflegt oder Standard“, Umsetzung Global ↔ Seite, Prüfung doppelter Kennungen (rein, ohne Server- und Payload-Bezug)
- `src/lib/data/defaults/systemerklaerungen.ts`: Standardtexte (wortgleich aus `LOCK_SYSTEMS` und `BLOCKS`)
- `content/systemerklaerungen.json`: derselbe Inhalt (aus der Standarddatei erzeugt)
- `src/migrations/20261128_215901_systemerklaerungen.ts` und `.json` (erzeugt mit `sicher.sh --pg -- npx payload migrate:create systemerklaerungen` an der Wegwerf-Datenbank `sm24_inhalt06`; Kopfkommentar und `down` von Hand)
- `docs/betrieb/erklaertexte-pflegen.md`: Betreiberanleitung
- Tests: `src/lib/data/systemerklaerungen.test.ts` (19), `src/components/schliessanlagen/system-erklaerung.test.tsx` (8), `src/app/(site)/schliessanlagen/page.test.tsx` (2), `src/app/(site)/elektronische-zutrittsloesungen/bausteine.test.tsx` (4), `src/payload/systemerklaerungen.db.test.ts` (8)

Geändert:
- `src/components/schliessanlagen/system-erklaerung.tsx`: `LOCK_SYSTEMS` aus Standardtext und festen Teilen (`SYSTEM_TEILE`: Kürzel, Zeichnung, Zeichnung im Infokasten); neu `schliesssystemeMit(texte)`; `systemReiter`, `ErweiterbareAnlage`, `SystemVergleich` nehmen die Systeme als Eingabe
- `src/app/(site)/schliessanlagen/page.tsx`: liest `getSystemerklaerungen()` und reicht die Systeme an Reiter, erweiterbare Anlage und Vergleich weiter
- `src/app/(site)/elektronische-zutrittsloesungen/page.tsx`: nur `BLOCKS` (jetzt feste Teile je Kennung: Symbol, Größe, Breite), `bausteineMit`, `spaltenStart` und die Liste; Texte aus `getSystemerklaerungen()`
- `src/lib/data/adapter.ts`, `json-adapter.ts`, `payload-adapter.ts`, `index.ts`, `defaults/index.ts`: Sammlung `systemerklaerungen` der Datenschicht, `getSystemerklaerungen()`
- `src/payload.config.ts`: Global eingetragen (nach Richtwerte)
- `src/payload/seed.ts`: `erklaertexteUebernehmen()` mit Startwert-Abgleich, Aufruf am Ende des Seeds
- `src/migrations/index.ts`: neue Migration
- `src/payload-types.ts`: neu erzeugt (`sicher.sh --pg -- npx payload generate:types`), nur Ergänzungen (`Systemerklaerungen`, `SystemerklaerungenSelect`)
- Bestehende Tests der Zutrittsseite, nur die Datenschicht-Attrappe um `getSystemerklaerungen` ergänzt: `anfrage-hinweis.test.tsx`, `produkte-abschnitt.test.tsx`, `systeme.test.tsx`
- `_werkstatt/ausbau/berichte/FA-INHALT-06.md` (dieser Bericht)

Nicht angefasst: `src/components/visual/**`, Konfiguratoren, Preise, Navigation, andere Sammlungen und Globals, `content/seo.json`, `DECISION_ROWS`, `FALLBACK_FAQ`, `PROTOCOL_HINT`, Systemkarten und Herstellerangaben, Objektseiten unter `elektronische-zutrittsloesungen/*/`, `src/app/(payload)/admin/importMap.js` (keine neuen Admin-Bausteine).

## WAS UND WARUM

1. **Global** `systemerklaerungen` (Titel für Laien „Erklärtexte Schließanlagen und Zutritt“, Gruppe Inhalte, lesen und speichern für das Team wie Seitentexte, `afterChange: nachGlobalAenderung` wie Richtwerte und Zylindersysteme).
   - Liste **Schließsysteme**: Kennung als Pflichtauswahl (genau `gleichschliessung`, `z`, `hs`, `ghs`, `erweiterbar`, beschriftet mit dem Standardnamen), dazu Name, Erklärung, Geeignet für, Wer öffnet was, Typisch für, Erweiterbar, Infokasten Titel und Text, Stichpunkte (Liste).
   - Liste **Zutrittsbausteine**: Kennung als Pflichtauswahl (genau die elf aus `BLOCKS`), Titel, Text, Stichpunkte.
   - Jede Feldbeschreibung endet mit „Leer lassen heißt: der Standardtext gilt.“ Keine Gedankenstriche, keine Wörter, die `reste.mjs` meldet.
   - Doppelte Kennung: Speicherprüfung der Liste mit Klartextmeldung („Jedes System darf es nur einmal geben. Doppelt: Hauptschlüsselanlage. Bitte einen der Einträge entfernen.“). Unbekannte Kennung lässt die Auswahl nicht zu. Umsortieren ist abgeschaltet (Reihenfolge im Code), `maxRows` blendet den Knopf zum Hinzufügen aus.
   - Kürzel, Zeichnungen, Symbole und Reihenfolge bleiben im Code.
2. **Migration** nur additiv: Tabelle `systemerklaerungen`, je Liste eine Tabelle und eine für die Stichpunkte, zwei Auswahltypen. Das erzeugte `up` enthielt nur dieses Global (Schnappschuss gegen den B28-Stand verglichen: 5 neue Tabellen, 2 neue Typen, nichts geändert oder entfernt), es musste nichts herausgenommen werden. `down` von Hand: zuerst Fremdschlüssel und Indizes mit `IF EXISTS`, dann die Tabellen von innen nach außen, zuletzt die Typen.
3. **Startwert und Rückfall**: Die Texte stehen genau einmal als Standard in `defaults/systemerklaerungen.ts`; `content/systemerklaerungen.json` ist daraus erzeugt, ein Test hält beide gleich. `LOCK_SYSTEMS` und die Bausteine setzen sich über `mitTexten(kennungen, teile, texte, standard)` aus Text und festen Teilen zusammen. Die Auswahl im Admin nimmt ihre Beschriftungen ebenfalls aus dem Standard. Wortgleichheit mit dem Stand in Git maschinell geprüft (siehe BELEGE).
4. **Datenschicht**: `getSystemerklaerungen()` in `src/lib/data/index.ts` liest über den aktiven Adapter (Payload: Global mit `overrideAccess`; JSON-Modus: `content/systemerklaerungen.json`; fehlt die Datei: Defaults) und wendet je Feld die Regel an: gepflegter, nicht leerer Text ersetzt den Standard (Rand wird abgeschnitten), leer oder nur Leerzeichen heißt Standard, leere Stichpunkte fallen weg, ganz leere Liste heißt Standardliste, fehlender Eintrag heißt Standard, unbekannte Kennung fällt weg, bei doppelter gilt der erste. Bei einem Lesefehler (etwa Datenbank vor der Migration) gelten mit einer Warnung im Protokoll die Standardtexte; die Seite bricht nie.
5. **Seed** (`erklaertexteUebernehmen`): legt je fehlender Kennung eine Zeile mit dem Startwert an, wiederholbar. Je Textfeld Startwert-Abgleich wie bei den Sammlungen: Steht im Feld noch die Prüfsumme, die der Seed zuletzt geschrieben hat (`sm24:seed-stand:systemerklaerungen`), folgt es einem neuen Startwert; was das Team geändert oder geleert hat, bleibt. Eine vom Team entfernte Zeile kommt nicht wieder (`sm24:seed-schluessel:systemerklaerungen`), dort gilt ohnehin der Standardtext. Ein Fehler beim Speichern bricht den Build nicht ab (Warnung, nächster Lauf versucht es erneut). Frühere Schnappschüsse unter `content/startwerte/` gibt es für dieses neue Global nicht und braucht es nicht.
6. **Seiten**: Beide lesen über die Datenschicht und bleiben statisch (Build: `○ /schliessanlagen`, `○ /elektronische-zutrittsloesungen`). Nach dem Speichern im Admin erneuert `nachGlobalAenderung` die Seiten mit `revalidatePath('/', 'layout')`, dasselbe Mittel wie bei den anderen Globals; ein Test hält den Hook fest.
7. **Strukturdaten (R8)**: Die Zutrittsseite führt in den Strukturdaten nur Seite, Leistung (Kurztext), Brotkrumen und die sichtbaren Fragen, keinen Bausteintext. Das war schon so und bleibt so; ein Test prüft es mit gepflegten Texten. Hinweis zum Nachtrag des Orchestrators: Die Nutzung von `BLOCKS` „ab Zeile ~249“ ist `spaltenStart` (Haarlinien des Rasters), keine Strukturdaten.
8. **Layout bei langen Texten (A-068)**: Kein gepflegter Text steht in `whitespace-nowrap`, `truncate` oder `line-clamp`. Die Textspalte der erweiterbaren Anlage und jede Zelle der Bausteinliste haben `min-w-0 [overflow-wrap:anywhere]`, Stichpunkte stehen in einem schrumpfbaren `span`. Die Vergleichstabelle (ab 768 px) und die Karten darunter habe ich bewusst nicht mit `anywhere` versehen: In der automatischen Tabellenbreite und bei den Karten mit Mindestbreite würde das die heutigen Spaltenbreiten verändern (Wortbrüche mitten im Wort möglich). Lange Sätze brechen dort um; ein extrem langes Einzelwort macht eine Karte breiter, sie bleibt in der Leiste mit Anschnitt. Siehe OFFENE FRAGEN. Sichtbarer Text und Strukturdaten beider Seiten sind vorher und nachher identisch.
9. **Wortlaut**: Kein Satz geändert. „Zentralschlossanlage, auch Zentralschließung genannt“ steht unverändert (Test).
10. **Betreiberanleitung** `docs/betrieb/erklaertexte-pflegen.md`: wo die Texte stehen, welches Feld wo erscheint, was leer bedeutet, was nicht pflegbar ist und warum (Reihenfolge, Kürzel, Zeichnungen, Knopfbeschriftungen des Schließplans, Konfiguratoren), keine Preise, keine Zusagen zu Normen, keine Herstellerversprechen.

**Weitere Stellen mit denselben Sätzen (Suche, Schritt 6):** Kein anderer Ort führt einen der Erklärsätze wortgleich. Ähnliche, aber eigene Sätze stehen in: Projektkonfigurator `src/app/(site)/schliessanlagen/konfigurator/projekt-konfigurator.tsx` (Infokästen, etwa „Reserven für spätere Türen und Nutzer …“, „Übergeordneter Schlüssel … Hauptschlüsselanlage (HS) … Zentralschlossanlage (Z)“), `src/lib/projektanfrage/zutritt.ts` (Infotext „Zum Beispiel Reinigung nur dienstags und donnerstags. Feiertage und Ausnahmen …“, ähnlich Baustein „Berechtigungen nach Wochentag oder Uhrzeit“), Tutorial „Abgrenzung zur Zentralschlossanlage (Z)“ (`content/tutorials.json`, Sammlung Tutorials, schon pflegbar), Ratgeber „Welche Schließanlage passt“ (`content/guides.json`, Sammlung Ratgeber, schon pflegbar), `src/components/schliessanlagen/anlage-beispiele.tsx` („Freie Plätze im Schließplan halten Reserve für spätere Räume.“). Nichts davon liegt in meinen Schreibrechten; nichts geändert.

**Feste Texte in den Konfiguratoren (Schritt 8, Entscheidungsgrundlage):**
- `src/app/(site)/schliessanlagen/konfigurator/projekt-konfigurator.tsx`: Infokästen `HINT_*` (Liegenschaft, Warum diese Frage entscheidend ist, System der neuen Anlage, Sicherungskarte, Erweiterung, Übergeordneter Schlüssel, Berechtigungsgruppe, Anzahl der Schlüssel), Feldbeschreibungen (etwa „Dann entfällt der Block zu den Berechtigungen — eine Gleichschließung genügt.“).
- `src/lib/projektanfrage/schliessanlage.ts`: Auswahllisten mit Titel und Text (Kundentyp, Objekt), Blocktitel 1 bis 10, Systemnamen der Einordnung (`z: 'Zentralschlossanlage (Z)'`, `ghs: 'Generalhauptschlüsselanlage (GHS)'`).
- `src/lib/projektanfrage/zutritt.ts`: Auswahllisten Objekt, Türen, Personen, Erweiterung, Medien (Karte, Transponder, Smartphone, PIN mit Infotexten), Lösung (Wandleser, Beschlag, Nachrüstung, Software), Verwaltung lokal/online, Funktionen mit Infotexten.
- `src/lib/konfigurator/vorlagen.ts`: Vorlagen („Ein Schlüssel für alle Türen“, „Einfamilienhaus mit Gartenhaus“, „Mehrfamilienhaus mit vier Wohnungen“, „Büro mit Archiv“).
- `src/app/(site)/schliessanlagen/konfigurator/page.tsx`: Einstiegstexte (etwa „Gleichschließung, Zentralschloss, Hauptschlüssel und Generalhauptschlüssel.“).
- Systemnamen außerdem fest in `src/components/visual/interaktiv/schliessplan-interaktiv.tsx` (`SYSTEM_NAMEN`, Beschriftung der Reiterknöpfe), `src/components/visual/generators/schliessplan.tsx` (Bildtitel), `src/components/schliessanlagen/anlage-beispiele.tsx` („Schema: Zentralschlossanlage (Z)“ usw.), `src/lib/navigation.ts`.

## GEMEINSAME DATEIEN

- `src/payload.config.ts` (eine Import- und eine Listenzeile)
- `src/payload/seed.ts` (neue Funktion, Import, ein Aufruf am Ende, Kopfkommentar um einen Satz ergänzt)
- `src/lib/data/adapter.ts`, `json-adapter.ts`, `payload-adapter.ts`, `index.ts`, `defaults/index.ts` (je ein Eintrag bzw. eine Funktion)
- `src/migrations/index.ts` (ein Eintrag am Ende), `src/payload-types.ts` (erzeugt, nur Ergänzungen)
- Tests anderer Pakete auf der Zutrittsseite (B28-SHOP-01, B28-OBJEKT-02): `anfrage-hinweis.test.tsx`, `produkte-abschnitt.test.tsx`, `systeme.test.tsx`, je eine Zeile in der Attrappe
- Hinweis für das Zusammenführen: Läuft parallel eine weitere Migration, muss deren Eintrag in `src/migrations/index.ts` und deren Schnappschuss nach dieser kommen (oder umgekehrt neu erzeugt werden).

## PRÜFUNG UND ERGEBNIS

Alle Befehle im Worktree über die Datenweiche.

| Prüfung | Befehl | Ergebnis |
| --- | --- | --- |
| Typprüfung | `sicher.sh --json -- npm run typecheck` | grün |
| Lint | `sicher.sh --json -- npm run lint` | grün, 0 Fehler, 0 Warnungen |
| Unit-Tests | `sicher.sh --json -- npx vitest run` | 325 Dateien, **5467 bestanden**, 2 übersprungen (vorher 5434; +33 neue) |
| DB-Tests | `sicher.sh --pg -- npx vitest run --config vitest.db.config.ts` (Testdatenbank Port 5434) | 36 Dateien, **214 bestanden** (vorher 206; +8 neue) |
| Build | `sicher.sh --json -- npm run build` | grün, **206/206 Seiten**, beide Seiten statisch (○) |
| Migration | an `sm24_inhalt06` (5433): `migrate`, `migrate:down`, `migrate`, dazu das `down`-SQL ein zweites Mal auf leerem Stand | jeweils ohne Fehler; nach `down` keine Tabelle und kein Typ des Globals übrig, 159 übrige Tabellen unberührt |
| Seed | an `sm24_inhalt06` zweimal `payload run src/scripts/seed.ts` | 1. Lauf „systemerklaerungen: 16 angelegt“, 2. Lauf „aktuell“ |
| Skript-Gewicht (A-071) | Skripte der vorgerenderten Seiten, Build vorher (20:13) gegen nachher | unverändert: je 15 Skripte; `/schliessanlagen` 743 441 B (232 823 B gzip), `/elektronische-zutrittsloesungen` 747 654 B (233 929 B gzip), vorher wie nachher |
| Sichtbarer Text und Strukturdaten | HTML beider Seiten vorher gegen nachher | identisch; HTML +364 B bzw. +2 178 B durch die Umbruchklassen |
| Entwurfsreste | `reste.mjs --quellen inhalt,code,quelltext` (Protokoll in den Notizordner, nicht ins Repo) | keine Funde in neuen oder geänderten Dateien (die Funde des Laufs sind Bestand, etwa `src/lib/pdf/partnervertrag.ts`) |

Die Wegwerf-Datenbank `sm24_inhalt06` ist gelöscht. `sm24_pflicht` (Browser-Testlauf) und `sm24_qa03c` (anderer Worktree) habe ich nicht berührt. `src/payload-types.ts` war für den Lauf als Nutzer ubuntu kurz beschreibbar gesetzt, Rechte danach zurück auf 644.

## BELEGE

- Wortgleichheit: Skript im Notizordner wertet `LOCK_SYSTEMS` aus `git show HEAD:src/components/schliessanlagen/system-erklaerung.tsx` und `BLOCKS` aus `git show HEAD:src/app/(site)/elektronische-zutrittsloesungen/page.tsx` aus und vergleicht jedes Feld mit der neuen Standarddatei: „Systeme 5 Bausteine 11 Abweichungen 0“. `content/systemerklaerungen.json` ist aus derselben Auswertung geschrieben.
- Schnappschuss der Migration gegen `20261128_193139_b28_zylindersysteme.json`: neue Tabellen `systemerklaerungen`, `…_schliesssysteme`, `…_schliesssysteme_stichpunkte`, `…_zutrittsbausteine`, `…_zutrittsbausteine_stichpunkte`; neue Typen `enum_systemerklaerungen_schliesssysteme_kennung`, `enum_systemerklaerungen_zutrittsbausteine_kennung`; geändert und entfernt: nichts.
- Tests (Auswahl):
  - Standarddatei = JSON; Kennungen in Standard, `LOCK_SYSTEMS` und Auswahl im Admin gleich, in Code-Reihenfolge.
  - Kennung ↔ Text: ein gepflegter Text landet genau bei seiner Kennung (jede der 16 Kennungen einzeln), Global → Seite → Global verlustfrei.
  - Rückfall: leer, nur Leerzeichen, `null`, leere Liste, leere Stichpunkte, fehlender Eintrag, unbekannte und doppelte Kennung, unlesbare Daten, JSON-Modus ohne Datenbank, Lesefehler (Warnung, Standardtexte).
  - Global: Gruppe, Rechte, Erneuerungs-Hook, Beschreibungen mit „Leer lassen heißt: der Standardtext gilt.“, ohne Gedankenstrich; doppelte Kennung mit Klartextmeldung.
  - Seiten (`renderToStaticMarkup`): gepflegter Text in Reiter, erweiterbarer Anlage, Tabelle und Karten; elf Bausteine in Code-Reihenfolge; leere Felder zeigen Standard; Strukturdaten ohne Bausteintexte; langer erfundener Text vollständig, ohne `nowrap`/`truncate`, Zellen mit `min-w-0 [overflow-wrap:anywhere]`.
  - Datenbank: Seed legt 5 + 11 Zeilen exakt aus der JSON an; Datenschicht liest ohne Anmeldung; Pflege durch das Team mit Rückfall je Feld; doppelte Kennung abgewiesen, Stand unverändert; unbekannte Kennung abgewiesen; zweimal Seed ändert nichts Gepflegtes und Geleertes; neuer Startwert erreicht nur unveränderte Felder; entfernte Zeile kommt nicht wieder.

## OFFENE FRAGEN

1. **Reiterknöpfe des Schließplans** zeigen feste Namen aus `SYSTEM_NAMEN` in `src/components/visual/interaktiv/schliessplan-interaktiv.tsx` (außerhalb meiner Schreibrechte). Ein im Admin geänderter Name erscheint in der Überschrift unter dem Plan, in Tabelle und Karten, nicht auf dem Knopf. In derselben Datei: Stichpunkte haben `key={haken}` (zwei gleiche gepflegte Stichpunkte ergäben nur eine Warnung in der Entwicklung) und die Überschrift `detail.name` steht ohne `min-w-0` neben dem Info-Symbol (ein einzelnes sehr langes Wort könnte es bei 320 px verdrängen). Soll das ein Paket mit Rechten an `visual/**` nachziehen?
2. **Vergleichstabelle ab 768 px**: ohne `[overflow-wrap:anywhere]`, damit die heutigen Spaltenbreiten bleiben. Ein einzelnes Wort deutlich länger als „Generalhauptschlüsselanlage“ könnte die Tabelle bei 768 px verbreitern. Lieber `anywhere` auf die Zellen (Risiko: Trennung mitten im Wort bei heutigen Texten) oder so lassen?
3. **Wer darf speichern?** Gewählt wie bei Seitentexten: das ganze Team (Inhaber und Mitarbeiter). Falls nur der Inhaber: `update: istInhaber` im Global.
4. **Zusammenführen mit parallelen Migrationen**: siehe GEMEINSAME DATEIEN.

## FÜR MENSCHEN

- Frage an den Inhaber: Auf der Seite steht „Zentralschlossanlage, auch Zentralschließung genannt“. Bevorzugen Sie einen der beiden Begriffe? Der Wortlaut bleibt bis zu Ihrer Antwort unverändert; ändern können Sie ihn jetzt selbst unter **Inhalte** → **Erklärtexte Schließanlagen und Zutritt**, Feld **Erklärung** und **Infokasten: Text** der Zentralschlossanlage.
- Für das Team: Die Texte der fünf Schließsysteme und der elf Zutrittsbausteine sind jetzt im Admin unter **Inhalte** → **Erklärtexte Schließanlagen und Zutritt** pflegbar. Leer lassen heißt: der Standardtext gilt. Anleitung: `docs/betrieb/erklaertexte-pflegen.md`. Bitte keine Preise, keine Zusagen zu Normen und keine Herstellerversprechen eintragen.

=== ENDE FA-INHALT-06 · BEREIT ZUR RÜCKGABE ===

## Abnahme durch den Orchestrator (28.11.2026, 23:35 MEZ)
- Migration gelesen: nur `CREATE TYPE`, `CREATE TABLE`, Fremdschlüssel und Indizes des neuen Globals; `down` mit `IF EXISTS` in richtiger Reihenfolge. Übernommen als 7ee3af7.
- Gemeinsamer Stand mit FA-QA-03C: Typprüfung, Lint, Unit 5500, DB 218; Build mit leerer Datenbank 206/206, Seed „16 angelegt“, Browser ohne Befund (siehe FA-QA-03C, Abnahme).
- Offene Fragen: (1) feste Namen auf den Reiterknöpfen des Schließplans (`visual/**`) als Nachzug vorgemerkt, Wirkung nur, wenn der Betrieb einen Systemnamen ändert; (2) Vergleichstabelle bleibt ohne `anywhere`; (3) Speichern darf das Team wie bei den Seitentexten. Begriffsfrage „Zentralschlossanlage“ an die Inhaberin (MENSCHEN).
