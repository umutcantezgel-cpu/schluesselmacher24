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

Kundenwege live: `SM24_BASIS_URL=https://www.schluesselmacher24.de node _werkstatt/ausbau/werkzeuge/funktionsliste.mjs`, in Gruppen mit
`--nur` parallel. F-08 (Terminstatus) fällt dabei immer durch: Das Werkzeug kennt nur die Kennungen des lokalen Baus und fängt die
lesende Abfrage deshalb ab. Den Weg dann ohne Attrappen im Browser prüfen (erfundene Nummer, Erwartung „Nichts gefunden“).

`werkzeuge/workflows/lg19-gegenpruefung.js` ist das Muster für die unabhängige Gegenprüfung durch zwei Prüfer.

`einwilligung.cjs` prüft den Cookie-Hinweis von Google Analytics im Browser bei 390 und 1440 px: lokal mit erfundener
Mess-ID oder, sobald der Inhaber seine Mess-ID gesetzt hat, gegen die Produktion (`BASIS`, `MESS_ID`). Abrufe zu Google
fängt es ab und bricht sie ab. Aufruf und Erwartung stehen im Kopf der Datei.

`browser/rundgang.cjs` ist das Rundgang-Tor über alle Seitenarten (Paket konsole, A-194 Ü3): je Routenvorlage aus `src/app/(site)` eine Vertreterseite (dynamische aus der Sitemap, sonst Platzhalter mit 404-Erwartung), bei 390 px (CPU 4× gedrosselt, per CDP; der 404-CLS hängt an der Drosselung, nicht an der Pause) und 1440 px, Einwilligungshinweis abgelehnt, bis zum Ende gescrollt; geprüft werden Konsole, Hydration, Seitenfehler, eigene Anfragen, Statuscode und CLS (Schwelle 0,1, Einzelverschiebungen über 0,01 mit Element). Ein Platzhalter muss exakt 404 liefern (200 ist ein Befund). Ausnahmen stehen mit Beleg in `ABSICHTLICH_200` im Werkzeug, derzeit `/auftrag-bestaetigen/[id]` und `/konto/vorgang/[nummer]`: Beide verraten mit 200 nicht, ob es einen Vorgang gibt. Eine Ausnahme gilt nur, wenn die Antwort noindex trägt, erscheint dann als Hinweis und wird als „toter Eintrag“ gemeldet, sobald die Vorlage fehlt oder ihr Platzhalter keine 200 mehr liefert; abgebrochene eigene Anfragen zählen als Hinweis, nicht als Befund. Lokal: `node _werkstatt/ausbau/werkzeuge/livegang/browser/rundgang.cjs` (Playwright per `SM24_PLAYWRIGHT`), gegen die Produktion nur nach ausdrücklicher Freigabe mit `BASIS=https://www.schluesselmacher24.de`, dann höchstens ein Seitenaufruf je Sekunde und ohne Abrufe zu Messdiensten. Exit 0 grün, 1 Befund, 2 Bedienfehler. Laufzeit gemessen 559 s für 224 Seiten gegen localhost:3000 (drei parallel, 390 px gedrosselt; ungedrosselt vorher 519 s); Vorlagen ohne Sitemap-Adresse stehen in einer Zeile „nicht abgedeckt“. Die Ignorierliste ist leer, weil der Lauf ohne Ausnahmen keinen Eintrag brauchte; ein neuer Eintrag braucht einen Beleg aus einem Lauf. Gegen die Produktion gibt es noch keinen Lauf; dort könnten Messskripte der Plattform als eigene Anfragen erscheinen, dann braucht es Beleg und Eintrag. `browser/sichtpruefung-selbsttest.cjs` prüft die Sichtprüfung an 44 Attrappen (`NODE_PATH=/opt/node22/lib/node_modules node …`), Exit 1 bei Abweichung. Die Sichtprüfung misst den Überhang aus dem Text selbst (Range je Textknoten, senkrecht die Zeilenbox), nicht aus scrollWidth. Eintrittsbewegungen setzt sie vorher ans Ende (N12), sonst fiele Text, der auf seine Einblendung wartet, aus der Prüfung. Rollbereiche und Kürzungen (`text-overflow: ellipsis` nur waagerecht, `line-clamp` nur senkrecht) stellen den Text nicht frei, sondern bestimmen je Achse, was von ihm zu sehen ist; schneidet die Karte diesen Teil an oder wirkt die Kürzung nicht, wird gemeldet (M7–M11, N1, N3, N5, N7, N9, N10). Fehlalarme stehen als Attrappen, die nicht melden dürfen: Rollbereich, Schmuck ohne Text, Tabelle im Rollbereich, Wortmaske (X1, X4–X6, X8), Schmuck unter `aria-hidden`, sr-only und zugeklappte Bereiche (G3b, G3c, G5, N6), wirksame Kürzung und Rollleiste mit Innenabstand (N2, N4, N8, N11). Sichtbaren Text unter `aria-hidden="true"` prüft sie damit nicht.
