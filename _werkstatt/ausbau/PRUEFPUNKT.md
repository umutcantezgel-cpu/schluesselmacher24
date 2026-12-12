# PRÜFPUNKT
Stand: 2026-12-12 21:35 MEZ · Sitzung baa008e3 · Branch claude/charming-heisenberg-q4ocfc · Zustand PAUSE auf Wunsch des Nutzers bis etwa 23:55 (Weckruf gestellt); danach Rest von A-141 und Livegang 37.

Aufträge des Nutzers am 12.12.:
- 15:45 Ausbau fortsetzen und die Seite fertigstellen (A-130 bis A-132); bei grünen Prüfungen ohne Rückfrage live; keine PRs schließen, nur vorschlagen.
- 17:00 Runde 7 Gestaltungselemente (A-133); 17:20 „stell alles live soweit du kannst“.
- 18:30 Mission „Portal und Sortiment“ (`.mission/`, Mission Control): Informationsportal und Kundenservice mit Unterseiten, Elektronische Zutrittslösungen, Großkunden, dünne Seiten füllen, Schlüssel nach Code mit Herstellerkacheln, Artikel mit „Preis auf Anfrage“. Lokale SEO je Großstadt macht eine eigene Sitzung.
- 20:25 „Stelle sicher, dass der KI-Chatbot auch komplett vorhanden ist“ (A-141).
- 21:15 Rapid Prototyping: keine Jury, keine Prüfrunden mehr, nur umsetzen. Die Gestaltung maximal aufwerten, mit zehn Repos als Hilfe (nur lesen, nichts kopieren, R11) und den 100 Gestaltungselementen der Runde 7, sobald sie da sind. Vor dem Livegang nur die schlanke Prüfung (tsc, ESLint, Unit, Build, Browser bei 390 und 1440 px).
- 21:25 „mach 2,5 std. pause“.

main und Produktion: main = 0a064aeb (Livegang 36). Das Schaufenster (noindex) bleibt an.
Auf dem Branch, noch nicht live: A-136, A-137, M1-T01 bis M1-T05, A-141 (a6cb7af3) und der Zwischenstand vor der Pause.
Letzter grüner Code-Commit: a6cb7af3 (tsc 0, ESLint 0, Unit 449 Dateien mit 7559 grünen Tests, Build 238 Seiten, Browser bei 390 und 1440 px ohne Mangel, axe 0).
Zwischenstand vor der Pause: Der Nachweis steht jetzt für „Formulare und Anfragen“ und die Rubrikkarten des Beraters in denselben Worten (`nachweisInWorten`; beim Roller mit Ersatznachweis). tsc 0, betroffene Unit-Tests 84 grün.
Laufende Pakete: keine. Workflow wf_dcfd522e-276 (Themenentwürfe für Seiten ohne Datenquelle) in der Jury-Phase angehalten. Die Entwürfe der 7 Gruppen und die Fragenbatterie liegen im Journal. Fortsetzen mit resumeFromRunId, oder die Entwürfe ohne Jury nur mechanisch prüfen (Rapid Prototyping).
Nächster exakter Schritt (Rest von A-141, ohne Jury):
1. FUELLWOERTER um „dauert dauern funktioniert funktionieren laeuft“ ergänzen und den Test `woerter` anpassen.
2. Beispielknöpfe sperren, solange das Wissen lädt; nach „Erneut laden“ und „Antwort abbrechen“ den Fokus ins Eingabefeld setzen.
3. SERVICE_FAQ nach `service-und-termin/faq.ts` verschieben und in `seitenfragen.ts` aufnehmen.
4. Seitenkarten aus der Seitensammlung bauen: nur Seiten, die Überschrift und Einleitung zeigen, ohne partner-werden.
5. Eine Magtec-Karte mit den Werten der Seite anlegen.
6. Die Aussagen über „alle Inhalte“ an die tatsächliche Abdeckung anpassen.
7. Die Themenentwürfe einbauen.
Danach: Prüfung, A-141 in ENTSCHEIDUNGEN (Entwurf a141-entscheidung-entwurf.md im Scratchpad der Sitzung), Akten-Commit, Livegang 37 (Grundlage lg37-alt im Scratchpad), mc.py M1-T06 und Gate M1. Dann die Gestaltung (Aufgabe 82).
Wartet auf den Nutzer:
- MA-84, MA-85 (PR-Vorschlag), MA-86, MA-87;
- das Fortsetzen des angehaltenen M2-Workflows (wf_6018c473-876, nur auf Anweisung);
- den Chrome-Lauf der Runde 7 (100 Gestaltungselemente) und den Rest der Runde 6;
- MA-79 bis MA-83 (an den Inhaber);
- MA-75, MA-74, MA-10, MA-21, MA-31, MA-32, MA-34, MA-42 und MA-64.
Wartet auf den Inhaber: Block 1 und 2 von `RESTLISTE-START.md`.
Weckrufe: einer, Fortsetzung nach der Pause gegen 23:55. Wachhund: keiner. Nächste Nummern: A-138 (vorgemerkt für das Funktionsliste-Werkzeug), A-142, MA-88, M-06.
Frühere Stände: `git log -p -- _werkstatt/ausbau/PRUEFPUNKT.md`.
