# Fortschritt – SCHLÜSSELMACHER24
Stand: Livegang 36 ist live, Livegang 37 wird vorbereitet (KI-Berater vollständig, Kundenservice und
Informationsportal, Reflow 320 px). · Branch: `claude/charming-heisenberg-q4ocfc` · Ziele: `docs/ziele.json`

## Auftrag
Kernabsicht: schluesselmacher24.de auf dem Bestand zum klarsten Schlüsseldienst online machen. Jeder Weg endet
in derselben Kasse oder in einer vollständigen Anfrage, jede Aussage ist belegt, und die Gestaltung wirkt wie von
einem erstklassigen Studio für genau diesen Betrieb.
Erfolg: alle Ziele in `docs/ziele.json` erledigt, `verify` grün, Produktion nach jedem Livegang geprüft.
Overkill-Vision: ein Fachbetrieb, dessen Website Präzision zeigt. Sie hat einen Signaturmoment (Schlüsselprofil
als Linie), einen Berater, der jede Frage mit Quelle beantwortet, und ist bei 320 px so stark wie bei 1920 px.
Risiken: Preise, Recht und Erreichbarkeit nur nach Vorgabe des Inhabers, die Gegenmaßnahme ist `MENSCHEN.md`.
Das öffentliche Repo bekommt nichts Internes, Internes liegt in `_werkstatt/ausbau/daten`. Die lokalen Seiten
bearbeitet eine andere Sitzung, darum dort nichts ändern.

## Als Nächstes
1. Z1/Z2: `verify`, Commit, `main` (94 neue Bilder) zusammenführen, Livegang 37 und die Produktion prüfen.
2. Z3: F5g, die 94 Bilder aus dem Eingang zuordnen, prüfen und an ihre Bildstellen binden.
3. Z4: `DESIGN.md` mit Referenzen und einer Richtung schreiben, dann die Treffer der Meide-Liste beheben
   (gleiche Einblendung auf allen Abschnitten, Pillenformen, Akzentkontraste).
4. Z5: Signaturmomente (Schlüsselprofil als Linie, inszenierte Ladebewegung) bei reduzierter Bewegung ruhig.
5. Z6: Vertiefungen für die 32 dünnen Seiten (M2), nur mit belegten Inhalten.

## Für dich
- **MA-79 bis MA-87** in `_werkstatt/ausbau/MENSCHEN.md`. Es geht um Herstellerartikel, die
  Datenschutzerklärung für Berater und Fristen, die Messregel, die Türöffnung, die PZ88-Zusatzschlüssel,
  den Schlüsseltresor, offene PRs und das Menü „Mehr“.
  Standardannahme: Der heutige Text bleibt, bis du entscheidest. · blockiert: nichts.
- **PRs (MA-85):** Vorschlag:
  - schließen: #974, #959, #970, #976, #977 (mit Ausnahme für die Hauptversionen);
  - behalten: #975;
  - zusammenführen: #884, #885;
  - liegen lassen: #958.
  Standardannahme: nichts schließen, bis du es sagst.
- **Katalog der 100 Gestaltungselemente:** fehlt noch im Repo. Standardannahme: Bis er da ist, gilt `DESIGN.md`.

## Logbuch
- 2026-12-12 · Entscheidung: Der Mission-Branch bleibt `claude/charming-heisenberg-q4ocfc` und wird nicht
  `claude/mission-…`. Grund: Die Sitzung schreibt ihn vor, der ganze Ausbaulauf läuft darauf, und Livegänge sind
  Fast-Forwards von ihm.
- 2026-12-12 · Entscheidung: `.claude/settings.json` (Opus führt, Haiku zuarbeitend) ist nach MISSION CONTROL
  angelegt, obwohl LEITSTAND G10 sonst unveränderte Claude-Code-Einstellungen verlangt. Grund: Der Nutzer stellt
  MISSION CONTROL über die Repo-Regeln.
- 2026-12-12 · Entscheidung: Es gibt keine Jury und keine Prüfer-Agenten mehr. Die Pflichtprüfung ist der Skill
  `verify` (`.claude/skills/verify/`). Grund: MISSION CONTROL X/XY.
- 2026-12-12 · A-141 KI-Berater:
  - Wissen aller Seiten: Einleitungen, häufige Fragen, ABUS Magtec;
  - 31 Themen mit Quellenzeile;
  - Füllwörter „dauert/funktioniert/läuft“;
  - höchstens zwei Abschnitte je Quelle;
  - Fokus bleibt im Eingabefeld;
  - Fragenbatterie 98 von 150 unter den ersten drei.
  Pfade: `src/lib/berater`, `content/berater/themen`.
- 2026-12-12 · Auf `main` liegen 94 neue Bilder im Eingang (806dd5d8, F5g), vom Nutzer hochgeladen.
- 2026-12-12 · Livegang 36 (0a064aeb): axe-Befunde und Leerzustand der Suche (A-135). Ältere Einträge stehen in
  `_werkstatt/ausbau/ENTSCHEIDUNGEN.md` (A-001 bis A-141).
