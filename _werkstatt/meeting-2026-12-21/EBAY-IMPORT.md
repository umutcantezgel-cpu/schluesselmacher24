# eBay-Anzeigen als Vorlagen übernehmen · REQ-13

Stand 21.12.2026. Gehört zu `OFFEN-FUER-INHABER.md`, Punkt 1 (Liefergegenstand MA-34). Die 55 Anzeigen liegen noch nicht vor.

## 1. Was der Weg kann

- `scripts/sortiment-import.mjs` liest **eine eigene Tabelle** (CSV, UTF-8, Trennzeichen Semikolon oder Komma) und schreibt `content/code-lines.json`.
- Das Skript liest **keine eBay-Exporte**. Jede Anzeige wird in eine Tabellenzeile übertragen.
- Jede Zeile wird geprüft. Bei der kleinsten Unklarheit bricht das Skript ab, nennt Zeile und Grund und schreibt nichts.
- Ohne `--oeffentlich` stehen die übernommenen Angebote auf `"active": false`, also unsichtbar. Dieser Schalter nur nach Freigabe des Inhabers.
- Der Trockenlauf `--trocken` prüft nur und braucht keine Datenbank.

## 2. Spalten

Die Kopfzeile muss die zwölf Pflichtspalten enthalten. Die zwei freiwilligen dürfen ganz fehlen.

| Spalte | Pflicht | Inhalt |
|---|---|---|
| `hersteller` | ja | Name wie unter Shop › Hersteller (heute BKS, ABUS, BURG-WÄCHTER). Unbekannt: das Skript schlägt einen Eintrag vor und bricht ab. |
| `system` | ja | Schließsystem, wie der Hersteller es nennt |
| `codebereich` | ja | z. B. `1 bis 999` |
| `beispielcode` | ja | Ein Code, der zum Prüfmuster passt |
| `codeformat` | ja | Prüfmuster, beginnt mit `^`, endet mit `$`, z. B. `^[0-9]{3,4}$` |
| `preis` | ja | Je Stück: `12,50`, `12.50` oder `12` |
| `staffel` | nein | `ab Stück:Preis\|…`, z. B. `3:8,90\|5:7,90`; aufsteigend, günstiger als der Einzelpreis |
| `max_stueck` | ja | Ganze Zahl von 1 bis 99 |
| `hinweise` | nein | Wo der Code steht, in eigenen Worten |
| `bild_datei` | nein | Dateiname des eigenen Fotos; hochgeladen wird es im Backend |
| `kategorie` | nein | Leer heißt „Schlüssel nach Code“, sonst eine Unterkategorie |
| `quelle` | ja | Eigene Angebotsnummer. Ein Eintrag, der mit „Beispiel“ beginnt, wird nie übernommen. |
| `schluesseltyp` | nein | Feld „Schlüsseltyp“ |
| `einsatz` | nein | Feld „Einsatzbereich“; leer bleibt Hersteller und System |

Beispielzeile (erfunden, nur zur Ansicht; `quelle` beginnt mit „Beispiel“, darum wird sie übersprungen):

```
"hersteller";"system";"codebereich";"beispielcode";"codeformat";"preis";"staffel";"max_stueck";"hinweise";"bild_datei";"kategorie";"quelle";"schluesseltyp";"einsatz"
"ABUS";"Beispielsystem 1";"1 bis 999";"0812";"^[0-9]{3,4}$";"9,90";"3:8,90|5:7,90";"20";"Der Code steht auf dem Schlosskörper.";"eigenes-foto-01.jpg";"";"Beispiel: erfunden, bitte durch eigene Angaben ersetzen";"Flachschlüssel";"Briefkasten"
```

## 3. Was nicht übernommen wird

- **Texte und Fotos fremder Anzeigen** werden nicht übernommen, weder Wortlaut noch Bilder. Die Spalten `hinweise` und `bild_datei` nur mit eigenen Angaben und eigenen Fotos des Inhabers füllen.
- Preise, Staffeln und Höchstmengen nur, wie der Inhaber sie freigibt (G9).
- Eine Zeile, deren Beispielcode nicht zum Prüfmuster passt, wird abgelehnt.

## 4. Was der Inhaber liefert

1. Die Angebote als Tabelle, eine Zeile je Codelinie, mit den Pflichtspalten aus Abschnitt 2. Das Skript kann eBay-Exporte nicht lesen, also muss jemand die Anzeigen von Hand übertragen.
2. Je Zeile die bestätigten Preise und Höchstmengen.
3. Je Zeile ein eigenes Foto oder die Angabe „später“.
4. Hersteller, die noch nicht unter Shop › Hersteller stehen, zuerst dort anlegen.

## 5. Schritte

1. Tabelle als CSV unter `_werkstatt/ausbau/eingang/sortiment.csv` speichern, oder den Pfad beim Aufruf angeben.
2. `node scripts/sortiment-import.mjs --trocken`: prüft nur. Ergebnis ist die Zahl der geprüften Angebote oder eine Fehlerliste.
3. `node scripts/sortiment-import.mjs`: schreibt die Angebote als Entwurf in `content/code-lines.json`. Vorhandene Einträge bleiben, gleiche Kennungen werden ersetzt.
4. `npm run seed` soll die Zeilen in die Datenbank übernehmen (`src/payload/seed.ts` liest `code-lines.json`, Beispiele fallen weg). Ob sie dort als Entwurf landen, ist noch nicht gegen eine Datenbank geprüft.
5. Im Backend unter Shop › Artikel: Produktbild hochladen, Texte prüfen, Vorschau ansehen, dann Veröffentlichen (`docs/betrieb/shop-pflegen.md`, Abschnitt 8).
6. Erst nach der Freigabe des Inhabers `--oeffentlich` verwenden.

## 6. Trockenlauf (geprüft 21.12.2026, nur an Kopien)

- Eine Testzeile mit erfundenen Angaben: Prüfung bestanden, Exit 0. In einer Kopie der Datei stieg die Zahl der Einträge von 52 auf 53. Der neue Eintrag steht auf `active: false` und in der Kategorie `schluessel-nach-code`.
- Zwei fehlerhafte Angaben (unbekannter Hersteller, Preis „9,9x“): Abbruch mit Exit 1. Nichts geschrieben. Das Skript nannte Zeile, Grund und einen Vorschlag für einen Herstellereintrag.
- Die Vorlage `_werkstatt/ausbau/erhebung/boegen/SORTIMENT-vorlage.csv` mit zwei Beispielzeilen: 0 übernommen, 2 übersprungen, Exit 0.
