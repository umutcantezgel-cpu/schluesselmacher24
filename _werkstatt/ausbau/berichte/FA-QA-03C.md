# FA-QA-03C · Bericht: Livegang-Prüfung findet Test- und Altkontakte in den Inhalten der Datenbank

Stand: 28.11.2026 · Arbeitsbaum `/home/user/sm24-qa03c` · Anforderung FA-27-17 · Baumeister (Opus)

## GEÄNDERTE DATEIEN

- Geändert: `src/lib/livegang-pruefung.ts`: neuer Abschnitt „Kontaktdaten in den Inhalten (FA-27-17)“ ab Zeile 194, Kopfkommentar ergänzt, Typimporte aus `payload` (`CollectionSlug`, `GlobalSlug`, `Payload`). Was vorher da war, ist unverändert.
- Geändert: `src/scripts/livegang-pruefen.ts`: Abschnitt „Kontaktdaten in den Inhalten“ (Zeilen 76–105), Exit-Logik (Zeilen 116–125), Kopfkommentar.
- Neu: `src/lib/livegang-kontakte.test.ts` (23 Unit-Tests)
- Neu: `src/lib/livegang-kontakte-werkzeug.test.ts` (4 Unit-Tests, Gleichstand mit `reste.mjs`)
- Neu: `src/lib/livegang-kontakte.db.test.ts` (4 Datenbanktests)
- Geändert: `docs/betrieb/admin-alltag.md`: neuer Abschnitt 13 „Meldung ‚Kontaktdaten in den Inhalten‘“ mit einem Absatz (Zeile 253 ff.)
- Neu: `_werkstatt/ausbau/berichte/FA-QA-03C.md` (dieser Bericht)
- Automatisch: `_werkstatt/ausbau/protokolle/datenweiche.log` (je Aufruf der Datenweiche eine Zeile)

Nicht geändert: `reste.mjs` und `reste-ausnahmen.json` (nur gelesen), Sammlungen, Globals, Schema, Migrationen, `src/payload-types.ts`, `importMap.js`, Seiten, Einstellungen, `content/`. Kein Server, kein Browser, keine `.env`. Git habe ich nur einmal lesend benutzt: `git -c safe.directory=… status --short` zur Liste der geänderten Dateien. Kein add, kein commit, kein checkout, keine Änderung an der Git-Konfiguration.

## WAS UND WARUM

**Muster an einer Stelle im Produkt** (`KONTAKT_MUSTER`, Zeile 211, dazu `KEINE_MAIL_ENDUNG`, Zeile 244): Die Listen PLATZHALTER (7 Muster) und ALT (6), dazu DEMO_WOERTER, EMAIL, TELEFON und ANSCHRIFT aus `reste.mjs`. Ein Skript hat sie Zeichen für Zeichen aus dem Werkzeug eingesetzt, abgetippt ist nichts (die Zeitmuster enthalten fünf verschiedene Unicode-Striche). In ANSCHRIFT ist STRASSE eingesetzt. Die Muster stehen als Regex-Literale da, weil `reste.mjs` (Quelle `quelltext`) Zeichenketten dieser Datei als Text prüft, Regex-Literale aber nicht. Als Zeichenketten hätten die Muster selbst Funde ausgelöst.

**`kontaktTreffer(text, gueltig)`** (Zeile 332) wendet die Regeln von `pruefeText` an: Telefon ab zehn Ziffern (Ausland ab acht), auf 13 Ziffern gekürzt und mit Ziffernvergleich gegen die Einstellungen (`telefonZiffern`, `telefonKuerzen` wie im Werkzeug); `tel:` vor einer Nummer zählt mit; eine Anschrift gilt als eigen, wenn Straße, Hausnummer und PLZ zu einer Anschrift in den Einstellungen passen. Geprüft wird auf platzhalter, alt, demo und kontakt, so wie es der Auftrag nennt. Das Werkzeug prüft seine Quelle `inhalt` ohne demo, weil dort Beispieleinträge stehen. Hier ist demo an, denn Beispiel-Einträge werden übersprungen (siehe Ausnahmen).
Bewusste Abweichung: Bei Mailadressen gilt nur die eigene Domain genau (`liegtAufEigenerDomain`, wie im Auftrag). Das Werkzeug lässt dazu Unterdomains gelten. Ein Test hält die Abweichung fest.

**`kontaktFunde(texte, gueltig)`** (Zeile 409) liefert je Treffer einen `Fund`:
- `ort`: „Sammlung › „Titel“ (ID n) › Feld“, etwa `Seitentexte › „Autoschlüssel nachmachen und programmieren“ (ID 1) › Einleitung`.
- `hinweis`: „Art: „Fundstück“ · Auszug: „…30 Zeichen davor und danach…“ · im Admin: /admin/collections/seiten/1“.

Liegt ein Treffer ganz in einem anderen Treffer derselben Prüfung (etwa das Wort im Klammerausdruck „[Platzhalter: …]“), wird er nicht doppelt gemeldet. Treffer verschiedener Prüfungen bleiben getrennt, etwa die alte Hausnummer und die fremde Anschrift. Die Meldungstitel enthalten keines der Wörter, die das Werkzeug als Entwurfsrest meldet. Statt „Platzhalter“ steht „Entwurfsrest oder Testangabe“, so bleibt das Werkzeug auch ohne neue Warnung ruhig.

**`gueltigeKontakte(einstellungen)`** (Zeile 639) arbeitet wie das Werkzeug mit `content/settings.json`. Als eigen gilt jede Telefonnummer in einem Text des Globals „Einstellungen“ und jede Anschrift darin, also auch die der Kammer. Dazu kommen die Anschriften von Firma und Standort aus Straße, PLZ und Ort. Von jeder Nummer werden die Ziffern roh und gekürzt aufgenommen.

**Sammeln der Texte**: `inhaltsTexte(payload)` (Zeile 598) und `dokumentTexte(dokument)` (Zeile 486).
- Die Funktion läuft über die Dokumente, nicht über eine Feldliste. Sie nimmt jede Zeichenkette und jeden Rich Text (Lexical): Absätze, Überschriften und Listenpunkte werden je eine Zeile, Text darin läuft durch, und die Verweisziele (etwa `mailto:`) kommen als eigener Text dazu. Eine Nummer, die über drei Textstücke verteilt ist, wird so gefunden.
- Übergangen werden technische Felder (`id`, `kennung`, `slug`, `route`, `blockType`, `_status`, Zeitstempel, Dateiangaben, Rollen), ISO-Zeitstempel in jedem Feld und die Steuernummer. Die Steuernummer ist intern und gehört nicht ins Build-Protokoll.
- Beschriftungen für die Meldung kommen aus der Konfiguration (`feldBeschriftungen`, `feldAnzeige`), etwa „Häufige Fragen › Nr. 3 › Antwort“. Zeilen zählen ab 1 wie im Admin.
- Gelesen wird bei Sammlungen mit Entwürfen nur Veröffentlichtes, ohne Papierkorb und ohne Einträge mit Haken „Beispiel“.
- Geprüft werden 17 Sammlungen: seiten, rubriken, leistungsseiten, ratgeber, tutorials, einsatzgebiete, nachweise, produkte, kategorien, hersteller, bauformen, fahrzeugmarken, fahrzeugreihen, umbau-beispiele, autoschluessel-leistungen, preisregeln, preisgruppen. Dazu kommen alle 4 Globals: einstellungen, zylinderkatalog, zylindersysteme (Preise BKS PZ 88 und ABUS Magtec), richtwerte. Die Liste entspricht dem heutigen Stand von `payload.config.ts`, die Artikel mit Varianten sind dabei (`produkte`).
- Bewusst nicht gelesen werden 10 Sammlungen, jede mit Grund in `NICHT_GEPRUEFT`: vorgaenge, partnerbetriebe, kundendateien, widerrufe, medien, interne-dateien, benutzer, webhook-ereignisse, orte (amtlicher Stamm, nur Import, nur lesbar) und sperrtage (der Grund ist intern, Kunden sehen ihn nicht). Ein Datenbanktest prüft, dass jede Sammlung und jedes Global der Konfiguration in genau einer Liste steht. Eine neue Sammlung muss also eingeordnet werden.

**Erlaubte Fremdangaben** (`KONTAKT_AUSNAHMEN`, Zeile 360): vier Ausnahmen, alle aus dem Werkzeug übernommen, jede mit Grund und eigenem Test.
1. `aufsichtsbehoerde`: die Anschrift der Hessischen Datenschutz-Aufsicht. Sie kommt aus `reste-ausnahmen.json` und gilt mit oder ohne Komma.
2. `dateiname`: Nach dem @ steht eine Dateiendung, etwa `logo@2x.png`. Das ist die Regel `KEINE_MAIL_ENDUNG`.
3. `amtlicher-schluessel`: Feldname endet auf „schluessel“ und der Wert besteht nur aus 5 bis 12 Ziffern. Das ist die Regel `amtlicherSchluessel`. Im Werkzeug gilt sie nur für `content/orte`, hier für jedes Feld, weil Einsatzgebiete einen Gemeindeschlüssel tragen.
4. `beispiel-eintrag`: Einträge mit Haken „Beispiel“ (A-046). Der Grund ist derselbe wie bei „[Hersteller eintragen]“ in `reste-ausnahmen.json`.

Für Streitschlichtung, Hersteller oder Versanddienst hat das Werkzeug keine Ausnahme. Ich habe keine erfunden (R4).

**Skript**: Der Abschnitt „Kontaktdaten in den Inhalten“ nennt, wie viele Texte geprüft wurden, und gibt je Fund Ort und Hinweis aus. Ein Fund heißt Exit 1, wie bei den anderen harten Funden; der Produktions-Build bricht dann über `scripts/build.mjs` ab. Ohne Datenbank (JSON-Modus, Schaufenster) entfällt der Abschnitt mit einer eigenen Meldung, denn dann gibt es keine gepflegten Texte. Die bisherigen Prüfungen und Meldungen sind unverändert (G8).

**Betreiberanleitung**: Abschnitt 13 in `docs/betrieb/admin-alltag.md` sagt, was die Prüfung meldet, wie man die Stelle über den Pfad im Admin findet und was „Nr. 3“ heißt. Er sagt auch, dass der Produktions-Build bei einer offenen Meldung abbricht und dass gewollte Fremdangaben über die Entwicklung laufen. Nummern sollen dafür nicht in die Einstellungen geschrieben werden, denn die erscheinen auf der Seite.

## GEMEINSAME DATEIEN

- `src/lib/livegang-pruefung.ts`: Neben dem Skript importiert nur `src/lib/mail/adressen.test.ts` daraus (`EIGENE_MAILDOMAIN`, unverändert). Kein Seiten- oder Client-Baustein importiert die Datei, das Skript-Gewicht der Seiten ändert sich also nicht (A-071).
- `src/scripts/livegang-pruefen.ts`: Aufrufer ist `scripts/build.mjs` (Pflicht im Produktions-Build, sonst Warnung). Der Vertrag mit dem Build bleibt: Exit 1 bei einem Fund.
- `docs/betrieb/admin-alltag.md`: nur ein Abschnitt am Ende angefügt.
- Nicht in meinen Schreibrechten, aber betroffen: `docs/LIVEGANG.md`, Zeile 138, beschreibt die Livegang-Prüfung noch ohne die Kontaktdaten (siehe FÜR MENSCHEN).

## PRÜFUNG UND ERGEBNIS

Alle Befehle liefen über die Datenweiche im Worktree.

| Prüfung | Befehl | Ergebnis |
|---|---|---|
| Typprüfung | `sicher.sh --json -- npm run typecheck` | Exit 0 |
| Lint | `sicher.sh --json -- npm run lint` | Exit 0 |
| Unit-Tests | `sicher.sh --json -- npx vitest run` | 323 Dateien, **5461 bestanden**, 2 übersprungen (aus dem Bestand: `scripts/fahrzeuge-import-fz2.test.ts`, `scripts/orte-import.test.ts`). Vorher 5434, dazu 27 neue (23 + 4). |
| DB-Tests | `sicher.sh --pg -- env SM24_TEST_PG_PORT=5435 npx vitest run --config vitest.db.config.ts` | 36 Dateien, **210 bestanden**. Vorher 206, dazu 4 neue. |
| Build | `sicher.sh --json -- npm run build` | Exit 0, **206/206 Seiten** |
| Prüfwerkzeug über das Paket | `sicher.sh --json --als-root -- node reste.mjs --quellen quelltext,code,inhalt --json <scratchpad>` | Exit 1 nur wegen der 10 bekannten Funde im Partnervertrag (R10, unverändert). In den neuen und geänderten Dateien kein Fund und keine neue Warnung; veraltete Ausnahmen 0. Das Protokoll liegt im Scratchpad, nicht unter `protokolle/`. |
| Gegenprobe Gleichstand | Muster `Musterweg` testweise geändert | 2 der 4 Gleichstand-Tests schlagen fehl; Datei danach wiederhergestellt |
| Livegang Ende-zu-Ende | eigene Wegwerf-Datenbank `sm24_qa03c` auf 5433, Migration und Seed wie im Build (`SM24_ORTSSTAMM=stichprobe`), dann `npm run pruefen:livegang` | Lauf 1, frischer Seed: **Exit 0**, „24008 Texte geprüft, keine … gefunden“. Lauf 2 mit vier erfundenen Testkontakten: **Exit 1**, genau 4 Funde mit Ort, Auszug und Pfad im Admin (unten). Danach ist die Datenbank gelöscht („sm24_qa03c … jetzt fehlt“). |
| Livegang ohne Datenbank | `sicher.sh --json -- npm run pruefen:livegang` | Exit 0, „ohne Datenbank keine gepflegten Inhalte, Abschnitt entfällt.“ |

Grün: ja.

## BELEGE

- Muster und Gleichstand: `src/lib/livegang-pruefung.ts:211-245`. Der Test `src/lib/livegang-kontakte-werkzeug.test.ts` liest die Konstanten aus `reste.mjs` (PLATZHALTER, ALT, DEMO_WOERTER, EMAIL, TELEFON, STRASSE und ANSCHRIFT, KEINE_MAIL_ENDUNG) und vergleicht Quelle und Schalter. Er vergleicht auch `telefonZiffern` und `telefonKuerzen` an zehn Schreibweisen. Dazu prüft er mit `pruefeText` des Werkzeugs, ob in 16 Mustertexten dieselben Stellen gefunden werden (mehr als 40 Treffer).
- Je Muster ein Treffer und ein knapper Nicht-Treffer: `src/lib/livegang-kontakte.test.ts`, Gruppe „Muster wie im Prüfwerkzeug“. Beispiele: „Max Mustermann“ gegen „Max Muster“, `example.org` gegen `example.de`, „Langgasse 70“ gegen „Langgasse 701“, „9 bis 13 Uhr“ gegen „9 bis 18 Uhr“, „Demo“ gegen „Demontage“, „030 23125 123“ gegen „030 2312“, „+43 1 2345678“ gegen „+43 1 2345“.
- Eigene Nummer in sechs Schreibweisen, eigene Domain, eigene Anschrift und Anschrift der Kammer sind kein Fund. Die Werte stammen zur Laufzeit aus `content/settings.json`, nicht aus dem Test.
- Ausnahmen: je ein Test für `aufsichtsbehoerde`, `dateiname`, `amtlicher-schluessel` und `beispiel-eintrag`. Ein weiterer Test bindet die Liste, damit keine Ausnahme ohne Test dazukommt.
- Technische Felder werden übergangen: Test „übergeht Kennungen, Zeitstempel, Status, Dateiangaben, Rollen und die Steuernummer“, dazu `inhaltsTexte` mit einer Payload-Attrappe.
- Datenbanktest `src/lib/livegang-kontakte.db.test.ts`:
  1. Jede Sammlung und jedes Global der Konfiguration steht in genau einer Liste.
  2. Ein Testkontakt in einem veröffentlichten Seitentext ergibt genau 2 Funde: „Einleitung“ und „Häufige Fragen › Nr. 1 › Antwort“, jeweils mit Pfad im Admin.
  3. Ein Entwurf wird erst nach dem Veröffentlichen gemeldet.
  4. Die eigene Nummer aus den Einstellungen ergibt keinen Fund.
  Die angelegten Seiten werden am Ende gelöscht.
- Ausgabe der Livegang-Prüfung mit den eingespielten Testkontakten (Wegwerf-Datenbank, erfundene Daten):

```
Kontaktdaten in den Inhalten: 24008 Texte geprüft, 4 Funde (Testkontakte, frühere oder fremde Kontaktdaten, Redaktionsreste).
  Seitentexte › „Autoschlüssel nachmachen und programmieren“ (ID 1) › Einleitung
    Telefonnummer, die nicht in den Einstellungen steht: „030 23125 123“ · Auszug: „…sichern Gebäude ab. Rufen Sie 030 23125 123 an.“ · im Admin: /admin/collections/seiten/1
  Ratgeber › „Autoschlüssel verloren: Was jetzt zu tun ist“ (ID 1) › Kurzfassung
    Entwurfsrest oder Testangabe: „Max Mustermann“ · Auszug: „…dann sichern, dann anfragen. Max Mustermann, Beispielweg 7, 12345 Testhau…“ · im Admin: /admin/collections/ratgeber/1
  Ratgeber › „Autoschlüssel verloren: Was jetzt zu tun ist“ (ID 1) › Kurzfassung
    Anschrift, die nicht in den Einstellungen steht: „Beispielweg 7, 12345 Testhausen“ · Auszug: „…ann anfragen. Max Mustermann, Beispielweg 7, 12345 Testhausen.“ · im Admin: /admin/collections/ratgeber/1
  Einstellungen › Erreichbarkeit für Kunden › Weitere Zeilen
    Mailadresse außerhalb der eigenen Domain: „team@beispiel.test“ · Auszug: „…erminvereinbarung Anfragen an team@beispiel.test“ · im Admin: /admin/globals/einstellungen
Livegang-Prüfung: keine Platzhalter und keine veröffentlichten Beispiele gefunden.
Livegang-Prüfung: 4 Funde unter „Kontaktdaten in den Inhalten“ (oben).
```

- Testdaten (G4): Rufnummern aus dem für Film und Fernsehen freigehaltenen Bereich 030 23125 …, Mailadressen auf `.test`, Orte wie „Testhausen“ und „Beispielweg“. Die alten Angaben („Langgasse 70“, „Gloelstraße“) stehen nur dort, wo das Muster sie verlangt, wie schon in `reste.test.mjs`.
- Protokolle im Scratchpad (können beim Aufräumen verschwinden): `/tmp/claude-0/-home-user-schluesselmacher24/8c04a1e9-f760-5d39-bc57-502ed2caee90/scratchpad/qa03c-unit.log`, `…/qa03c-db.log`, `…/qa03c-build.log`, `…/livegang-1.log`, `…/livegang-2.log`, `…/reste-qa03c-2.json`.

## OFFENE FRAGEN

1. **Erreichbarkeit**: `reste.mjs` prüft auch Aussagen wie „24 Stunden geöffnet“ (Gruppe ERREICHBARKEIT, R9), der Auftrag nennt nur kontakt, alt, platzhalter und demo. Ich habe sie nicht aufgenommen. Soll sie dazu? Das wäre eine Zeile Muster und eine Zeile Test.
2. **„Max Muster“** (ohne „-mann“) nennt der Auftrag als Musternamen, `reste.mjs` kennt nur „Max Mustermann“ und „Erika Mustermann“. Weil ein Test beide Listen gleich hält, fehlt „Max Muster“ hier. Eine Erweiterung gehört in beide Dateien, und `reste.mjs` liegt außerhalb meiner Schreibrechte.
3. **Unterdomain-Mails** wie `post@mail.schluesselmacher24.de` sind hier ein Fund, im Werkzeug nicht. Das folgt der Vorgabe `liegtAufEigenerDomain`. Bitte bestätigen.
4. **Medien**: Alternativtexte und Bildunterschriften sind Kundentext. Die Sammlung `medien` ist aber nach Auftrag als Upload ausgeschlossen. Soll die Prüfung deren Textfelder lesen, ohne die Dateien?
5. **Interne Notizen** in geprüften Sammlungen werden mitgelesen, etwa die Freigabenotiz beim Hersteller, weil die Prüfung über die Dokumente läuft. Ausgenommen ist nur die Steuernummer. Eine fremde Mailadresse in einer internen Notiz würde den Produktions-Build anhalten. So lassen?
6. **Sperrtage und Orte** sind ausgeschlossen: Der Sperrgrund ist intern, die Orte sind amtlicher, nur lesbarer Stamm. Bitte bestätigen.
7. **Nach dem Abschluss** entfällt `_werkstatt` (laut `eslint.config.mjs`). Dann schlägt `src/lib/livegang-kontakte-werkzeug.test.ts` mit klarer Meldung fehl und gehört gelöscht. Übersprungen wird er nicht von selbst (G8).
8. **Zeitpunkt der Prüfung**: Die Livegang-Prüfung läuft nur im Build. Ein Text, der nach dem Build im Admin veröffentlicht wird, ist ohne Prüfung live, bis zum nächsten Produktions-Build oder einem Aufruf von `npm run pruefen:livegang`. Soll die Prüfung zusätzlich laufen, etwa beim Speichern oder als täglicher Lauf? Das liegt außerhalb dieses Pakets.

## FÜR MENSCHEN

- **Orchestrator**: In `docs/LIVEGANG.md`, Zeile 138, steht die Livegang-Prüfung noch ohne „Kontaktdaten in den Inhalten“. Die Datei liegt außerhalb meiner Schreibrechte; ergänzt werden kann zum Beispiel: „… oder in den gepflegten Inhalten Test- und Altkontakte stehen (docs/betrieb/admin-alltag.md, Abschnitt 13)“.
- **Orchestrator**: Entscheidungen zu den offenen Fragen 1 bis 8. Für die Fragen 1 und 2 muss `reste.mjs` mitgeändert werden, sonst schlägt der Gleichstand-Test fehl.
- **Inhaber**: Gilt eine fremde Angabe, die die Prüfung meldet, mit Absicht (etwa eine Herstellernummer), braucht sie einen Eintrag mit Grund und Test in `KONTAKT_AUSNAHMEN`. Bitte nicht in die Einstellungen schreiben, um die Meldung zu umgehen: Was dort steht, erscheint auf der Seite.
- **Team**: Abschnitt 13 in `docs/betrieb/admin-alltag.md`. Die Meldung nennt den Pfad im Admin; dort das Feld korrigieren und neu veröffentlichen.

=== ENDE FA-QA-03C · BEREIT ZUR RÜCKGABE ===

## Abnahme durch den Orchestrator (28.11.2026, 23:35 MEZ)
- Übernommen als 88f099d. Nachzug 3358813: Das neue Global `systemerklaerungen` (FA-INHALT-06) steht in `GEPRUEFTE_GLOBALS`; `docs/LIVEGANG.md` nennt die Prüfung der Inhalte.
- Build mit neuer, leerer Datenbank `sm24_frisch_3` auf dem gemeinsamen Stand (FA-INHALT-06 und FA-QA-03C): Migrationen mit `20261128_215901_systemerklaerungen`, Seed „systemerklaerungen: 16 angelegt“, Livegang-Prüfung „24119 Texte geprüft“ ohne Fund, `next build` 206/206. Browser (iPhone 13, Desktop) auf acht Seiten: 200, keine Konsolenfehler, kein seitliches Überlaufen. Datenbank danach gelöscht.
- Entscheidungen zu den offenen Fragen:
  1. ERREICHBARKEIT übernommen (drei Muster aus `reste.mjs`, Gleichstand-Test erweitert, Test mit Treffer und knapp kein Treffer; „Notdienst rund um die Uhr“ bleibt kein Fund).
  2. „Max Muster“ bleibt draußen, solange `reste.mjs` es nicht kennt.
  3. Unterdomains als Fund: bestätigt (Vorgabe `liegtAufEigenerDomain`).
  4. Alternativtexte der Medien: nicht in diesem Paket; Teil von FA-INHALT-04B (Alt-Text-Pflicht).
  5. Interne Notizen: Die Freigabenotiz beim Hersteller (`freigabeNotiz`, „Nur intern“) ist jetzt ausgenommen, weil sie die Mailadresse des zustimmenden Herstellers nennen darf; Test erweitert. Sonst gibt es in den geprüften Sammlungen kein als intern beschriebenes Feld.
  6. Sperrtage und Orte bleiben ausgeschlossen: bestätigt.
  7. Werkzeug-Test bei entfallendem `_werkstatt`: so lassen (G8); beim Abschluss mit entfernen.
  8. Prüfung nach dem Build (beim Speichern oder täglich): vorgemerkt für die Zeit nach dem Livegang.
- Prüfkette nach dem Nachzug: Typprüfung, Lint, Unit 5501, DB (Datei livegang-kontakte) 4 grün; `reste.mjs --nur erreichbarkeit` ohne Fund.
