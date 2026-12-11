# Übergabe · RE-Lauf (Reverse Engineering sicher24 und Gräfe24) · Stand 06.12.2026, 21:32 MEZ

Für die Claude-Code-Sitzung, die hier weitermacht. Diese Datei sagt, was fertig ist, was offen ist und was als Nächstes kommt.

## Worum es geht

Der Inhaber will SM24 noch näher an sicher24.de (Leitbild) und graefe24.de (Shop-Tiefe) bringen. Übernommen werden Design, Struktur und die Bauprinzipien der Identität, also Informationsarchitektur, Seitentypen, Abschnittsfolgen, Raster, Typo-Skala, Radien, Bausteine, Zustände, Bewegung und mobile Muster. Nie übernommen werden Inhalte und Erkennungszeichen, also Texte, Bilder, Logos, Markenfarben, Symbol- und Schriftdateien und Code (R11, UWG § 4 Nr. 3). Eine Verwechslungsprobe sichert das ab. Der Fusionslauf hat SM24 schon in diese Richtung umgebaut (F0 bis F6, live mit noindex). Der RE-Lauf misst beide Referenzen jetzt vollständig nach und gleicht alle Routen an eine gemessene Blaupause an.

## Was fertig ist

- **Prompt:** `../fusion/CODE-REVERSE-ENGINEERING.md` (Fassung v4).
  - Format der Datei: Kopf, Block im `text`-Zaun, Gebrauchsanleitung.
  - Inhalt des Blocks: Einstellungen, Grenzen, Übernahmeregel Ü-1 bis Ü-6, Vorrang, Rollen, Fachkern A bis J, Phasen PH0 bis PH6, Tests, Regelkreise, Abnahme RZ-01 bis RZ-14 mit Abschlussregel und Zielsatz.
- **Eingearbeitet sind:**
  - alle 51 bestätigten Befunde der ersten Prüfung (Vorfassung, Kennungen damals R0 bis R6 und Z-01 bis Z-14);
  - der Stand des Arbeitsbranchs vom 06.12.2026: Fusionslauf fertig, live, H1 der Startseite ist die Hub-Frage (A-092-24), `fusion-routen.md` mit Vorzeige-Routen (A-092-02), Preis-Schnappschüsse vorhanden, 94 `page.tsx`;
  - seit v4 alle 45 Befunde der Schwere blocker und wichtig aus der zweiten Prüfung, mit sechs begründeten Abweichungen vom vorgeschlagenen Fix (`BEFUNDE.md`, Abschnitt „Einarbeitung v4“); die vier von der Gegenprüfung verworfenen bleiben draußen.
- **Die drei Blocker sind behoben:**
  1. Gleichzeitigkeit (RE-B01): Der Lauf schreibt und mergt nie auf ARBEITSBRANCH, gleich wie alt der Herzschlag dort ist. Er arbeitet auf genau einem Zweig `rettung/re-<Kennung>` (lehnt der Remote den Push ab, auf seinem Sitzungsbranch) und führt alle Steuerdateien als `re/*-RE.md`. Zusammengeführt wird nur über die Orchestrator-Sitzung auf Anweisung des Nutzers, live erst nach Freigabe des Inhabers.
  2. Basis (V3-01): Proben auf „leer“ oder „ohne Änderung“ messen nur den eigenen Anteil seit dem letzten Fremdstand; was schon auf dem Fremdstand auftritt, zählt als Bestand.
  3. Abrufregel (RE-B02): G1 wörtlich, höchstens eine Anfrage je Sekunde an jeden Referenz-Host, auch für Bilder, Skripte, Schriften, Sitemaps und Weiterleitungen; Service Worker und Vorabladen gesperrt; 3 s zwischen zwei Seitenaufrufen, auch innerhalb einer Bedienung; ein einziger Erfassungsprozess je Referenz.
- **Gegenprüfung v4:** Drei Opus-Prüfer haben v4 gegengeprüft: die Schmiede-Abnahme (21 von 26 Punkten vor dem Einarbeiten) und zwei rote Teams, eins zur Gleichzeitigkeit und eins zu Abruf und Recht. Alle ihre Befunde sind eingearbeitet (`BEFUNDE.md`, Abschnitt „Einarbeitung v4“). Eine weitere Prüfrunde gibt es auf Wunsch des Nutzers nicht (A-104).
- **Aufklärung vom 06.12.2026:** Die Startwerte stehen im Prompt (Fachkern B, D und G). Rohdaten liegen nur in der ZIP-Datei (`aufklaerung/`), nie im Repository.

## Was offen ist

- Der RE-Lauf selbst. Er ist noch nicht gestartet; wann, entscheidet der Nutzer.
- Die 24 kleinen Befunde der zweiten Prüfung sind nur eingearbeitet, wo sie an derselben Stelle lagen wie ein großer (V3-14 bis V3-16, V3-18). Der Rest ist Feinschliff und hält den Start nicht auf.
- Das Motion-Paket (`_werkstatt/motion-paket/`, seit heute auf main) ist ein Plan mit Ausführungs-Prompts M0 bis M7. M1, M2, M4 und M5 betreffen dieselben Bereiche wie der RE-Lauf: Startbühne, Kacheln, Kaufbox und Ablauf, Navigation und Suche. Beide nicht gleichzeitig laufen lassen; die Reihenfolge entscheidet der Nutzer.
- Vercel baut Vorschauen auch aus dem RE-Zweig. Wer das nicht will, nimmt den Zweig in den Vercel-Einstellungen von automatischen Builds aus (Ignored Build Step); das macht nur der Nutzer (G3). Vor einem Livegang des Umbaus steht eine anwaltliche Prüfung der übernommenen Abschnittsfolgen und Bausteine (UWG § 4 Nr. 3, R10); die Verwechslungsprobe ersetzt sie nicht.
- Die Kontaktbögen des Laufs (SM24 neben Referenz) liegen nur in seiner Sitzung, nie im Repository. Der Lauf nennt ihre Pfade in `re/STATUS-RE.md` und in seiner letzten Antwort; wie man sie aus einer Cloud-Sitzung holt, bitte prüfen.

## Nächste Schritte

1. **Starten** nach der Gebrauchsanleitung am Ende von `../fusion/CODE-REVERSE-ENGINEERING.md`:
   - Die Modellsperre setzt nur der Nutzer (G10), in den Benutzereinstellungen von Claude Code; ob sie in einer Cloud-Sitzung greift, bitte prüfen (Gebrauchsanleitung Punkt 1).
   - Eine neue Claude-Code-Sitzung auf dem Repository öffnen, nicht diese Orchestrator-Sitzung. Ihr Sitzungsbranch ist nicht der Arbeitsbranch; den holt der Lauf selbst.
   - Den Block einfügen, danach `/goal` mit dem Zielsatz aus dem Abschnitt ABNAHME setzen.
   - Mitlesen auf dem RE-Zweig: `re/STATUS-RE.md`, `re/ABNAHME-RE.md`, `re/delta.md`, `re/MENSCHEN-RE.md`.
2. **Während des Laufs** arbeitet die Orchestrator-Sitzung auf dem Arbeitsbranch weiter, Livegänge bleiben möglich. Der RE-Zweig geht dabei nicht mit live.
3. **Am Ende** meldet der Lauf RE · ABSCHLUSS oder RE · HALT mit seinem Zweig. Zusammenführen nur auf Anweisung des Nutzers über die Orchestrator-Sitzung, live erst nach Freigabe des Inhabers.

## Regeln für diese Übergabe

- Keine Bildschirmfotos, kein HTML, kein Text und keine Dateien von sicher24 oder Gräfe24 ins Repository (R11, G13). Der Ordner `aufklaerung/` aus der ZIP-Datei gehört, falls überhaupt nötig, nach `_werkstatt/ausbau/bilder/arbeit/re/`; dieser Pfad ist git-ignoriert.
- Arbeitsfassungen des Prompts (`arbeitsstand/` in der ZIP-Datei) sind nur Nachschlagewerk. Gültig ist `../fusion/CODE-REVERSE-ENGINEERING.md`.
