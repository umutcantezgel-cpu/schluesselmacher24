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
- Welle 4 (Hannover, Duisburg, Bochum, Wuppertal, Bielefeld): fertig, Gegenprüfung umgesetzt (L-007).
- Welle 5 (Mannheim, Münster, Karlsruhe, Augsburg): fertig, Gegenprüfung umgesetzt (L-008, L-041).
- Welle 6 (Braunschweig, Kiel): fertig, Gegenprüfung umgesetzt (L-043).
- Welle 7 (Freiburg im Breisgau, Krefeld): fertig; Freiburg gegengeprüft, Krefeld ohne Feuerwehrabschnitt (L-042) in Gegenprüfung. Halle, Erfurt und Lübeck zurückgestellt (L-040).
- Welle 8 (Oberhausen, Rostock, Potsdam): fertig; Rostock und Oberhausen gegengeprüft, Potsdam (L-044) in Gegenprüfung. Kassel und Hagen zurückgestellt (L-042).
- Welle 9 (Saarbrücken, Mülheim an der Ruhr, Hamm, Oldenburg): alle vier geschrieben, Gegenprüfung für Saarbrücken, Mülheim und Hamm eingearbeitet. Ludwigshafen am Rhein zurückgestellt (L-045).
- Welle 10 (Leverkusen, Osnabrück): beide geschrieben, Gegenprüfung mit Oldenburg eingearbeitet. Herne (L-046), Solingen (L-047) und Darmstadt (L-048) zurückgestellt.
- Welle 11 (Regensburg, Paderborn, Heidelberg, Neuss): alle vier geschrieben, Gegenprüfung für Regensburg, Paderborn und Heidelberg eingearbeitet, Neuss in der Gegenprüfung mit Welle 12. Ingolstadt zurückgestellt (L-049).
- Welle 12 (Pforzheim, Heilbronn): beide geschrieben, Gegenprüfung mit Neuss eingearbeitet. Fürth (L-050), Offenbach am Main (L-051) und Würzburg (L-052) zurückgestellt.
- Welle 13 (Göttingen, Wolfsburg): beide geschrieben, Gegenprüfung eingearbeitet. Ulm (L-053), Bremerhaven (L-054) und Reutlingen (L-055) zurückgestellt.
- Welle 14 (Bottrop, Erlangen, Recklinghausen, Remscheid, Koblenz): alle fünf geschrieben, Gegenprüfung eingearbeitet.
- Welle 15 (Bergisch Gladbach, Jena, Trier, Salzgitter, Siegen): alle fünf geschrieben, Gegenprüfung eingearbeitet.
- Welle 16 (Ingolstadt, Moers, Kaiserslautern): alle drei geschrieben, Gegenprüfung eingearbeitet. Gelsenkirchen (L-058) und Halle (Saale) (L-059) zurückgestellt.
- Stand nach Welle 16: 58 Hubs. Die übrigen 21 Großstädte warten auf lesbare Quellen (ML-017); neue Prüfung der
  robots.txt in etwa einem Monat.

## Reihenfolge der übrigen Städte (nach Einwohnern im Gemeindeverzeichnis, Wellen zu fünf)

- Welle 5: Mannheim, Karlsruhe, Münster, Augsburg (Mönchengladbach und Gelsenkirchen zurückgestellt, L-036, L-037)
- Welle 6: Braunschweig, Kiel (Aachen, Chemnitz und Magdeburg zurückgestellt, L-038, L-039)
- Welle 7: Freiburg im Breisgau, Krefeld (Halle, Erfurt und Lübeck zurückgestellt, L-040)
- Welle 8: Oberhausen, Rostock, Potsdam (Kassel und Hagen zurückgestellt, L-042)
- Welle 9: Saarbrücken, Hamm, Ludwigshafen am Rhein, Oldenburg (Oldb), Mülheim an der Ruhr
- Welle 10: Leverkusen, Darmstadt, Osnabrück, Solingen, Herne
- Welle 11: Heidelberg, Paderborn, Neuss, Regensburg, Ingolstadt
- Welle 12: Pforzheim, Würzburg, Offenbach am Main, Heilbronn, Fürth
- Welle 13: Göttingen, Ulm, Wolfsburg, Reutlingen, Bremerhaven
- Welle 14: Bottrop, Erlangen, Recklinghausen, Remscheid, Koblenz
- Welle 15: Bergisch Gladbach, Jena, Trier, Salzgitter, Siegen
- Welle 16: Ingolstadt, Moers, Kaiserslautern (Gelsenkirchen und Halle (Saale) zurückgestellt, L-058, L-059)
- Offen, sobald die Quellen lesbar sind: Bremen, Mönchengladbach, Gelsenkirchen, Aachen, Chemnitz, Magdeburg,
  Halle (Saale), Erfurt, Lübeck, Kassel, Hagen, Ludwigshafen am Rhein, Herne, Solingen, Darmstadt, Fürth,
  Offenbach am Main, Würzburg, Ulm, Bremerhaven und Reutlingen (L-032, L-036 bis L-040, L-042, L-045 bis L-048,
  L-050 bis L-055, L-058, L-059)

## Nicht in diesem Auftrag

Startseite, Kopf, Menü, Fußzeile, Kasse, Formulare, Rechtstexte, Preise, Design-Tokens, Werkzeuge in
`_werkstatt/ausbau/`, Steuerdateien des Orchestrators. Fehlt dort etwas, steht es in `FRAGEN.md` als „Bitte im
Orchestrator“.
- Livegang 13.12.2026: `main` per Fast-Forward auf `6dcbbcb2`, alle 58 Hubs in der Produktion erreichbar und weiter
  `noindex` (Bericht, Abschnitt „Livegang am 13.12.2026“).
