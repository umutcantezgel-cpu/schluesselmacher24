# Plan · Auftrag „Lokal“ (Großstadt-Hubs)

Parallelsitzung neben dem Orchestrator. Branch `claude/adoring-feynman-aht8da`, Commits `[L-0xx] …`, kein Deploy.

## Ziel

Für deutsche Großstädte (ab 100.000 Einwohnern laut Gemeindeverzeichnis, derzeit 79) je ein Hub unter
`/standorte/<stadt>`: einzigartig, nützlich, ehrlich. Tempo nach Qualität (R3), nicht nach Seitenzahl.

## Bausteine

| Teil | Ort | Zweck |
|---|---|---|
| Datenmodell | `src/lib/lokal/typen.ts` | Hub mit Aussagen, Belegen, Zuständigkeiten, Regeln, Beständen |
| Hubs | `src/lib/lokal/staedte/<slug>.ts` | belegter Inhalt je Stadt, eigene Gewichtung |
| Prüfung | `src/lib/lokal/pruefung.ts` | Belege, Sperrwörter, Textgleichheit, Informationsgewinn |
| Leistungsgebiet | `src/lib/lokal/leistungsgebiet.ts` | Wege und Nachweise aus Rubriken, Vor-Ort nur aus Auftragswegen |
| Umland, Karte | `src/lib/lokal/umland.ts`, `karte.ts` | Luftlinie und Umland aus dem Ortsstamm |
| Seite | `src/components/lokal/*`, Route `standorte/[city]` | Hub statt Ortsseite, wenn ein Hub zur Adresse passt |
| Ortsseite | `content/cities.json` | Adresse, Suchmaschinentexte, Gemeindeschlüssel |

## Ablauf je Stadt

1. Recherche mit Primärquellen (Feuerwehr und TAB, Landesbauordnung und Sonderbau, Denkmalrecht, Gebäudebestände),
   Protokoll in `protokolle/`. Unbelegtes fällt weg.
2. Informationsgewinn-Probe gegen die ersten Treffer, Protokoll in `protokolle/informationsgewinn-<slug>.md`.
3. Hub-Modul schreiben, eigene Gewichtung, eigene Worte (R11), Ortsseite in `cities.json` ergänzen.
4. Prüfungen (Abschnitt 5 des Auftrags), Bildaufträge, Bericht.

## Stand

- Welle 0 (Pilot Köln): fertig, vom Inhaber am 12.12.2026 freigegeben.
- Welle 1 (Düsseldorf, Bonn, Frankfurt am Main, Mainz, Wiesbaden): fertig, zwei Gegenprüfungen, siehe `BERICHT.md`.
- Welle 2 (Berlin, Hamburg, München, Stuttgart, Dortmund): fertig, Gegenprüfung umgesetzt (L-005).
- Welle 3 (Dresden, Nürnberg, Leipzig, Essen): fertig, Gegenprüfung umgesetzt (L-006). Bremen zurückgestellt (L-032).
- Welle 4 (Hannover, Duisburg, Bochum, Wuppertal, Bielefeld): Recherche fertig, Hubs geschrieben, Prüfung folgt.
- Danach weiter in Wellen zu fünf bis zu allen 79 Großstädten (L-018), Reihenfolge nach Einwohnern.

## Reihenfolge der übrigen Städte (nach Einwohnern im Gemeindeverzeichnis, Wellen zu fünf)

- Welle 5: Mannheim, Karlsruhe, Münster, Augsburg, Mönchengladbach (Recherche läuft)
- Welle 6: Gelsenkirchen, Aachen, Braunschweig, Kiel, Chemnitz
- Welle 7: Magdeburg, Freiburg im Breisgau, Krefeld, Halle (Saale), Erfurt
- Welle 8: Lübeck, Oberhausen, Rostock, Kassel, Hagen
- Welle 9: Potsdam, Saarbrücken, Hamm, Ludwigshafen am Rhein, Oldenburg (Oldb)
- Welle 10: Mülheim an der Ruhr, Leverkusen, Darmstadt, Osnabrück, Solingen
- Welle 11: Herne, Heidelberg, Paderborn, Neuss, Regensburg
- Welle 12: Ingolstadt, Pforzheim, Würzburg, Offenbach am Main, Heilbronn
- Welle 13: Fürth, Göttingen, Ulm, Wolfsburg, Reutlingen
- Welle 14: Bremerhaven, Bottrop, Erlangen, Recklinghausen, Remscheid
- Welle 15: Koblenz, Bergisch Gladbach, Jena, Trier, Salzgitter
- Welle 16: Siegen, Moers, Kaiserslautern, dazu Bremen, sobald die Quellen lesbar sind (L-032)

## Nicht in diesem Auftrag

Startseite, Kopf, Menü, Fußzeile, Kasse, Formulare, Rechtstexte, Preise, Design-Tokens, Werkzeuge in
`_werkstatt/ausbau/`, Steuerdateien des Orchestrators. Fehlt dort etwas, steht es in `FRAGEN.md` als „Bitte im
Orchestrator“.
