# Livegang-Prüfung (Werkzeuge aus LG18 bis LG20)

Prüft die Produktion nach einem Fast-Forward von main, nur lesend und mit höchstens einem Abruf je Sekunde. Ein Livegang findet nur auf ausdrückliche Anweisung des Nutzers statt (G2, G3).

1. Vor dem Push eine Grundlinie der Produktion ziehen. Den Ordner legst du außerhalb des Repos an, etwa im Scratchpad, denn das HTML aller Seiten ist rund 60 MB groß:
   `node _werkstatt/ausbau/werkzeuge/livegang/http.mjs https://www.schluesselmacher24.de <grundlinie>`
   Dazu robots.txt sichern: `curl -s -o <grundlinie>/robots.txt https://www.schluesselmacher24.de/robots.txt`
2. Prüfung vor dem Push:
   - main muss Vorfahr des neuen Stands sein (nur Fast-Forward, nie force).
   - Der Unterschied darf keine gesperrten Pfade, Geheimnisse, Modellkennungen oder persönlichen Angaben enthalten.
   - Bei Code-Änderungen müssen vorher alle Prüfungen über `sicher.sh` grün sein: tsc, ESLint, Unit, DB und Build.
3. Push mit `git push origin <commit>:refs/heads/main`. Die Kennung des neuen Deployments liest du bei Vercel ab (Projekt `schluesselmacher24`, Ziel production), nur lesend.
4. `bash _werkstatt/ausbau/werkzeuge/livegang/lauf.sh <dpl-Kennung> <grundlinie> <neu>` wartet auf die Auslieferung und führt dann aus:
   - `http.mjs`;
   - `vergleich.mjs` und `vergleich-tief.mjs` gegen die Grundlinie;
   - den Abgleich von robots.txt;
   - die Prüfung der fünf Nebendomains (308 auf www).
5. Erwartung bei einem Livegang nur mit Werkstatt-Dateien:
   - Messwerte gleich: noindex in Kopf und Meta, Satz zu KI-Symbolbildern, Register-IDs, Beträge, Beispiele 404.
   - HTML nach dem Ersetzen der Deployment-Kennung bytegleich. Wo nicht, unterscheiden sich nur Reihenfolge und Stückelung der RSC-Nutzlast; Markup, sichtbarer Text, Skriptdateien und RSC-Zeilen sind dann gleich.
6. Bei Vercel die Laufzeitfehler seit dem Push ansehen, nur lesend. Das Ergebnis trägst du in ENTSCHEIDUNGEN (A-Eintrag des Livegangs) und STATUS ein.

`werkzeuge/workflows/lg19-gegenpruefung.js` ist das Muster für die unabhängige Gegenprüfung durch zwei Prüfer.

`einwilligung.cjs` prüft den Cookie-Hinweis von Google Analytics im Browser bei 390 und 1440 px: lokal mit erfundener
Mess-ID oder, sobald der Inhaber seine Mess-ID gesetzt hat, gegen die Produktion (`BASIS`, `MESS_ID`). Abrufe zu Google
fängt es ab und bricht sie ab. Aufruf und Erwartung stehen im Kopf der Datei.
