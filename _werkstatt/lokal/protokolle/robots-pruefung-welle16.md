# Neue Prüfung der robots.txt für Welle 16

Abruf: 13.12.2026 · Hauptsitzung · Nur /robots.txt je Host, zwei Sekunden Pause zwischen den Abrufen, dazu je eine
Startseite für Fürth und Gelsenkirchen. Bewertung nach L-033: 404 oder 410 heißt keine Regel; 401, 403, Serverfehler,
Verbindungsabbruch oder Sperrseite heißt gesperrt. Maßgeblich sind die Gruppen `*`, ClaudeBot und verwandte Namen.

| Stadt | Host | Ergebnis | Bewertung |
| --- | --- | --- | --- |
| Bremen (L-032) | www.bremen.de | 200, Gruppe `*` sperrt nur Teilpfade | lesbar |
| Bremen | www.feuerwehr.bremen.de, www.denkmalpflege.bremen.de, www.amtsblatt.bremen.de, www.transparenz.bremen.de | 403 | weiter gesperrt |
| Mönchengladbach (L-036) | www.moenchengladbach.de | 200, `Disallow: /fileadmin/` für alle | Dokumente weiter gesperrt |
| Gelsenkirchen (L-037) | www.gelsenkirchen.de | 200, Gruppe `*` sperrt nur Technik- und Arbeitsordner, keine Gruppe für ClaudeBot; Startseite 200 | jetzt lesbar |
| Aachen (L-038) | www.aachen.de, ratsinfo.aachen.de | Verbindungsabbruch | weiter gesperrt |
| Chemnitz (L-039) | www.chemnitz.de | 403 | weiter gesperrt |
| Magdeburg (L-039) | www.magdeburg.de | 200, `Disallow: /media/custom/` für alle | Dokumente weiter gesperrt |
| Halle (Saale) (L-040) | halle.de (www.halle.de leitet dorthin) | 200, Gruppe `*` sperrt nur `/typo3/` | jetzt lesbar |
| Halle (Saale) | feuerwehr.halle.de | 500 | weiter gesperrt |
| Erfurt (L-040) | www.erfurt.de | Verbindungsabbruch | weiter gesperrt |
| Lübeck (L-040) | www.luebeck.de | 200, ClaudeBot `Disallow: /` | weiter gesperrt |
| Kassel (L-042) | www.kassel.de | 200, ClaudeBot `Disallow: /` | weiter gesperrt |
| Hagen (L-042) | www.hagen.de | Verbindungsabbruch | weiter gesperrt |
| Ludwigshafen am Rhein (L-045) | www.ludwigshafen.de | Weiterleitung auf Sperrseite des Schutzdienstes | weiter gesperrt |
| Herne (L-046) | www.herne.de | 200, ClaudeBot `Disallow: /` | weiter gesperrt |
| Solingen (L-047) | www.solingen.de | Verbindungsabbruch | weiter gesperrt |
| Darmstadt (L-048) | www.darmstadt.de | 200, ClaudeBot und weitere `Disallow: /` | weiter gesperrt |
| Ingolstadt (L-049) | www.ingolstadt.de | 200, Gruppe `*` sperrt nur Such- und Cachepfade | lesbar, Feuerwehrquelle fehlte schon 2026 |
| Fürth (L-050) | www.fuerth.de | robots 200 ohne Sperre, Startseite 403 mit Prüfseite | weiter gesperrt |
| Offenbach am Main (L-051) | www.offenbach.de | 200, ClaudeBot `Disallow: /` | weiter gesperrt |
| Würzburg (L-052) | www.wuerzburg.de | Verbindungsabbruch | weiter gesperrt |
| Ulm (L-053) | www.ulm.de, feuerwehr.ulm.de | 403 | weiter gesperrt |
| Bremerhaven (L-054) | www.bremerhaven.de | 200, Gruppe `*` mit `Disallow: /` | weiter gesperrt |
| Reutlingen (L-055) | www.reutlingen.de | 200, ClaudeBot `Disallow: /` | weiter gesperrt |
| Moers | www.moers.de | 200, Gruppe `*` sperrt nur Teilpfade | lesbar |
| Kaiserslautern | www.kaiserslautern.de | 200, Gruppe `*` sperrt nur Technikpfade | lesbar |

Folge für Welle 16: Moers, Kaiserslautern, Gelsenkirchen und Halle (Saale) werden recherchiert. Für Halle bleibt
feuerwehr.halle.de gesperrt; gesucht wird, ob Unterlagen der Feuerwehr auf halle.de liegen. Ingolstadt bekommt eine
neue Suche nach einer eigenen Quelle der Feuerwehr. Die übrigen Städte bleiben zurückgestellt; nichts wurde umgangen.

## Nachtrag 13.12.2026, nach der Recherche

Der Rechercheagent für Gelsenkirchen erhielt um 07:30 UTC auf /robots.txt von www.gelsenkirchen.de und
gelsenkirchen.de je 403 (nginx). Die Antwort des Servers hängt offenbar von der Kennung des Abrufs ab. Eine Antwort, die
nur für eine bestimmte Kennung offen ist, wird nicht genutzt, um eine Sperre zu umgehen. Gelsenkirchen bleibt deshalb
nach L-037 zurückgestellt (L-058); kein Dokument von www.gelsenkirchen.de wurde geladen.
