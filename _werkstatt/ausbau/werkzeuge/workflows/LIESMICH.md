# Workflow-Skripte der Sitzung 5e517e4d (Archiv)

Die Skripte für das Workflow-Werkzeug von Claude Code, mit denen diese Sitzung vom 5. bis 8.12.2026 gearbeitet hat: Bildzuordnung (F5b bis F5d), Prompt-Prüfungen (Runde 3 und 4), Livegang-Prüfungen (LG13 bis LG21), Shop-Wellen und Fusionslauf. Sie liegen hier nur als Muster und Beleg, sie laufen nicht von selbst.

- Wiederverwenden: Skript lesen, Pfade anpassen (sie zeigen auf den Scratchpad der alten Sitzung, der mit dem Container verloren ist) und als `script` an das Workflow-Werkzeug geben.
- Modelle stehen in jedem `agent()`-Aufruf ausdrücklich (Leitstand: Haiku als Regel, Opus nur für Stufe 3, Jury und HALT-Bestätigung). Agenten committen nie.
- Besonders nützlich für die nächsten Schritte: `f5d-zuordnung.js`, `f5c-zuordnung.js`, `f5c-jury.js`, `f5b-bilder-zuordnen.js` (gelieferte Bilder zuordnen und auswählen), `lg21-gegenpruefung.js`, `lg20-gegenpruefung.js`, `lg19-gegenpruefung.js` und `lg18-oeffentliche-pruefung.js` (Livegang prüfen), `bp-json-4-gegenpruefung.js` und `bp-json-4-schlusspruefung.js` (Prompts prüfen).

| Datei | Stand (MEZ) | Zweck laut Skript |
|---|---|---|
| `sm24-livegang-anforderungen.js` | 05.12. 13:45 | Read-only: what the code expects from env vars, database, storage, mail and payment before go-live |
| `sm24-chrome-prompt-pruefen.js` | 05.12. 14:20 | Chrome-Prompt für die Restschritte des Livegangs aus vier Blickwinkeln adversarial prüfen, plus Vollständigkeitskritik |
| `f0-preis-schnappschuss.js` | 05.12. 22:00 | F0 Sicherungsnetz: Preis-Schnappschuss (gerechnet und gerendert) vor dem ersten Gestaltungscommit |
| `f1-glyphen-g1.js` | 05.12. 22:03 | F1 Haiku-Paket G1: neun fehlende Umriss-Glyphen im Stil der vorhandenen Familie |
| `f3-bausteine-a.js` | 05.12. 23:22 | Fusionslauf F3, Gruppe A: Bausteinpakete B1 und B5 mit Haiku-Agenten bauen (ohne Prüfrunden durch Agenten) |
| `fusion-f4-routen.js` | 06.12. 00:33 | Fusionslauf F4: T2/T3-Routen in neun Haiku-Paketen auf die neuen Vorlagen umstellen (ohne Commit) |
| `fusion-f4-routen-2a.js` | 06.12. 01:08 | Fusionslauf F4: T4/T5-Reste, Konfiguratoren T6 und Warenkorb/Kasse T7 in Haiku-Paketen umstellen (ohne Commit) |
| `fusion-f4-routen-2b.js` | 06.12. 01:09 | Fusionslauf F4: Anfragen T8, Ratgeber T9, Recht T10, Suche und 404 T11 in Haiku-Paketen umstellen (ohne Commit) |
| `fusion-f4-restschliff.js` | 06.12. 01:41 | Fusionslauf F4: Restschliff der Nebenbausteine (Mono, Versalien, alte Radien) in drei Haiku-Paketen, nur Klassen, ohne Commit |
| `livegang13-vorpruefung.js` | 06.12. 04:47 | Diff origin/main..HEAD vor dem Livegang auf G9, rote Linien und Laufzeitrisiken prüfen, Blocker gegenprüfen |
| `f5-bilder-zuordnen.js` | 06.12. 07:45 | Ordnet 113 generierte Bilder ihren Bild-IDs zu und prüft K.-o.-Merkmale (nur lesend, Haiku) |
| `livegang14-code.js` | 06.12. 13:35 | Livegang 14: den live gegangenen Unterschied unter drei Blickwinkeln prüfen und jeden Befund gegenprüfen |
| `livegang14-bilder.js` | 06.12. 13:46 | Livegang 14: Bildausschnitte der Live-Seite sichten und jeden Befund gegenprüfen |
| `livegang14-bilder-wf_c9a522ef-e7a.js` | 06.12. 13:49 | Livegang 14: Bildausschnitte der Live-Seite sichten und jeden Befund gegenprüfen |
| `f5b-bilder-zuordnen.js` | 06.12. 15:23 | Ordnet 48 neue generierte Bilder ihren Bild-IDs zu und prüft K.-o.-Merkmale (nur lesend, Haiku) |
| `bp-json-anreicherung.js` | 06.12. 15:47 | Pflichtelemente und Prüfpunkte je Bildauftrag ableiten und adversarial gegenprüfen |
| `bp-json-luecken.js` | 06.12. 15:52 | Bildlücken gegen sicher24 und die Bildmatrix finden, Jury, neue Bildaufträge mit Szenensätzen |
| `bp-json-gegenpruefung.js` | 06.12. 16:07 | JSON-Prompts je Los auf Widersprüche, Fehlzuordnungen und erfundene Elemente prüfen, Befunde gegenprüfen |
| `bp-stellen-2-review.js` | 06.12. 16:32 | Gegenprüfung BP-STELLEN-2: drei Prüfer je Blickwinkel, Jury verifiziert jeden Fund |
| `anreicherung-ma71.js` | 06.12. 18:30 | Anreicherung (must_show, checkpoints) für L03a/b, L04a/b, R04a/b, L50a: Entwurf je Bild, Jury prüft gegen Quelltext und Prüfpunkte |
| `lg15-gegenpruefung.js` | 06.12. 18:43 | Livegang 15: Code-Unterschied f5243bd..1dcdf4d mit drei Findern prüfen, jeden Fund von einer Jury widerlegen lassen |
| `lg15-sichtpruefung.js` | 06.12. 18:53 | Livegang 15: 86 Ausschnitte der Bildstellen auf der Produktion sichten (Haiku je Stapel), Verdachtsfälle von Opus gegenprüfen |
| `lg15-sichtpruefung-wf_2e5533e6-1c1.js` | 06.12. 18:54 | Livegang 15: 86 Ausschnitte der Bildstellen auf der Produktion sichten (Haiku je Stapel), Verdachtsfälle von Opus gegenprüfen |
| `a102-gegenpruefung.js` | 06.12. 19:17 | Gegenprüfung der Nachbesserungsaufträge K20/K21 (J-15) und der Schattenkorrektur: zwei Finder, Jury je Fund |
| `f5c-zuordnung.js` | 06.12. 19:35 | F5c: 118 neue Rohbilder den Bildaufträgen zuordnen und nach KL-1 bis KL-10 vorprüfen (6 Haiku-Prüfer) |
| `re-gegenpruefung.js` | 06.12. 19:39 | RE-Prompt: die 26 nicht gegengeprüften Befunde (blocker, wichtig) der zweiten Prüfung gegen Prompt und Repository widerlegen oder bestätigen (5 Haiku-Prüfer) |
| `f5c-jury.js` | 06.12. 19:42 | F5c: Opus-Jury für die zwölf Lücken-IDs mit Fotos (20 Kandidaten): KL-1 bis KL-10 und Prüfpunkte am Original, je ID eine Vorauswahl oder keins |
| `re-v4-jury.js` | 06.12. 20:05 | RE-Prompt v4: Schmiede-Bewertung P1 bis P13, zwei rote Teams und Vollständigkeitsprüfung gegen die Befunde |
| `lg16-sichtpruefung.js` | 06.12. 23:02 | Livegang 16: Ausschnitte der Produktion sichten (Haiku), jeden Verdacht gegenprüfen (Opus) |
| `f5d-zuordnung.js` | 07.12. 00:58 | F5d: 43 neue Rohbilder per Bildinhalt den bestandenen Aufträgen zuordnen und technische Mängel notieren (Haiku) |
| `pm-shop-verstehen.js` | 07.12. 02:23 | P&M-Shopanalyse gegen den heutigen SM24-Shop abgleichen und einen Umbauplan ableiten |
| `r3-prompts-gegenpruefen.js` | 07.12. 02:33 | Runde-3-Bildprompts (critical_details) je Bildgruppe prüfen und Befunde gegenprüfen |
| `shop-welle-1.js` | 07.12. 03:11 | Shop-Umbau Welle 1: Artikelliste, Artikelseite, Warenkorb-Schublade umsetzen, gegenprüfen, nachbessern |
| `shop-welle-2.js` | 07.12. 03:13 | Shop-Umbau Welle 2: Codelinien-Liste, Codeprodukt-Seite, Kopf und Menü umsetzen, gegenprüfen, nachbessern |
| `r3-fassung2-gegenpruefung.js` | 07.12. 03:39 | Gegenprüfung der sinngemäß übertragenen Sätze in Fassung 2 der Runde-3-Prompts |
| `shop-welle-3.js` | 07.12. 03:45 | Shop-Umbau Welle 3: Produktsuche mit Code-Schnellsuche, /shop als Sortimentsseite, Startseiten-Kaufeinstieg; umsetzen, gegenprüfen, nachbessern |
| `lg18-oeffentliche-pruefung.js` | 07.12. 07:46 | Livegang 18: Produktion aus fünf Blickwinkeln prüfen, jeden Befund gegenprüfen, Vollständigkeit bewerten |
| `lg18-jury-offene-befunde.js` | 07.12. 08:51 | Livegang 18: offene und widersprüchliche Befunde unabhängig beurteilen (Jury) |
| `lg19-gegenpruefung.js` | 07.12. 10:29 | Livegang 19: zwei unabhängige Skeptiker prüfen Gleichheit der Produktion mit LG18 und die vier Bilder; Jury nur bei Widerspruch |
| `bp-json-4-gegenpruefung.js` | 07.12. 16:03 | Gegenprüfung der Runde-4-Prompts, des Chrome-Starttexts und der Vollständigkeit; Jury entscheidet |
| `bp-json-4-schlusspruefung.js` | 07.12. 16:42 | Schlussprüfung von Fassung 2 der Runde-4-Prompts: geänderte Prompts, Chrome-Trockenlauf, Konsistenz; Jury bei Befunden |
| `sm24-uebergabe-erheben.js` | 07.12. 18:22 | Stand von Webseite, offenen Aufgaben, Bildern und Prozess für den Übergabe-Prompt erheben (nur lesend) |
| `lg20-gegenpruefung.js` | 07.12. 18:30 | Livegang 20: zwei unabhängige Prüfer prüfen Gleichheit der Produktion mit LG19 und die Auslieferung bei Vercel (nur lesend) |
| `sm24-uebergabe-gegenpruefung.js` | 07.12. 18:40 | Übergabe-Prompt und Akten der Übergabe (A-114, PRUEFPUNKT, STATUS) gegen das Repository prüfen: drei Prüfer, Jury |
| `lg21-uebergabe-gegenpruefung.js` | 08.12. 06:42 | Nachtrag F5e im Übergabe-Prompt und in den Akten (A-115, PRUEFPUNKT, MA-74) gegen das Repository widerlegen (nur lesend) |
| `lg21-gegenpruefung.js` | 08.12. 06:50 | Livegang 21: zwei unabhängige Prüfer prüfen Gleichheit der Produktion und die Auslieferung bei Vercel (nur lesend) |
