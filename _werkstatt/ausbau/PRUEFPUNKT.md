# PRÜFPUNKT
Stand: 2026-12-09 17:20 MEZ · Sitzung lucid-maxwell (Nachfolge 5e517e4d) · Branch claude/lucid-maxwell-yjlzn0 · Zustand Livegang 27 (A-122) wird ausgerollt.

Auftrag des Nutzers (09.12.): „Stell alles online.“ Nach Livegang 26 zeigte ABUS Magtec live noch „Preise in Abstimmung“, weil die Live-Datenbank den Haken vom 28.11. trägt. A-122: Der Seed zieht den Haken „Preise bestätigt“ beim Build nach, aber nur, wenn das Global seit seiner Anlage nie gespeichert wurde; jedes Speichern im Admin friert ihn ein. Zwei Prüfrunden mit je drei Opus-Prüfern, alle Befunde eingebaut.
main und Produktion: main wird per Fast-Forward auf den A-122-Stand gezogen (dauerhafte Anweisung „bitte immer alles live stellen“). Die Produktion läuft weiter als Schaufenster (A-087): Warenkorb ja, Bezahlen erst mit Stripe und Resend.
Letzter grüner Code-Commit: A-122 dieser Sitzung (tsc, ESLint, Unit 7299, DB 248, Build).
Laufende Pakete: keine. Arbeitskopie der Auswahl: `_werkstatt/ausbau/bilder/arbeit/runde4/eingang-auswahl` (ignoriert).
Nächster exakter Schritt: Produktions-Deployment verfolgen, dann öffentlich prüfen, ob Magtec bestellbar ist (`/abus-magtec` ohne „Preise in Abstimmung“, `/artikel` ohne „Bald bestellbar“, Menü mit „Einzeln oder gleichschließend“). Zeigt Magtec weiter „in Abstimmung“, wurde das Global im Live-Admin schon gespeichert; dann bleibt MA-76. Danach Testzahlungen, sobald der Nutzer Vorschau-Datenbank und Stripe-Testmodus nach `docs/LIVEGANG.md` eingerichtet hat; Artikelliste des Inhabers mit `scripts/artikel-import.mjs`; Runde-5-Bilder nach dem Erzeugen einlesen.
Wartet auf den Nutzer: MA-76 (nur falls Magtec nach Livegang 27 live nicht bestellbar ist), MA-75 (an den Inhaber weitergeben), MA-74, MA-10, MA-21, MA-31, MA-32, MA-34, MA-42 und MA-64. Wartet auf den Inhaber: Abschnitt 3C von `UEBERGABE.md`.
Weckrufe: keine. Wachhund: keiner. Nächste Nummern: A-123, MA-77.
Frühere Stände: `git log -p -- _werkstatt/ausbau/PRUEFPUNKT.md`.
