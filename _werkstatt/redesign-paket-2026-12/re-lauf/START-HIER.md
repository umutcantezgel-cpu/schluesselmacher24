# Übergabe · RE-Lauf (Reverse Engineering sicher24 und Gräfe24) · Stand 06.12.2026, 19:20 MEZ

Für die Claude-Code-Sitzung, die hier weitermacht. Diese Datei sagt, was fertig ist, was offen ist und was als Nächstes kommt.

## Worum es geht

Der Inhaber will SM24 noch näher an sicher24.de (Leitbild) und graefe24.de (Shop-Tiefe) bringen. Übernommen werden Design, Struktur und die Bauprinzipien der Identität, also Informationsarchitektur, Seitentypen, Abschnittsfolgen, Raster, Typo-Skala, Radien, Bausteine, Zustände, Bewegung und mobile Muster. Nie übernommen werden Inhalte und Erkennungszeichen, also Texte, Bilder, Logos, Markenfarben, Symbol- und Schriftdateien und Code (R11, UWG § 4 Nr. 3). Eine Verwechslungsprobe sichert das ab. Der Fusionslauf hat SM24 schon in diese Richtung umgebaut (F0 bis F6, live mit noindex). Der RE-Lauf misst beide Referenzen jetzt vollständig nach und gleicht alle Routen an eine gemessene Blaupause an.

## Was fertig ist

- **Prompt:** `../fusion/CODE-REVERSE-ENGINEERING.md` (Fassung v3).
  - Format der Datei: Kopf, Block im `text`-Zaun, Gebrauchsanleitung.
  - Inhalt des Blocks: Einstellungen, Grenzen, Übernahmeregel Ü-1 bis Ü-6, Vorrang, Rollen, Fachkern A bis J, Phasen PH0 bis PH6, Tests, Regelkreise, Abnahme RZ-01 bis RZ-14 mit Abschlussregel und Zielsatz.
- **Eingearbeitet sind:**
  - alle 51 bestätigten Befunde der ersten Prüfung (Vorfassung, Kennungen damals R0 bis R6 und Z-01 bis Z-14);
  - der Stand des Arbeitsbranchs vom 06.12.2026: Fusionslauf fertig, live, H1 der Startseite ist die Hub-Frage (A-092-24), `fusion-routen.md` mit Vorzeige-Routen (A-092-02), Preis-Schnappschüsse vorhanden, 94 `page.tsx`;
  - die Gleichzeitigkeitsregel: Läuft die Orchestrator-Sitzung noch, arbeitet der RE-Lauf auf `rettung/re-<Sitzung>` und meldet den Zweig am Ende zum Zusammenführen.
- **Aufklärung vom 06.12.2026:** Die Startwerte stehen im Prompt (Fachkern B, D und G). Rohdaten liegen nur in der ZIP-Datei (`aufklaerung/`), nie im Repository.

## Was offen ist

- **Zweite Prüfung (v3):** Vier Prüfer sind gelaufen: Schmiede-Abnahme, Konsistenz, Repo-Fakten, Ausführbarkeit und Recht. Ihre 69 Befunde stehen in `BEFUNDE.md` (3 blocker, 42 wichtig, 24 klein). Gegengeprüft sind die Befunde aus Schmiede und Konsistenz: 18 bestätigt, 14 verworfen; die übrigen 37 sind nicht gegengeprüft. Eingearbeitet ist noch nichts, denn der Nutzer hat die Prüfung im Sinne von Rapid Prototyping beendet.
- **Schmiede-Abnahme:** 19 von 26 Punkten, keine 0; die Freigabe-Schwelle liegt bei 23. Nach Einschätzung des Prüfers reichen die Fixes F-01 bis F-07 für 25 bis 26 Punkte.
- **Die drei Blocker, kurz:**
  1. Gleichzeitigkeit, Herzschlag (ausfuehrung/RE-B01): Ein 150 Minuten alter Herzschlag heißt im Livegang meist „wartet auf den Nutzer“, nicht „beendet“. Der RE-Lauf darf dann nicht auf ARBEITSBRANCH schreiben oder mergen, denn das nächste „Stell alles live“ brächte ihn ungeprüft auf main. Er bleibt auf seinem Zweig, bis der Nutzer das Zusammenführen anweist.
  2. Gleichzeitigkeit, Basis (konsistenz/V3-01, bestätigt): Nach jedem Merge von ARBEITSBRANCH zählen Proben gegen den Basis-Commit fremde Änderungen als eigene. Die Basis muss nach jedem Merge neu gezogen werden, oder die Proben vergleichen nur die eigenen Commits.
  3. Abrufregel (ausfuehrung/RE-B02): Eine Bedienung löst mehrere Anfragen gleichzeitig aus. Bedienungen zählen deshalb als ein Seitenaufruf, mit einer Warteschlange in page.route. Nachgeladene Bilder beim Scrollen sind Unteranfragen.

## Nächste Schritte (eine Möglichkeit wählen)

1. **Empfohlen: vorher nachschärfen** (etwa 30 Minuten, ohne neue Prüfrunde). Zuerst die drei Blocker, vor allem RE-B01: Ohne diesen Fix kann ein unfertiger Umbau über ARBEITSBRANCH live gehen.
   - `BEFUNDE.md` lesen;
   - die Befunde der Schwere „blocker“ und „wichtig“ direkt im Block von `../fusion/CODE-REVERSE-ENGINEERING.md` einarbeiten, Format beibehalten, keine verschachtelten Codeblöcke, letzte Zeile des Blocks bleibt „ENDE DES RE-AUFTRAGS“;
   - Commit „DOKU: RE-Prompt nachgeschärft“, Push nach den Regeln des LEITSTANDS;
   - danach starten wie in Schritt 2.
2. **Starten:** die Gebrauchsanleitung am Ende von `../fusion/CODE-REVERSE-ENGINEERING.md` befolgen. Ohne die Blocker-Fixes geht das nur, wenn der Nutzer bis zum Ende des Laufs keinen Livegang anweist.

## Regeln für diese Übergabe

- Keine Bildschirmfotos, kein HTML, kein Text und keine Dateien von sicher24 oder Gräfe24 ins Repository (R11, G13). Der Ordner `aufklaerung/` aus der ZIP-Datei gehört, falls überhaupt nötig, nach `_werkstatt/ausbau/bilder/arbeit/re/`; dieser Pfad ist git-ignoriert.
- Arbeitsfassungen des Prompts (`arbeitsstand/` in der ZIP-Datei) sind nur Nachschlagewerk. Gültig ist `../fusion/CODE-REVERSE-ENGINEERING.md`.
