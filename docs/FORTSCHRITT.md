# Fortschritt – SCHLÜSSELMACHER24
Stand: Livegang 39 ist live (Anfrageseiten A-144, Leistungsseiten A-145); M2 läuft, A-146 (Anleitungen) und A-147
(Ratgeber) liegen auf dem Branch. · Branch: `claude/charming-heisenberg-q4ocfc` · Ziele: `docs/ziele.json`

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
1. Z6 (M2): Livegang 40 (A-146 bis A-148), dann Festartikel (T02) mit Herstellerangaben samt Quelle und M2-T07
   (Slop-Prüfung). T03, T05 und T06 sind erledigt. T04 wartet auf Praxisangaben des Inhabers (MA-89).
2. Z5: Signaturmomente (Schlüsselprofil als Linie, inszenierte Ladebewegung, Momente GE097–GE100) bei
   reduzierter Bewegung ruhig.
4. Z7: Funktionsliste-Werkzeug (A-138).

## Für dich
- **MA-79 bis MA-89** in `_werkstatt/ausbau/MENSCHEN.md`. Es geht um Herstellerartikel, die
  Datenschutzerklärung für Berater und Fristen, die Messregel, die Türöffnung, die PZ88-Zusatzschlüssel,
  den Schlüsseltresor, offene PRs, das Menü „Mehr“, Text für acht dünne Leistungsseiten und Praxisangaben für fünf Anleitungen.
  Standardannahme: Der heutige Text bleibt, bis du entscheidest. · blockiert: nichts.
- **PRs (MA-85):** Vorschlag:
  - schließen: #974, #959, #970, #976, #977 (mit Ausnahme für die Hauptversionen);
  - behalten: #975;
  - zusammenführen: #884, #885;
  - liegen lassen: #958.
  Standardannahme: nichts schließen, bis du es sagst.
- **Runde 7:** 23 Elemente kamen nicht an (GE001, 007–010, 031, 044, 050, 062, 063, 069, 070, 073–077, 080,
  083, 086, 088, 091, 096). Standardannahme: Es geht ohne sie weiter.

## Logbuch
- 2026-12-13 · A-148 (M2-T02, Teil 1): Festartikel zeigen die Fachbegriffe, die ihr Text selbst nennt. Normen
  bewusst nicht (R4). Herstellerangaben folgen.
- 2026-12-13 · A-147 (M2-T03): alle acht Ratgeber mit belegter Vertiefung (41 Abschnitte, jede Zahl mit Quelle
  im Repo, 454 bis 714 Wörter). Entscheidung: kein Auffüllen bis 800 Wörter (R3).
- 2026-12-13 · Livegang 39 (b446afa8: A-144, A-145) live und geprüft. A-146 (M2-T04): Anleitungen zeigen
  Fachbegriffe aus ihrem Text. Drei liegen über 300 Wörtern. Für die übrigen fünf fehlen Praxisangaben des
  Inhabers (MA-89). Die Einleitung des Abschnitts folgt jetzt dem Inhalt.
- 2026-12-13 · A-145 (M2-T05): Leistungsseiten zeigen „Normen und Fachbegriffe“ aus dem Informationsportal, nur
  bei eindeutigem Bezug. Neun Seiten liegen jetzt über 300 Wörtern. Acht bleiben darunter, weil der Text des Inhabers fehlt (MA-88).
- 2026-12-13 · Livegang 38 (d6fcaf09: A-142, A-143) live und geprüft. A-144 (M2-T06): Anfrageseiten erklären
  Ablauf, Unterlagen, Nachweis und Antwortweg aus den Rubrikdaten (`AnfrageKontext`).
- 2026-12-13 · A-143 Meide-Liste: Überschriften-Maske nur im ersten Abschnittskopf, Knopfradius statt Pillen,
  toter Glas-Chip entfernt. Entscheidung: kein Entwurfs-PR nach MC §4. `main` zieht nach jeder grünen Prüfung per
  Fast-Forward nach (Freigabe des Nutzers), ein PR wäre beim nächsten Livegang sofort zusammengeführt. Den Stand
  zeigen dieses Logbuch und `_werkstatt/ausbau/ENTSCHEIDUNGEN.md`.
- 2026-12-13 · A-142: 94 Gestaltungselemente der Runde 7 zugeordnet (77 Kennungen, 23 fehlen); neun
  Signaturmotive im dunklen Abschlussband je Bereich (`src/lib/visual/band-signatur.ts`).
- 2026-12-13 · Livegang 37 (25055082) live und geprüft: http, Vergleich, robots, Domains, Berater-Probe der
  Produktion ohne Mangel. Meilenstein M1 bestanden.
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
