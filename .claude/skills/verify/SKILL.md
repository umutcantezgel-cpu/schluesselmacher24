---
name: verify
description: Pflichtprüfung vor jedem Commit mit Codeänderung – Build, Server im Hintergrund, Browserblick bei 390 und 1440 px auf die geänderten Ansichten, schnelle Tests, Server stoppen, Ergebnis in einer Zeile.
---

# verify

Vor jedem Commit, der Code ändert. Alle Befehle aus dem Repo-Wurzelordner, nicht interaktiv.

1. **Typen und Tests der Änderung** (schnell, zuerst):
   ```bash
   _werkstatt/ausbau/werkzeuge/sicher.sh --json -- npx tsc --noEmit
   _werkstatt/ausbau/werkzeuge/sicher.sh --json -- npx vitest run <geänderte Ordner>
   ```
2. **Build** (Produktionsstand, JSON-Rückfall):
   ```bash
   SM24_INDEXIERUNG=an _werkstatt/ausbau/werkzeuge/sicher.sh --json -- npm run build > /tmp/verify-build.log 2>&1; tail -5 /tmp/verify-build.log
   ```
3. **Server im Hintergrund**, höchstens 60 s warten:
   ```bash
   _werkstatt/ausbau/werkzeuge/server.sh neu   # Log: /tmp/sm24-next.log
   ```
4. **Ansehen** – die geänderten Ansichten bei 390 und 1440 px; Status, Konsole, seitliches Scrollen,
   ganzseitige Fotos:
   ```bash
   ORDNER=/tmp/verify node .claude/skills/verify/ansehen.cjs /route-a /route-b
   ```
   Danach die Fotos mit dem Read-Werkzeug **ansehen**. Was bei 390 oder 1440 px nicht perfekt aussieht, sofort
   beheben (Abstände, Umbrüche, Kontrast, Fokus, Zustände); was bricht, beheben oder zurücknehmen.
5. **Server stoppen**, wenn danach kein Livegang-Abgleich folgt:
   ```bash
   _werkstatt/ausbau/werkzeuge/server.sh stop
   ```
6. **Ergebnis in einer Zeile**, z. B.
   `verify: tsc 0 · Tests 73/73 · Build 238 Seiten · Browser 8 Ansichten 0 Mängel`.

Höchstens drei Anläufe je Fehler, jeder mit neuer Ursachenvermutung; dann unter „Für dich“ in
`docs/FORTSCHRITT.md` notieren und weiter. Vor einem Livegang zusätzlich ESLint und die volle Testreihe
(`npx eslint .`, `npx vitest run`, beide über `sicher.sh --json`).
