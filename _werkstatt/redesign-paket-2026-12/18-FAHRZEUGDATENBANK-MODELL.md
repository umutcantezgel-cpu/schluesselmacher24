# 18 · Fahrzeugdatenbank: Datenmodell, Quellen, Suche und Auswahl

## 1. Kopf und Kurzfassung

| | |
|---|---|
| Zweck | Bauplan für eine Fahrzeugdatenbank, mit der jeder Kunde sein genaues Fahrzeug findet und auswählt: Datenmodell, Quellen und Rechte, Suchregeln, Auswahl-Oberfläche, Pflege, Arbeitspakete mit Abnahme. |
| Leser | **CODE** (setzt um), **Inhaber** (entscheidet Abschnitt 10). CHROME liest nur 3.2 und 7 zur Orientierung; sein Auftrag steht in Dok. 19. |
| Abhängigkeiten | **Dok. 19** liefert die Generationsdaten als CSV in Losen zu 25 Reihen. **Dok. 20** ordnet die Arbeitspakete aus Abschnitt 9 in den Gesamtplan ein. Gestaltung nach Dok. 06 (Tokens), 07 (Komponenten), 11 (Mobil). Bild-IDs F01 bis F06 aus Dokument 12, Anhang A. |
| Stand | 05.12.2026, Repository `/home/user/schluesselmacher24`, Kopf `5eb69ce`. Belege als `Datei:Zeile`. Befunde der Bestandsanalyse und der Quellenprüfung (Analyse vom 04./05.12.2026, nicht im Paket) sind mit ihrem Ursprungsbeleg übernommen; im Text heißen sie kurz „Bestandsanalyse“ und „Quellenprüfung“, die Lücken L1 bis L12 stehen in Abschnitt 2.2. |
| Belegstufen | **A** gezählt oder gemessen, **B** Angabe einer genannten Quelle, **C** eigene Ableitung. „unsicher“ steht dabei, wo es gilt. |
| Regeln | G6 (nur additive Migrationen, JSON-Rückfall für jeden neuen Datentyp), G8 (Prüfungen nie lockern), G9 (Preise und Zahlverhalten nur durch den Inhaber), G12 (Next-16-Doku vor Next-Code), R4 (nichts erfinden), Rote Linie R10 (Recht nur als Entwurf zur Prüfung), Rote Linie R12 (keine Herstellerlogos), Rote Linie R13 (Berechtigungsnachweis in jedem Schlüsselweg). Projektbefehle nur über `_werkstatt/ausbau/werkzeuge/sicher.sh`. |

**Kurzfassung in fünf Sätzen.**
1. Der Katalog kennt heute 1.004 Pkw-Reihen von 72 Marken und 1.910 Krafträder aus der KBA-Statistik, aber keine einzige Generation, und Suche wie Klickweg verlieren viele echte Eingaben („Golf Variant“, „BMW 118i“, „W205“).
2. Ziel ist eine Kaskade Klasse, Marke, Reihe, Generation (mit Werkscode und Bauzeitraum), Baujahr, auf Wunsch Karosserie, in der jede Generation eine Quelle mit Adresse und Abrufdatum trägt.
3. CODE baut das ohne neue Sammlung: Das vorhandene Feld `generationen` der Sammlung `fahrzeugreihen` wird additiv erweitert, und `content/fahrzeugkatalog.json` behält als JSON-Rückfall dieselbe Struktur.
4. Die Suche schließt keine Reihe mehr wegen eines Zusatzworts aus, erkennt Modellnummern, Codes und Jahre und wird an 76 belegten Testanfragen gemessen; der Klickweg zeigt alle Marken und alle Reihen.
5. Schlüsseldaten stammen nie aus fremden Katalogen, sondern stehen als „Kandidat“, bis der Inhaber sie bestätigt; HSN und TSN bleiben eine freiwillige Kundenangabe, bis das KBA einer Nutzung seines Verzeichnisses zustimmt.

---

## 2. Ist-Stand und Lücken

### 2.1 Was vorhanden ist

| Baustein | Befund | Beleg |
|---|---|---|
| Gepflegte Ebene | 12 Marken, 49 Modelle mit Preisgruppe, `yearFrom`, Schlüsselarten; kein Modell hat `yearTo`. Herkunft der `yearFrom`-Werte unbelegt. | `content/vehicles.json`; Payload `src/payload/collections/Fahrzeugmarken.ts`; Bestandsanalyse |
| Katalog | 2.914 Zeilen: 1.004 Pkw (624 aus KBA FZ 12, 380 aus FZ 2.2) von 72 Marken, 1.910 Krafträder von 57 Marken. | `content/fahrzeugkatalog.json` (Zählung A) |
| Füllgrad | `generationen` 0 Zeilen, `baujahrBis` 0, `baujahrVon` 49, `alias` bei 1 Pkw (Ford Transit: „Tourneo“), `transponder` 0, `klonbar` und `gehaeuse` überall „unbekannt“. | Bestandsanalyse (Zählung A) |
| Payload-Sammlung | `fahrzeugreihen` mit `klasse`, `marke`, `reihe`, `kbaName`, `bestand`, `rang`, `segment`, `sichtbar`, `quelle` (Pflicht), `bestandsModell`, `baujahrVon/Bis/Quelle`, `transponder{typ,quelle}`, `klonbar`, `gehaeuse`, `leistungen`, `generationen[]{bezeichnung, baujahrVon, baujahrBis, quelle}`, `alias[]{begriff}`, `kennung`. | `src/payload/collections/Fahrzeugreihen.ts:28-123` |
| Typen | `FahrzeugGeneration`, `FahrzeugReihe`; `FahrzeugKlasse = 'pkw' \| 'kraftrad'`; `KeyKind` mit fünf Werten. | `src/lib/types.ts:1558-1600`, `:314-319` |
| Schlüsselart im Anfrage-Schema | Die fünf Werte stehen ein zweites Mal als `z.enum`. | `src/lib/server/record-schema.ts:76` |
| Generationen-Import | CSV-Spalten `marke, reihe, generation, baujahr_von, baujahr_bis, quelle`; Kopf über Namen, weitere Spalten erlaubt; Komma als Trenner, Anführungszeichen erlaubt; schreibt nur das JSON. | `scripts/fahrzeuge-generationen-import.mjs:6-17`, `:32`, `:46-63`; `scripts/fahrzeuge-import.mjs:211-240` |
| Seed | Plan `fahrzeugreihen` legt nur fehlende Zeilen an (`abgleich: []`); der Seed kann Felder abgleichen, wenn der Betrieb sie nicht geändert hat. | `src/payload/seed.ts:748-757`, `:18-25` |
| Suche | Normalisierung, Kurzformen, Untermarken, Damerau-Levenshtein, Gewicht nach Bestand; durchsucht `marke`, `reihe`, `alias`, Generationsbezeichnung, nicht `kbaName`. | `src/lib/fahrzeuge/suche.ts:10-44`, `:119`, `:137` |
| Suchfeld | Treffer ab 2 Zeichen, höchstens 6, Liste aus Knöpfen mit `aria-label="Treffer"`, Zählansage per `aria-live`; kein Combobox-Muster, keine Pfeiltasten. | `src/components/autoschluessel/fahrzeug-suche.tsx:108`, `:149`, `:168` |
| Auslieferung | Pkw-Index als statische Route mit `export const dynamic = 'force-static'`, erneuert per `revalidatePath`. | `src/app/(site)/autoschluessel/anfrage/fahrzeuge/route.ts:4-13` |
| Abhängige Daten | Produkte und Umbau-Beispiele verweisen per Relation auf `fahrzeugreihen`. | `src/payload/collections/Produkte.ts:336-343`; Bestandsanalyse |

### 2.2 Warum das genaue Auto heute nicht immer gefunden wird

| Nr | Lücke | Beispiel | Beleg | Antwort in diesem Dokument |
|---|---|---|---|---|
| L1 | Kleinste Einheit ist die KBA-Reihe, nicht das Fahrzeug | VW Golf ist eine Zeile mit 3.231.990 Fahrzeugen, ohne Generation | Bestandsanalyse | Ebene Generation (3.1) |
| L2 | Generationen leer, Generationsauswahl nie sichtbar | 0 von 2.914 Zeilen | `assistent.tsx:1043-1062`; Bestandsanalyse | Erhebung Dok. 19, Import 8.2 |
| L3 | Baujahrliste beginnt bei `yearFrom` des gepflegten Modells; selbst eine gewählte Generation wird darauf beschnitten | Golf vor 2003, Passat vor 2005 nicht wählbar; `Math.max(from, generation.baujahrVon)` | `assistent.tsx:469-483`, `:478` | Regel 7.5 |
| L4 | Jedes Suchwort muss treffen | „golf variant“, „audi a4 avant“, „bmw 3er touring“, „volvo v60“, „land cruiser“: kein Treffer | `suche.ts:127-130`; Bestandsanalyse | Regel S2 |
| L5 | Zahlen und Codes werden übergangen | „bmw 118i“ schlägt BMW 3er vor; „mercedes c220“ zeigt die Oldtimer-Reihe 220 | `suche.ts:99`, `:128`; Bestandsanalyse | Regeln S2, S4 |
| L6 | Vorhandenes Wissen wird nicht durchsucht oder verworfen | „daewoo lanos“ kein Treffer, obwohl `kbaName` „DAEWOO T200,LANOS,KALOS“; FZ-2-Namen wie „GOLF VARIANT“ werden beim Import verworfen | `suche.ts:119`; `scripts/fahrzeuge-import-fz2.mjs:916-922` | AP-F04, Regel S3 |
| L7 | Marken und Fahrzeugarten fehlen | Rolls-Royce, McLaren, Bugatti; Omoda, Zeekr, Maxus; Pickups (Amarok, Hilux, Ranger) | Bestandsanalyse | Abschnitt 4, Rückfall 7.6 |
| L8 | Leicht- und Kleinstfahrzeuge | Twizy nur in Klasse Kraftrad; Aixam, Ligier, Microcar fehlen; E-Scooter, Seniorenmobile, Fahrräder ohne Daten | Bestandsanalyse | Abschnitt 4 |
| L9 | Klickweg zeigt nur 12 Marken und gepflegte Modelle | VW 6 von 52 Reihen, Mercedes-Benz 5 von 79 | `assistent.tsx:957-971`; Bestandsanalyse | Klickpfad 7.4 |
| L10 | Neue Daten erreichen eine bestehende Datenbank nicht | Seed gleicht `fahrzeugreihen` nicht ab | `seed.ts:757`; `fahrzeuge-generationen-import.mjs:13-16` | AP-F03 |
| L11 | KBA-Rohdateien fehlen im Arbeitsbaum | `_werkstatt/ausbau/daten/` nicht vorhanden | Bestandsanalyse; `_werkstatt/ausbau/QUELLEN.md:11`, `:20` | AP-F04 |
| L12 | Deko-Label im Fahrzeugschritt | „Oder Marke wählen“ in Mono-Großbuchstaben | `assistent.tsx:957` | entfällt nach Festlegung 1 (Dokument 01, Anhang F) |

---

## 3. Zielmodell

### 3.1 Ebenen

| Ebene | Inhalt | Beispiel | Pflicht | Quelle |
|---|---|---|---|---|
| 0 Klasse | pkw, kraftrad; neu leichtfahrzeug, nutzfahrzeug (Abschnitt 4) | pkw | ja | KBA |
| 1 Marke | Anzeigename, Kurzformen, Untermarke | Volkswagen; „VW“ | ja | KBA, `suche.ts:21-44` |
| 2 Reihe | KBA-Reihe oder Handelsname | Golf | ja | KBA FZ 12, FZ 2 |
| 3 Generation | Bezeichnung, Kurzform, Werks- oder Baureihencode, Bauzeitraum Monat/Jahr, Modellpflege | Golf VII · AU · 2012 bis 2021 · Modellpflege 2017 | nein (Reihe ohne Generation bleibt wählbar) | Wikidata, Wikipedia, Hersteller (Dok. 19) |
| 4 Karosserie | Liste je Generation; eigener Schritt nur, wenn der Inhaber sie für schlüsselrelevant erklärt | schraegheck, kombi | nein | Wikipedia |
| 5 Baujahr | Jahr aus dem Bauzeitraum, sonst freie Wahl | 2016 | ja oder „Weiß ich nicht“ | Kunde |
| 6 Schlüsseldaten | Schlüsselarten, Transponder, Gehäuse, Klonbarkeit | smart-key (Kandidat) | nein | nur Inhaber (3.5) |

Beleg der Beispiele Golf VII: Wikidata Q62362 (P580 2012, P582 2021), de.wikipedia „VW Golf VII“: „Golf (Typ AU) Produktionszeitraum 2012–2021“ und „Anfang 2017 erhielten alle Modelle eine Modellpflege (Facelift)“ (abgerufen 05.12.2026, B).

### 3.2 Stabile Kennungen

| Objekt | Schema | Beispiel | Regel |
|---|---|---|---|
| Reihe | unverändert `reiheKennung(marke, reihe)` | `volkswagen-golf`, `kraftrad-honda-cbr600f` | `src/lib/fahrzeuge/katalog.ts:40-48`. Nie ändern, weil Produkte darauf verweisen (`Produkte.ts:336-343`). |
| Generation | `<reihe-id>--<slug der Bezeichnung bei Anlage>` | `volkswagen-golf--golf-vii`, `volkswagen-golf--golf-viii` | Doppelter Bindestrich, weil `reiheKennung` Folgen von Sonderzeichen zu einem Bindestrich zusammenzieht (`katalog.ts:46`) und damit nie `--` erzeugt. Wird einmal vergeben und bleibt, auch wenn die Bezeichnung später korrigiert wird (Muster `kennungFeld`, `src/payload/fields/gemeinsam.ts:71-82`). |
| Modellpflege-Abschnitt | `<generation-id>--<slug>` | `volkswagen-golf--golf-vii--modellpflege-2017` | nur, wenn ein Abschnitt eigene Schlüsseldaten braucht |

Warum nicht `vw-golf-8-cd`: Die vorhandenen Kennungen tragen den vollen Markennamen, und ein Werkscode kann sich als falsch herausstellen (Beispiel Golf VI: Infobox „Typ 5K1“, Fließtext „Typ 1K“, de.wikipedia „VW Golf VI“, abgerufen 05.12.2026). Was sich ändern kann, gehört nicht in eine Kennung.

### 3.3 Reihe: vorhandene und neue Felder

Vorhandene Felder bleiben unverändert (`Fahrzeugreihen.ts:28-123`). Neu und additiv:

| Feld | Typ | Pflicht | Beispiel | Herkunft |
|---|---|---|---|---|
| `suchbegriffe[]` | Array `{begriff: text, art: select, quelle: text}` | nein; `quelle` je Begriff Pflicht | `{„Golf Variant“, kba-handelsname, „KBA FZ 2, Stand 1.1.2026“}` | FZ-2-Handelsnamen (AP-F04), Inhaber |
| `wikidataQid` | text, Muster `Q\d+` | nein | `Q247` | Dok. 19 |
| `klasse` | vorhandenes Select, zwei neue Werte `leichtfahrzeug`, `nutzfahrzeug` | ja | pkw | additive Enum-Erweiterung, wie in `katalog.ts:5-9` vorgesehen |
| `datenstand` | text | nein | `F19-01 2026-12-06` | Import |

`alias[]` bleibt bestehen (491 Einträge) und wird weiter durchsucht. Werte von `art`: `kba-handelsname`, `schreibweise`, `kurzform`, `modellnummer`, `sonstiges`.

### 3.4 Generation: Felder (Erweiterung des Arrays `generationen`)

| Feld | Typ | Pflicht | Beispiel (Golf VIII) | Herkunft (CSV-Spalte aus Dok. 19) |
|---|---|---|---|---|
| `bezeichnung` | text | ja (vorhanden) | Golf VIII | `generation` |
| `baujahrVon` | number 1900–2100 | nein (vorhanden) | 2019 | `baujahr_von` |
| `baujahrBis` | number 1900–2100 | nein (vorhanden); leer = läuft noch | leer | `baujahr_bis` |
| `quelle` | text | ja (vorhanden) | Wikidata Q56403002 (CC0); de.wikipedia VW Golf VIII | `quelle` |
| `kennung` | text, eindeutig | ja (neu) | `volkswagen-golf--golf-viii` | Import erzeugt |
| `kurzform` | text | nein | Golf 8 | `kurzform` |
| `codes[]` | Array `{code}` | nein | CD | `generation_code` (mit `\|` getrennt) |
| `monatVon`, `monatBis` | number 1–12 | nein | 12, leer | `monat_von`, `monat_bis` |
| `karosserien` | Select, mehrfach | nein | schraegheck, kombi | `karosserie` |
| `suchbegriffe[]` | Array `{begriff, art}` | nein | Golf 8, VW Golf 8, Volkswagen Golf VIII, Golf Mk8 | `alias` |
| `abschnitte[]` | Array `{bezeichnung, jahr, monat}` | nein | Modellpflege, 2024 | `abschnitt` |
| `wikidataQid` | text | nein | Q56403002 | `wikidata_qid` |
| `belege[]` | Array `{url, abgerufen (Datum), lizenz, zitat ≤ 200 Zeichen, stufe A/B/C}` | ja, mindestens 1 | `https://www.wikidata.org/wiki/Q56403002`, 2026-12-05 | `quelle_url`, `quelle_url_2`, `abgerufen_am`, `quelle_lizenz`, `beleg_zitat`, `belegstufe` |
| `sicherheit` | Select sicher, unsicher | ja | sicher | `sicherheit` |
| `widerspruch` | Kontrollkästchen | nein | nein | `widerspruch` |
| `bemerkung` | Textarea | nein | Modellpflege 2024 laut de.wikipedia | `bemerkung` |
| `status` | Select entwurf, geprueft, freigegeben | ja, Standard `geprueft` nach bestandenem Prüfskript | geprueft | Import, Admin |
| `sichtbar` | Kontrollkästchen | ja, Standard an | an | Admin |
| `schluessel[]` | siehe 3.5 | nein | | nur Admin |
| `transponder`, `klonbar`, `gehaeuse` | wie an der Reihe; überschreiben die Reihe, wenn gesetzt | nein | | Bogen KLONBAR |

Werteliste `karosserien`: `limousine` (Stufenheck), `schraegheck` (Wikipedia: „Kombilimousine“), `kombi`, `cabrio`, `coupe`, `roadster`, `suv`, `van`, `pickup`, `kastenwagen`, `kleinbus`.

Die Suche zeigt Generationen mit Status `geprueft` oder `freigegeben` und `sichtbar = an`. `entwurf` bleibt intern.

### 3.5 Schlüsseldaten je Generation

| Feld | Werte | Regel |
|---|---|---|
| `schluessel[].art` | vorhandene `KeyKind` (`mechanisch`, `funk`, `klappschluessel`, `smart-key`, `keyless`, `types.ts:314-319`) plus neu `karte` (Schlüsselkarte) und `digital` (Smartphone-Schlüssel); die Quellenprüfung schlägt zusätzlich `mechanisch-transponder` vor | Neue Werte erst nach Entscheidung des Inhabers (D-FZ-07 in Abschnitt 10), weil sie Leistung und Preis berühren (G9). Dann in `types.ts`, im Payload-Select und in `record-schema.ts:76` gleichzeitig ergänzen. |
| `schluessel[].status` | `kandidat`, `bestaetigt` | Import und CHROME setzen nie `bestaetigt`. `bestaetigt` setzt nur der Inhaber, analog zum Bogen KLONBAR (`Fahrzeugreihen.ts:88`). |
| `schluessel[].quelle`, `bestaetigtAm` | Text, Datum | Pflicht bei `bestaetigt`. |
| `transponder`, `klonbar`, `gehaeuse` | wie heute | `klonbar` erscheint nur bei `bestaetigt` (`katalog.ts:50-53`). |

Der Assistent zeigt im Schritt Schlüsselart nur die Arten, die bei der Generation als Kandidat oder bestätigt stehen; fehlen sie, alle Arten wie heute (`assistent.tsx`, Schritt Schlüsselart; Bestandsanalyse). Welche Art tatsächlich vorliegt, klären die Schlüsselfotos.

### 3.6 Abbildung auf Payload und JSON-Rückfall (G6)

1. **Keine neue Sammlung in diesem Schritt.** Alle Generationsfelder sind Unterfelder des vorhandenen Arrays `generationen`. Payload legt dafür neue Spalten und Untertabellen an; die Migration ist additiv (`payload migrate:create`, prüfen, dass sie kein `DROP` und kein `ALTER … TYPE` enthält). Die bestehenden Migrationen `src/migrations/20261103_031720_fahrzeugreihen.ts` und `20261115_140000_fahrzeugklasse.ts` bleiben unberührt.
2. **JSON-Rückfall:** `content/fahrzeugkatalog.json` trägt dieselben Felder in derselben Verschachtelung. Fehlende Felder sind erlaubt; Leser behandeln sie als leer. Kein neuer Datentyp, also keine neue JSON-Datei.
3. **Typen:** `FahrzeugGeneration` und `FahrzeugReihe` in `src/lib/types.ts` um die Felder aus 3.3 und 3.4 erweitern, alle neuen Felder optional außer `kennung` und `belege` an neuen Generationen. Alte Generationen ohne `kennung` bekommen sie beim nächsten Import.
4. **Spätere Option (Entscheidung D-FZ-10):** eigene Sammlung `fahrzeuggenerationen` mit Relation zur Reihe, wenn das Team Generationen sammlungsübergreifend filtern will („alle ohne Jahr“). Bis dahin genügen berechnete Spalten an der Reihe (`generationenAnzahl`, `generationenOhneBeleg`) für die Admin-Liste.
5. **Versionen:** `fahrzeugreihen` bekommt `versions: { maxPerDoc: 20 }` (additiv), damit jede Pflegeänderung nachvollziehbar bleibt.

### 3.7 Beispiel im JSON-Rückfall

```json
{
  "id": "volkswagen-golf",
  "klasse": "pkw",
  "marke": "Volkswagen",
  "reihe": "Golf",
  "kbaName": "VW GOLF",
  "bestand": 3231990,
  "rang": 1,
  "quelle": "Quelle: Kraftfahrt-Bundesamt (KBA), FZ 12, Stand 1.1.2026, Datenlizenz Deutschland, Namensnennung, Version 2.0",
  "wikidataQid": "Q247",
  "suchbegriffe": [
    { "begriff": "Golf Variant", "art": "kba-handelsname", "quelle": "KBA FZ 2, Stand 1.1.2026" }
  ],
  "generationen": [
    {
      "kennung": "volkswagen-golf--golf-vii",
      "bezeichnung": "Golf VII",
      "kurzform": "Golf 7",
      "codes": [{ "code": "AU" }],
      "baujahrVon": 2012,
      "baujahrBis": 2021,
      "karosserien": ["schraegheck", "kombi"],
      "suchbegriffe": [{ "begriff": "Golf VII", "art": "roemisch" }, { "begriff": "Golf Mk7", "art": "mk" }],
      "abschnitte": [{ "bezeichnung": "Modellpflege", "jahr": 2017 }],
      "wikidataQid": "Q62362",
      "quelle": "Wikidata Q62362 (CC0); de.wikipedia VW Golf VII",
      "belege": [
        { "url": "https://www.wikidata.org/wiki/Q62362", "abgerufen": "2026-12-05", "lizenz": "CC0", "zitat": "P580 2012; P582 2021", "stufe": "B" },
        { "url": "https://de.wikipedia.org/wiki/VW_Golf_VII", "abgerufen": "2026-12-05", "lizenz": "Wikipedia, nur Fakt", "zitat": "Golf (Typ AU) Produktionszeitraum 2012–2021", "stufe": "B" }
      ],
      "sicherheit": "sicher",
      "status": "geprueft",
      "sichtbar": true
    }
  ],
  "klonbar": "unbekannt",
  "gehaeuse": "unbekannt",
  "leistungen": [],
  "sichtbar": true
}
```

Der Wert `suchbegriffe` der Reihe ist ein Formatbeispiel: Dass FZ 2 „GOLF VARIANT“ führt und der Import ihn der Reihe Golf zuordnet, belegt die Bestandsanalyse; die Übernahme baut erst AP-F04.

---

## 4. Klassen und Abdeckung

### 4.1 Klassen

| Klasse | Heute | Ziel | Datenquelle | Datenbedarf realistisch |
|---|---|---|---|---|
| Pkw | 72 Marken, 1.004 Reihen; Klickweg nur 12 Marken | alle 72 Marken, alle Reihen im Klickpfad; Generationen für alle 624 FZ-12-Reihen, danach FZ-2-Reihen | KBA FZ 12, FZ 2.2; Dok. 19 | hoch: hier entscheidet die Generation über das Schlüsselsystem |
| Kraftrad | 57 Marken, 1.910 Handelsnamen; 1.438.872 Fahrzeuge nur in Sammelzeilen | wie heute, Suche nach denselben Regeln; Generationen nachrangig | KBA FZ 2.6 | mittel: Handelsnamen genügen meist, Baujahr als Freitext |
| Nutzfahrzeug (N1: Pickups, Kastenwagen) | fehlt (Amarok, Ranger, Hilux, Navara, L200, D-Max, X-Klasse ohne Treffer) | eigene Klasse `nutzfahrzeug`, in der Pkw-Suche mit Hinweis | FZ 2.7 bis 2.10 liegen in derselben Datei `fz2_2026.xlsx`, sind aber nicht importiert (`_werkstatt/ausbau/QUELLEN.md:18`); ob dort Handelsnamen in derselben Form stehen, ist **unsicher** | hoch für Handwerker- und Firmenkunden |
| Leichtfahrzeug (L6e, L7e) | Twizy nur als Kraftrad; Aixam, Ligier, Microcar, Citroën Ami fehlen | Klasse `leichtfahrzeug` oder Klassenübergriff in der Suche (S8) | FZ 2.6 (Twizy steht dort); für die übrigen **unsicher**, ob sie unter 100 Fahrzeugen liegen oder anders heißen | gering bis mittel |
| Wohnmobilbasis | Ducato, Sprinter, Transit als Pkw-Reihen vorhanden; Wohnmobil-Aufbauten bewusst ausgelassen (`fahrzeuge-import-fz2.mjs:849-852`) | Kunde wählt das Basisfahrzeug; Wort „Wohnmobil“ ist ein Zusatzwort (S2) | FZ 12 | gering: Schlüssel gehört zum Basisfahrzeug |
| Roller, Mofa, Moped | zugelassene Roller über Kraftradsuche; Mofas mit Versicherungskennzeichen ohne Daten | wie heute, eigene Anfrageseite | FZ 2.6 | gering |
| E-Scooter, Seniorenmobil, Fahrrad | nur Freitext (`src/lib/fahrzeuge/anfrage-klassen.ts:226-284`) | keine Modelldatenbank; freie Eingabe plus Foto von Schlüssel oder Schlossnummer | keine amtliche Quelle (MA-55 Punkt 3) | gering: Schlüssel hängt am Schloss, nicht am Modell |

### 4.2 Mengengerüst (Pkw, Deutschland)

| Größe | Wert | Stufe, Beleg |
|---|---|---|
| Marken im Katalog | 72 (63 mit FZ-12-Reihen) | A, Katalog |
| Reihen im Katalog | 1.004 (624 FZ 12, 380 FZ 2) | A |
| Abdeckung Top 10, 25, 50, 100, 200, 348, 535, 624 FZ-12-Reihen | 23,6; 41,5; 57,6; 73,8; 88,7; 95,2; 97,1; 97,3 % von 49.486.487 | A, Nachrechnung am Katalog |
| 12 häufigste Marken nach Bestand | Volkswagen, Mercedes-Benz, Opel, BMW, Audi, Ford, Škoda, SEAT, Renault, Hyundai, Toyota, Fiat (genau die 12 gepflegten Marken) | A, Summe `bestand` je Marke |
| Reihen mit Bestand unter 1.000 | 247 (davon 173 unter 500) | A |
| Generationen gesamt | Schätzung 1.500 bis 2.500 | C, unsicher (Quellenprüfung) |
| Suchbegriffe | Schätzung 5.000 bis 15.000 | C (Quellenprüfung) |
| HSN/TSN-Paare Klasse M (KBA SV 4.2) | 37.864, davon ab 1998 rund 26.699 | A (Quellenprüfung), nicht frei nutzbar |
| Wikidata-Einträge der Top-Marken | 2.509, davon 302 mit Startjahr | A (Quellenprüfung) |

---

## 5. Quellen und Rechte

### 5.1 Einstufung

| Quelle | Wofür | Einstufung | Bedingung | Beleg |
|---|---|---|---|---|
| KBA FZ 12, FZ 2, FZ 10 | Marken, Reihen, Bestand, neue Reihen | **frei mit Namensnennung** | Quellenvermerk nach Datenlizenz Deutschland Namensnennung 2.0 | KBA-AGB § 1 Abs. 3 (`_werkstatt/ausbau/erhebung/E1-fahrzeugquellen.md:18`); FZ-2-Impressum (`QUELLEN.md:19`) |
| KBA SV 4.2 (HSN/TSN) | Zuordnung Fahrzeugschein zu Reihe | **nicht frei**: Zustimmung oder kostenpflichtiger Auftrag beim KBA | „© Alle Rechte vorbehalten. Vervielfältigung und Verbreitung, auch auszugsweise, nur mit vorheriger Zustimmung gestattet.“ Anfragen an die Individualstatistik des KBA (Kontaktweg auf kba.de) | Quellenprüfung |
| Wikidata (über QLever-Abfrage oder Einzelseite) | Generationen, Jahre, Aliasse | **frei (CC0)** | keine Namensnennung nötig; Quelle je Zeile trotzdem führen | `E1-fahrzeugquellen.md:23`; Quellenprüfung |
| QLever (qlever.dev) | SPARQL-Spiegel von Wikidata | **nutzbar**, Bedingungen **unsicher** (keine robots.txt, keine Nutzungsbedingungen genannt) | Abstand ≥ 1 s, keine Massenabzüge | Quellenprüfung |
| query.wikidata.org | SPARQL | **nicht automatisiert**: robots.txt sperrt `/sparql` | nur ein Mensch im Browser | `QUELLEN.md:27` |
| Wikipedia (de, en) | Beleg je Zeile: Generation, Typcode, Bauzeitraum, Modellpflege | **nur als Beleg** | Fakten übernehmen, keine Sätze oder Tabellen; Zitat ≤ 200 Zeichen nur intern | `E1-fahrzeugquellen.md:57-58` |
| Hersteller-Newsrooms | Einzelbeleg Werkscode, Zeitraum | **Einzelbeleg** | nicht systematisch abziehen | Quellenprüfung |
| EEA CO2-Monitoring | Plausibilität von Zulassungsjahren | **frei mit Vorbehalt** (Lizenzangaben widersprüchlich) | nur Prüfung, nicht Anzeige | `E1-fahrzeugquellen.md:54-56` |
| ADAC-Autokatalog, ADAC-Keyless-Liste | Struktur, Kontrolle | **nur nachschlagen**, nie übernehmen | § 87b UrhG (Datenbankherstellerrecht) | Quellenprüfung |
| GDV / dieversicherer.de (Typklassen) | Kontrolle HSN/TSN | **nur nachschlagen** | kein Download, keine Lizenz gefunden | Quellenprüfung |
| Silca, JMA, Keyline (Schlüsselkataloge) | Schlüssel, Transponder je Fahrzeug | **nicht frei**, nur nachschlagen | Extranet oder Abo | Quellenprüfung; `QUELLEN.md` Abschnitt Transponder |
| TecDoc, DAT und ähnliche | vollständige Fahrzeugdaten | **nur mit Vertrag** | Entscheidung des Inhabers (D-FZ-09) | Quellenprüfung |
| Ross-Tech-Wiki, Foren, Teilehändler | Fahrgestellcodes | **nur Hinweis**; Übernahme nur mit zweitem zulässigem Beleg | | Quellenprüfung |

Diese Einordnung ist ein **Entwurf zur Prüfung (Rote Linie R10)**, keine Rechtsberatung. Ein Browser-Agent, der Zeile für Zeile aus einem geschützten Katalog abschreibt, fiele unter die „wiederholte und systematische Vervielfältigung … von nach Art und Umfang unwesentlichen Teilen“ (§ 87b Abs. 1 UrhG, zitiert nach der Quellenprüfung).

### 5.2 Namensnennung auf der Seite

Heute steht am Fahrzeugschritt und in der Markenübersicht: „Quelle der Marken und Modellreihen: Kraftfahrt-Bundesamt (KBA), FZ 12, Stand 1.1.2026, Datenlizenz Deutschland, Namensnennung, Version 2.0; seltene Marken und weitere Handelsnamen: Kraftfahrt-Bundesamt (KBA), FZ 2, Stand 1.1.2026, © Kraftfahrt-Bundesamt, Flensburg, Datenlizenz Deutschland - Namensnennung - Version 2.0“ (`src/components/autoschluessel/fahrzeug-ziel.ts:15-20`).

Vorschlag zur Prüfung (Rote Linie R10, MA-17), Kundentext unter jeder Fahrzeugsuche und am Ende des Klickpfads:

> Marken und Modellreihen: Kraftfahrt-Bundesamt (KBA), Flensburg, Statistiken FZ 12 und FZ 2, Stand 1. Januar 2026, Datenlizenz Deutschland - Namensnennung - Version 2.0 (Lizenztext: www.govdata.de/dl-de/by-2-0). Die Daten wurden von uns zusammengeführt und bearbeitet. Generationen und Bauzeiträume: Wikidata (CC0) und eigene Recherche mit Quellenangabe je Eintrag.

Begründung der Bestandteile: Bereitsteller, Lizenzname mit Verweis auf den Lizenztext, Hinweis auf Bearbeitung. Diese drei Anforderungen stammen aus der allgemeinen Kenntnis der Lizenz; der Lizenztext selbst wurde im Projekt nie abgerufen, weil govdata.de und `/DE/Service/` bei kba.de per robots.txt gesperrt sind (`E1-fahrzeugquellen.md:19`, `:60`). **Unsicher**, ob zusätzlich die Adresse der Datensätze (FZ 12, FZ 2) genannt werden muss; CODE hält die Adressen aus `QUELLEN.md:11`, `:20` bereit. Der Text ändert sich erst nach Antwort auf MA-17.

### 5.3 HSN und TSN

1. Ohne Zustimmung des KBA gibt es **keine** HSN/TSN-Tabelle in der Datenbank (Quellenprüfung).
2. Der Kunde kann HSN (Feld 2.1, vier Ziffern) und TSN (Feld 2.2) freiwillig angeben; das Team ordnet im Einzelfall zu. Wie viele Zeichen aus Feld 2.2 die TSN bilden, ist **unsicher** (Quellenprüfung); das Feld nimmt deshalb 3 bis 10 Zeichen A bis Z und 0 bis 9 an und speichert sie unverändert.
3. **Spur zur Prüfung:** KBA FZ 2 führt je Handelsname eine Spalte „Typ-Schl.-Nr.“, die der Import liest, aber nicht ausgibt (`scripts/fahrzeuge-import-fz2.mjs:177`, `:217`). FZ 2 steht unter Datenlizenz Deutschland Namensnennung 2.0. Ob diese Spalte zusammen mit dem Hersteller eine Zuordnung TSN zu Handelsname erlaubt und ob das KBA diese Nutzung abdeckt, ist **nicht geprüft** (Rohdatei nicht im Arbeitsbaum). CODE prüft das in AP-F04 und legt das Ergebnis dem Inhaber vor (D-FZ-08).

---

## 6. Suche

Die Regeln S1 bis S9 ersetzen die Logik in `src/lib/fahrzeuge/suche.ts`. Die Funktion bleibt rein (ohne Seiteneffekte) und läuft im Browser über den Index aus 6.10.

### S1 · Normalisierung (Anfrage und Index gleich)
1. Kleinschreibung, NFKD, Akzente entfernen, ß zu ss (wie `suche.ts:10-18`).
2. Apostrophe und Akzentzeichen (`'`, `’`, `` ` ``, `´`) ohne Lücke entfernen: „Cee'd“ wird „ceed“.
3. Alle übrigen Zeichen außer a bis z und 0 bis 9 werden Leerzeichen.
4. Umlaute in zwei Formen indexieren: „Käfer“ als „kafer“ und „kaefer“.
5. Mehrfachformen je Wort: zusätzlich an der Grenze Buchstabe/Ziffer getrennt („mazda3“ → „mazda 3“, „xc60“ → „xc 60“, „w205“ → „w 205“) und benachbarte Wörter verbunden („land cruiser“ → „landcruiser“, „s 51“ → „s51“, „for two“ → „fortwo“, „i 30“ → „i30“). Ein Wort zählt mit seiner besten Form.
6. Römische Ziffern I bis XII werden nur in arabische umgewandelt (und umgekehrt), wenn das Wort direkt auf einen getroffenen Reihennamen folgt und das Ergebnis kein Reihenname derselben Marke ist. „BMW iX“ und „SEAT Mii“ bleiben unberührt (Quellenprüfung). Gepflegte Suchbegriffe gehen der Regel vor.

### S2 · Rollen der Suchwörter
Jedes Wort bekommt je Kandidat seine beste Rolle:

| Rolle | Erkennung | Wirkung |
|---|---|---|
| M Marke | `marke`, `MARKEN_ALIAS`, `UNTERMARKEN` (`suche.ts:21-44`) | Steht eine Marke in der Anfrage, kommen nur Reihen dieser Marke (bei Untermarke zusätzlich die Stammmarke schwächer, wie heute `suche.ts:124-126`). |
| R Reihe | Wörter von `reihe`, auch verbunden | stark |
| S Suchbegriff | `alias`, `suchbegriffe` der Reihe, Handelsnamen aus `kbaName` ohne Herstellerpräfix vor dem Doppelpunkt | Faktor 0,8 |
| G Generation | `bezeichnung`, `kurzform`, `codes`, `suchbegriffe` der Generation | stark, Ergebnis auf Generationsebene |
| N Modellnummer | Regeln je Marke aus S4 | zählt wie R auf der Zielreihe |
| J Jahr | vierstellig, 1950 bis Folgejahr | schließt nie aus; Bonus für Generationen, deren Bauzeitraum das Jahr enthält |
| Z Zusatzwort | gepflegte Liste: Karosserie (variant, avant, touring, kombi, combi, sw, sportback, sportsvan, cabrio, cabriolet, coupe, limousine, t modell, allspace), Antrieb (e, hybrid, electric, elektro, diesel, benziner, quattro, xdrive, 4motion), Ausstattung (gti, gtd, gte, amg line), Aufbau (wohnmobil, camper) | kleiner Abzug 0,25 |
| U unbekannt | alles andere | Abzug 1,0 |

Ein Kandidat zählt nur, wenn mindestens ein Wort die Rolle R, S, G oder N trifft. Besteht die Anfrage nur aus Markenwörtern („vw“), zeigt die Liste die Reihen der Marke nach Bestand und darunter den Eintrag „Alle Modelle von Volkswagen“ (springt in den Klickpfad). **Kein Wort schließt mehr einen Kandidaten aus**; das ersetzt `suche.ts:127-130` und die Ausnahme `GENERATION` in `suche.ts:99`.

### S3 · Punkte
- Je Wort: genau 3, Wortanfang 2, Tippfehler 1 (wie `suche.ts:69-78`), multipliziert mit dem Rollenfaktor.
- Namensbonus 0,75, wenn das Wort im Namen der Reihe selbst trifft (`suche.ts:80-81`).
- Generationsbonus 1,5, wenn ein G-Wort trifft; Jahresbonus 1,0, wenn das Jahr im Bauzeitraum liegt.
- Abzüge nach S2.
- Bestandsgewicht `log10(bestand + 1) / 10` (wie `suche.ts:137`).
- Sortierung: Punkte, dann Bestand, dann Marke und Reihe alphabetisch.

### S4 · Modellnummern-Regeln (gepflegte Liste in Code, jede Regel mit Beleg)

| Marke | Muster | Ziel | Beleg |
|---|---|---|---|
| BMW | drei Ziffern, optional `i`, `d`, `e`, `xd`, `xi`, `sd` (118i, 320d, 520d) | Reihe „Ner“ aus der ersten Ziffer | L5 (118i soll 1er sein); Regel als Ganzes **vor Freigabe vom Inhaber bestätigen** |
| Mercedes-Benz | ein bis drei Buchstaben plus drei Ziffern (c220, e 220 d, a180, glc300) | Reihe aus den Buchstaben („C-Klasse“, „E-Klasse“, „GLC“) vor einer gleichnamigen Zahlenreihe | L4, L5 |
| Volvo | `s`, `v` plus Zahl (v60, s60, v40) | Reihe der Zahl („60“, „40“) | Bestandsanalyse: KBA führt die Reihen nur als „40“, „60“, „70“, „80“, „90“ |
| alle | Zahl, die Reihenname ist (Peugeot 208, VW 1303, Mazda 3) | exakter Treffer geht der Regel vor | Katalog |

Regeln wirken nur, wenn die Marke in der Anfrage steht, außer bei Mercedes-Benz für ein einzelnes Klassenbuchstaben-Wort mit drei Ziffern („e 220 d“, Testfall A38).

**Vorhandene Logik wiederverwenden, nicht neu erfinden.** Der FZ-2-Import ordnet Handelsnamen bereits nach genau diesen Regeln Reihen zu: `entsprichtReihe` mit Klassenbuchstaben („E 220 D“ → E-Klasse), BMW-Reihen („320D“ → 3er) und Volvo-Zahlen („V40“, „S 60“ → 40, 60), dazu der Schutz „400“ nicht → 40 (`scripts/fahrzeuge-import-fz2.mjs:731-756`, Schlüsselbildung `:708-728`, Tests `scripts/fahrzeuge-import-fz2.test.ts:270-275`). Die Liste der Ausstattungs- und Aufbauwörter `AUSSTATTUNG` (`:762-767`) und die Vorsätze `VORSAETZE` („AMG“, `:800`) sind die Startliste der Zusatzwörter aus S2. CODE zieht diese Funktionen in ein gemeinsames Modul unter `src/lib/fahrzeuge/`, das Import und Suche beide nutzen, und lässt die vorhandenen Tests unverändert grün.

### S5 · Tippfehler
- Grenzen wie heute: bis 3 Zeichen keiner, bis 6 einer, darüber zwei (`suche.ts:64-67`).
- **Wörter mit Ziffern nur exakt oder als Wortanfang**, nie per Tippfehler: „golf 7“ darf nicht „golf 1“ treffen, „w213“ nicht „w203“.

### S6 · Ergebnisdarstellung
- Höchstens 8 Treffer, je Reihe höchstens 3 Generationen. Reihe ohne Generationstreffer erscheint einmal.
- Zeile 1: „Marke Reihe“, bei Generationstreffer „Marke Reihe · Generation · Code · Jahre“, etwa „Volkswagen Golf · Golf VII · AU · 2012 bis 2021“. Läuft die Generation noch: „seit 2019“.
- Zeile 2: der vorhandene Hinweis zum Weg („Preis und Termin online“, „Termin nach Prüfung Ihrer Angaben“, „Anfrage mit Fahrzeugschein und drei Schlüsselfotos“, `fahrzeug-suche.tsx:65-69`).
- Der erste Treffer bleibt „Vorschlag“ für „Weiter“ (A-025, `assistent.tsx:936-939`).
- Treffer aus einer anderen Klasse stehen in einer eigenen Gruppe „Andere Fahrzeugarten“ mit Ziel in deren Anfrage (S8).

### S7 · Tastatur und Screenreader (Combobox-Muster mit Listbox, WAI-ARIA)
1. Eingabe: `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, `aria-controls` auf die Liste, sichtbares Label „Marke und Modell“.
2. Liste: `role="listbox"`, Einträge `role="option"` mit eigener `id`; der aktive Eintrag über `aria-activedescendant` an der Eingabe und `aria-selected="true"`.
3. Tasten: Pfeil runter und hoch bewegen, Enter wählt, Escape schließt die Liste (zweites Escape leert das Feld), Tab verlässt das Feld ohne Auswahl.
4. Ansage: die vorhandene Live-Region (`fahrzeug-suche.tsx:149-151`) nennt „8 Treffer“ oder „Kein Treffer“.
5. Zugänglicher Name eines Treffers ausgeschrieben: „Volkswagen Golf, Generation Golf VII, Typ AU, Baujahre 2012 bis 2021“.
6. Zielgröße je Eintrag mindestens 52 px (`min-h-touch-lg`, `tailwind.config.ts:148`).
7. Die Liste schiebt den Inhalt nach unten (kein schwebendes Fenster), damit die Bildschirmtastatur sie nicht verdeckt; vorhandenes Nachscrollen bleibt (`fahrzeug-suche.tsx:124-127`).

### S8 · Leere Treffer und Rückfall
1. Kein Pkw-Treffer, aber Treffer in anderer Klasse: Gruppe „Andere Fahrzeugarten“ (etwa Renault Twizy aus Klasse Kraftrad).
2. Gar kein Treffer: „Kein Treffer für „…“.“ und der Knopf „Fahrzeug selbst eingeben“. Er öffnet „Mein Fahrzeug fehlt“ (7.6) mit Vorbelegung: erkanntes Markenwort in Marke, übrige Wörter in Modell, Jahreswort in Baujahr.
3. Der feste Block „Fahrzeug nicht gefunden?“ bleibt (`fahrzeug-suche.tsx:213`; Test `src/components/fahrzeug-anfrage/nicht-gefunden.test.tsx`).

### S9 · Index und Auslieferung (Next 16)
- `katalogIndex` (`src/components/autoschluessel/fahrzeug-ziel.ts:35-57`) übernimmt zusätzlich: `suchbegriffe` der Reihe, Handelsnamen aus `kbaName`, je Generation `kennung`, `bezeichnung`, `kurzform`, `codes`, `suchbegriffe`, `baujahrVon/Bis`, `monatVon/Bis`. Nur sichtbare Generationen mit Status `geprueft` oder `freigegeben`.
- Die Route bleibt statisch. Nach der Next-16-Doku sind Route Handler nicht gecacht, `GET` wird mit `export const dynamic = 'force-static'` statisch (`node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md:51`, Abschnitt „Caching“; geprüft an einem entpackten Paket der Fassung aus `package.json:44` „^16.4.6“, weil im Arbeitsbaum kein `node_modules` installiert ist). `revalidatePath` erneuert sie nach Admin-Änderungen (vorhandener Kommentar `route.ts:6`). Vor jeder Änderung an Route oder Caching liest CODE diese Seite und `02-guides/caching-without-cache-components.md` im Repository-`node_modules` erneut (G12).
- **Größenbudget:** heute Pkw 90.153 Byte, gzip 14.537 (Bestandsanalyse). Mit Generationen ist die Größe **nicht gemessen**. CODE misst nach jedem Los; liegt der Pkw-Index über 100 KB gzip, wird er je Marke geteilt und erst nach Markenwahl oder Markenwort nachgeladen.

### 6.10 Testliste

**Wie testen:** Unit-Tests in `src/lib/fahrzeuge/fahrzeuge.test.ts` (oder neue Datei `suche.testliste.test.ts`) mit dem echten `content/fahrzeugkatalog.json` als Fixture. „Platz 1“ heißt erster Treffer, sonst „unter den ersten 3“. Belege L1 bis L12 verweisen auf die Lücken in Abschnitt 2.2. Klasse pkw, wenn nicht anders vermerkt.

**Teil A: gilt sofort nach AP-F05 (nur Logik und vorhandene Daten).**

| Nr | Eingabe | Erwartung | Prüft | Beleg |
|---|---|---|---|---|
| A01 | vw golf | Volkswagen Golf, Platz 1 | Kurzform | Katalog `volkswagen-golf`; `suche.ts:22` |
| A02 | Volkswagn Glf | Volkswagen Golf, Platz 1 | Tippfehler | `suche.ts:102` |
| A03 | golf variant | Volkswagen Golf | Karosseriewort | L4; `fahrzeuge-import-fz2.mjs:916-922` |
| A04 | golf plus | Volkswagen Golf | Zusatzwort | L4; Wikidata Q1886304 in Reihe Q247 (Quellenprüfung) |
| A05 | golf sportsvan | Volkswagen Golf | Zusatzwort | L4; einzige Golf-Reihe im Katalog |
| A06 | golf gti | Volkswagen Golf | Ausstattungswort | L4 |
| A07 | e-golf | Volkswagen Golf | Bindestrich, Antrieb | L4 |
| A08 | vw golf cabrio | Volkswagen Golf | Karosserie | L4 |
| A09 | passat variant | Volkswagen Passat | Karosserie | L4 |
| A10 | passat b8 | Volkswagen Passat | Code ohne Daten | L4 |
| A11 | audi a4 avant | Audi A4, Platz 1 | Karosserie | L4 |
| A12 | audi a3 sportback | Audi A3, Platz 1 | Karosserie | L4 |
| A13 | audi rs3 | Audi RS 3 | Buchstabe/Ziffer | L4; Katalog `audi-rs-3` |
| A14 | audi a6 c8 | Audi A6 | Code ohne Daten | L4 |
| A15 | bmw 3er touring | BMW 3er, Platz 1 | Karosserie | L4 |
| A16 | bmw 118i | BMW 1er, Platz 1 | Modellnummer | L5 |
| A17 | bmw 118 | BMW 1er, Platz 1 | Modellnummer | L5 |
| A18 | bmw 320d | BMW 3er, Platz 1 | Modellnummer | L5 |
| A19 | bmw 320d touring | BMW 3er, Platz 1 | Nummer und Karosserie | L4, L5 |
| A20 | skoda octavia combi | Škoda Octavia | Karosserie, Akzent | L4 |
| A21 | kia ceed sw | Kia Ceed | Karosserie | L4 |
| A22 | kia cee'd | Kia Ceed | Apostroph | L4 |
| A23 | renault grand scenic | Renault Scenic | Zusatzwort | L4 |
| A24 | opel astra h | Opel Astra, Platz 1 | Buchstabe ohne Daten | L4 |
| A25 | opel corsa e | Opel Corsa | Antrieb | L4 |
| A26 | corsa-e | Opel Corsa | Bindestrich | L4 |
| A27 | vw t-roc cabrio | Volkswagen T-Roc | Karosserie | L4 |
| A28 | tiguan allspace | Volkswagen Tiguan | Zusatzwort | L4 |
| A29 | ducato wohnmobil | Fiat Ducato | Aufbau | L4 |
| A30 | volvo v60 | Volvo 60 | Modellnummer Volvo | L4; Bestandsanalyse |
| A31 | volvo s60 | Volvo 60 | Modellnummer Volvo | Bestandsanalyse |
| A32 | volvo v40 | Volvo 40 | Modellnummer Volvo | L4 |
| A33 | volvo xc 60 | Volvo XC60, Platz 1 | Wörter verbinden | Katalog `volvo-xc60` |
| A34 | land cruiser | Toyota Landcruiser | Wörter verbinden | L4 |
| A35 | mazda3 | Mazda 3 | trennen | L4 |
| A36 | mazda 2 hybrid | Mazda 2 | Antrieb | L4 |
| A37 | mercedes c220 | Mercedes-Benz C-Klasse, Platz 1 | Modellnummer Mercedes | L5 |
| A38 | e 220 d | Mercedes-Benz E-Klasse | ohne Marke | L4 |
| A39 | e-klasse t-modell | Mercedes-Benz E-Klasse, Platz 1 | Karosserie | L4 |
| A40 | daewoo lanos | Daewoo T200 | KBA-Handelsname | L6; `kbaName` „DAEWOO T200,LANOS,KALOS“ |
| A41 | daewoo matiz | Daewoo M100 | KBA-Handelsname | L6 |
| A42 | mitsubishi space star | Mitsubishi Mirage, Space Star | zusammengelegte Reihe | Katalog |
| A43 | mercedes glc | Mercedes-Benz GLK, GLC | zusammengelegte Reihe | Katalog |
| A44 | mercedes gle | Mercedes-Benz ML-Klasse, GLE | zusammengelegte Reihe | Katalog |
| A45 | vw id4 | Volkswagen ID.4, ID.5 | Punkt, verbinden | Katalog |
| A46 | id 5 | Volkswagen ID.4, ID.5 | ohne Marke | Katalog |
| A47 | tesla model y | Tesla Model Y, Platz 1 | | Katalog |
| A48 | cupra born | SEAT Born | Untermarke | `suche.ts:33-37` |
| A49 | cupra leon | Cupra Leon Platz 1, SEAT Leon unter den ersten 3 | Untermarke | `suche.ts:124-126` |
| A50 | genesis gv70 | Genesis GV70 und Hyundai GV70 unter den ersten 3 | Doppelführung | L7 |
| A51 | alpina b3 | Alpina B3 | Untermarke | Katalog |
| A52 | skoda suberb | Škoda Superb, Platz 1 | Tippfehler | `_werkstatt/ausbau/MENSCHEN.md:53` |
| A53 | citroen c3 | Citroën C3, Platz 1 | Akzent | `suche.ts:10-18` |
| A54 | kaefer | Volkswagen Käfer | Umlaut | Katalog `volkswagen-kafer` |
| A55 | vw 1303 | Volkswagen 1303 | Zahl als Name | Katalog |
| A56 | trabant 601 | Trabant P 601, P 601K, P 601L unter den ersten 3 | Zahl im Namen | Katalog |
| A57 | range rover evoque | Land Rover Range Rover Evoque, Platz 1 | ohne Marke | Katalog |
| A58 | smart for two | Smart Fortwo | verbinden | Katalog |
| A59 | hyundai i 30 | Hyundai i30 | verbinden | Katalog |
| A60 | ioniq5 | Hyundai Ioniq 5 | trennen | Katalog |
| A61 | bmw ix | BMW iX, Platz 1 | keine römische Umwandlung | Quellenprüfung |
| A62 | seat mii | SEAT Mii, Platz 1 | keine römische Umwandlung | Quellenprüfung |
| A63 | porsche 718 cayman | Porsche 718 und Porsche Cayman unter den ersten 3 | | Katalog |
| A64 | fiat 500e | Fiat 500 | Ziffer mit Buchstabe | Bestandsanalyse |
| A65 | benz vito | Mercedes-Benz Vito | Kurzform | `suche.ts:23` |
| A66 | ford tourneo | Ford Transit | Alias | Katalog `alias` |
| A67 | mini cooper s | MINI Cooper | Zusatzbuchstabe | Katalog |
| A68 | ds7 crossback | DS 7 | trennen, Zusatzwort | L4; Katalog `ds-7` |
| A69 | rolls royce ghost | kein Treffer; Rückfall mit Marke „Rolls Royce“ vorbelegt | Rückfall | L7; MA-55 Punkt 4 |
| A70 | omoda 5 | kein Treffer; Rückfall | Rückfall | L7 |
| A71 | vw amarok | kein Pkw-Treffer; Rückfall (ändert sich mit AP-F10) | Rückfall | L7 |
| A72 | renault twizy | Renault Twizy in „Andere Fahrzeugarten“ | Klassenübergriff | L8; `kraftrad-renault-twizy` |
| A73 | simson s51 (kraftrad) | Simson S 51 B 2-4 | verbinden | L8 |
| A74 | honda cbr 600 (kraftrad) | CBR600F, CBR600FA oder CBR600RR auf Platz 1 bis 3, vor CBR 900 RR | verbinden | L5 |
| A75 | ktm 390 duke (kraftrad) | KTM 390 Duke, Platz 1 | Dubletten | Bestandsanalyse |
| A76 | vespa gts (kraftrad) | Piaggio Vespa GTS, Platz 1 | Namensbonus | `suche.ts:132-133` |

**Teil B: datengebunden, wird je Zeile aktiv, sobald das Los aus Dok. 19 importiert ist.** Erwartet wird die Reihe und eine Generation, deren Bezeichnung, Kurzform, Code oder Suchbegriff das Wort enthält. Belege mit „QLever“ stammen aus Abfragen am 05.12.2026 für dieses Dokument (Abfragen W3 bis W5 in Dok. 19, Abschnitt 2.3).

| Nr | Eingabe | Erwartung | Beleg |
|---|---|---|---|
| B01 | golf 7 | Volkswagen Golf · Golf VII, Platz 1 | Wikidata Q62362, Alias „Golf 7“ |
| B02 | golf vii | Golf VII, Platz 1 | Q62362 |
| B03 | golf mk7 | Golf VII | Q62362, englisch „Volkswagen Golf Mk7“ |
| B04 | golf au | Golf VII | de.wikipedia VW Golf VII „Typ AU“ |
| B05 | golf 4 | Golf IV | Wikidata Q1419308, Alias „Golf 4“ |
| B06 | golf 1j | Golf IV | de.wikipedia VW Golf IV „Typ 1J“ |
| B07 | golf 2015 | Golf VII mit Jahresbonus, Platz 1 | Q62362 (2012 bis 2021), Q56403002 (ab 2019) |
| B08 | golf 2020 | Golf VII und Golf VIII unter den ersten 3 | dieselben |
| B09 | golf 8 | Golf VIII, Platz 1 | Q56403002 |
| B10 | golf cd | Golf VIII | de.wikipedia VW Golf VIII „Typcode CD“ |
| B11 | golf 5g | Volkswagen Golf ohne Generationsvorschlag | Quellenprüfung: „5G“ nur aus Nachschlagequelle |
| B12 | bmw e90 | BMW 3er · E90 | Wikidata Q1146966 (Quellenprüfung) |
| B13 | bmw e91 | BMW 3er · E90 | Alias „BMW E91“ an Q1146966 (QLever) |
| B14 | bmw f30 | BMW 3er · F30 | Wikidata Q626846 „BMW 3 Series (F30)“ (QLever) |
| B15 | bmw g20 | BMW 3er · G20 | Q56856213 (Quellenprüfung) |
| B16 | astra k | Opel Astra · Astra K | Q21387421 (Quellenprüfung) |
| B17 | astra l | Opel Astra · Astra L | Q108273102, Start 2021 (QLever) |
| B18 | octavia iii | Škoda Octavia · Octavia III | Quellenprüfung |
| B19 | mercedes w205 | Mercedes-Benz C-Klasse | Q15312688 „Mercedes-Benz Baureihe 205“, Alias „C-Klasse“ (QLever) |
| B20 | mercedes w213 | Mercedes-Benz E-Klasse | Q20731986, Aliasse „E-Klasse“, „W213“ (QLever) |
| B21 | polo 6r | Volkswagen Polo · Polo V | Q2063072, Alias „VW Polo 6R“ (QLever) |
| B22 | polo 9n | Volkswagen Polo · Polo IV | Q1468621, Alias „VW Polo 9N“ (QLever) |
| B23 | passat b8 | Volkswagen Passat · Passat B8 | Q15305561 (QLever) |
| B24 | vw t5 | Volkswagen Transporter unter den ersten 3 | L5; Generationszuordnung **nicht belegt**, wird aktiv erst mit belegter Datenzeile |
| B25 | mg4 | MG Roewe 4 | L7; **unsicher**: Wikidata Q112964039 „MG4 EV“ ohne Bezug zur KBA-Reihe; aktiv erst mit belegtem Suchbegriff |

---

## 7. Auswahl-Oberfläche

### 7.1 Grundsätze
- Aufgeräumt wie sicher24, mobil zuerst, eine Sache je Schritt, keine Deko-Grafik, keine Mono-Etiketten, keine Herstellerlogos (Rote Linie R12). Marken erscheinen als Text.
- Tokens nach Dok. 06: Radien Karten 16, Kategorie- und Fahrzeugklassen-Kacheln 12 (`--radius-bild`, Klärung K-12, Dokument 20), Knöpfe 10, Felder 8, Bildecken 12; Mindestschrift 14 px; Handlungsfarbe nach Entscheidung FARBE.
- Kein neuer Ablauf: Die Schritte bleiben die des Assistenten (`assistent.tsx:103-200`); neu ist, was in den Schritten Marke, Modell und Baujahr steht. Fahrzeugschein-Upload (Schritt 9) bleibt Pflicht (Rote Linie R13).

### 7.2 Einstieg Fahrzeugart (Bilder F01 bis F06)
Auf `/autoschluessel` im Abschnitt Fahrzeuge und auf jeder Seite, die Fahrzeugarten verteilt:

| Kachel | Bild | Ziel |
|---|---|---|
| Auto | F01 | `/autoschluessel/anfrage` (Suche und Klickpfad) |
| Motorrad | F02 | `/motorradschluessel` |
| Roller und Mofa | F03 | `/roller-und-kleinstfahrzeuge` |
| E-Scooter | F04 | `/e-scooter` |
| Seniorenmobil | F05 | `/seniorenmobile` |
| Fahrrad | F06 | `/fahrradschluessel` |

Mobil 2 Spalten, Desktop 6 Spalten; Fahrzeugklassen-Kachel mit `--radius-bild` 12 px (Klärung K-12); Bild 4:3 auf hellgrauer Fläche, Text darunter 17 px halbfett, ganze Kachel ist der Link. Jedes Bild trägt den Hinweis „KI-generiert“ als echten Text ab 14 px und am Ende des Alt-Texts (Festlegung 12 in Dokument 01, Anhang F).

### 7.3 Schritt 1: Suche
- Überschrift: „Welches Fahrzeug haben Sie?“
- Großes Suchfeld oben, Label „Marke und Modell“, Hinweis: „Zum Beispiel VW Golf 7, BMW 320d oder Opel Astra K.“
- Vorschläge nach S6, Rückfall nach S8.
- Darunter der Klickpfad: „Oder Marke wählen“ in normaler Schrift (kein Mono, L12).

### 7.4 Klickpfad
1. **Marke.** Oben „Häufige Marken“: die 12 Marken mit dem größten Bestand als Textkacheln (aus `bestand` berechnet, nicht fest verdrahtet; heute VW bis Fiat, 4.2). Darunter „Alle Marken von A bis Z“: alle 72 Pkw-Marken als Liste mit Buchstabenüberschriften.
2. **Reihe.** Überschrift „Welches Modell?“. Alle Reihen der Marke. Umschalter „Häufigste zuerst“ und „A bis Z“ (zwei Knöpfe mit `aria-pressed`). In „Häufigste zuerst“ stehen Reihen ab 1.000 Fahrzeugen sofort da, die übrigen hinter „Weitere und ältere Modelle (n)“; „A bis Z“ zeigt alle. Ab 20 Reihen ein Filterfeld „In Volkswagen suchen“. Gepflegte Modelle tragen den Hinweis „Preis online“.
3. **Generation** (nur wenn die Reihe Generationen trägt). Überschrift „Welche Generation?“. Karten, neueste zuerst: Zeile 1 Bezeichnung, Zeile 2 „Typ AU · 2012 bis 2021“ oder „seit 2019“. Letzte Karte „Weiß ich nicht“ mit „Dann wählen Sie nur das Baujahr.“ Semantik wie die vorhandenen `OptionCard` (Radiogruppe).
4. **Baujahr** (Regel 7.5).
5. **Karosserie** (optional): nur wenn die Generation mindestens zwei Karosserien trägt und der Inhaber für sie „Karosserie fragen“ gesetzt hat. Sonst übersprungen.
6. Nach der Wahl steht oben eine Zusammenfassung „Volkswagen Golf · Golf VII · 2016“ mit „Ändern“.

### 7.5 Baujahrliste
- Mit Generation: von `baujahrVon` bis `baujahrBis + 1`, bei laufender Generation bis Folgejahr; neueste zuerst. Das `+ 1` deckt die Erstzulassung nach Bauende ab, weil das Feld „Baujahr oder Erstzulassung“ fragt (C, Vorschlag).
- Ohne Generation: 1950 bis Folgejahr, wie `BAUJAHR_ERSTES` und `baujahrGueltig` (`src/components/fahrzeug-anfrage/kern.ts:88`, `:243-247`).
- `yearFrom` der gepflegten Modelle schneidet die Liste nicht mehr ab; `Math.max(from, …)` in `assistent.tsx:478` entfällt.
- Immer dabei: „Weiß ich nicht“ und „Anderes Jahr eingeben“ (vier Ziffern, 1950 bis Folgejahr).
- Darstellung: bis 24 Jahre als Raster aus Knöpfen, darüber eine Auswahlliste.
- Hinweis: „Das Jahr der Erstzulassung steht im Fahrzeugschein in Feld B.“

### 7.6 Rückfall „Mein Fahrzeug fehlt“
Erreichbar aus jedem leeren Suchergebnis, am Ende jeder Reihenliste und als fester Block.

| Feld | Pflicht | Regel |
|---|---|---|
| Marke | ja | Freitext mit Vorschlägen aus allen Marken, höchstens 60 Zeichen (`anfrage-klassen.ts:294`) |
| Modell | ja | Freitext, höchstens 80 Zeichen (`anfrage-klassen.ts:295`) |
| Baujahr | ja | 1950 bis Folgejahr (`kern.ts:243-247`; MA-38 (f) offen) |
| HSN | nein | vier Ziffern, Hinweis Feld 2.1; Eingabefeld darf IBM Plex Mono nutzen (Festlegung 1) |
| TSN | nein | 3 bis 10 Zeichen A bis Z, 0 bis 9; Hinweis Feld 2.2 (5.3) |
| Suchtext | automatisch | was der Kunde getippt hat |

Speicherung additiv in der vorhandenen Anfrage: Werte in `payload` und als Zeilen in `summary` für das PDF (`src/lib/server/record-schema.ts:39-46`, `:67-69`). Keine neue Sammlung, kein neuer Datentyp. Danach weiter im selben Ablauf mit Fahrzeugschein und Schlüsselfotos (Rote Linie R13, A-048).

### 7.7 Zustände

| Zustand | Anzeige | Vorhanden |
|---|---|---|
| leer | Suchfeld, darunter Marken | ja |
| lädt | „Fahrzeugliste wird geladen.“ | `fahrzeug-suche.tsx:153` |
| Fehler | „Die Fahrzeugliste ist gerade nicht erreichbar. Erneut versuchen oder Fahrzeug anfragen“ | `fahrzeug-suche.tsx:154-165` |
| Treffer | Liste nach S6 | ja, wird ersetzt |
| nichts gefunden | S8 | teilweise (`fahrzeug-suche.tsx:204-211`) |
| Klickpfad ohne Suche | Marken stehen ohne Laden des Index da (serverseitig aus der Markenliste) | neu |

### 7.8 Maße mobil (390 px)

| Element | Maß, Verhalten |
|---|---|
| Seitenrand | nach Dok. 11 |
| Suchfeld | volle Breite, Höhe 52 px, Schrift 17 px (mindestens 16 px, damit der Browser beim Fokus nicht zoomt), Radius 8, Löschknopf mit `aria-label="Eingabe löschen"` |
| Trefferliste | direkt unter dem Feld, Zeilen mindestens 52 px, Trenner 1 px, höchstens 8 Zeilen |
| Markenkacheln | 2 Spalten, Abstand 8 px, Höhe 52 px, Text 17 px halbfett, linksbündig; Desktop 4 Spalten |
| Reihenliste | eine Spalte, Zeilen 52 px; Desktop 3 Spalten |
| Generationskarten | eine Spalte, mindestens 72 px hoch; ab 640 px zwei Spalten |
| Baujahrknöpfe | 3 Spalten, 52 px; ab 640 px 4 Spalten |
| Weiter | feste Leiste des Ablaufs wie heute; Listen behalten `scroll-mb-28` (`fahrzeug-suche.tsx:168`) |

### 7.9 Kundentexte (Entwürfe, Sie-Form)
- Suchhinweis: „Zum Beispiel VW Golf 7, BMW 320d oder Opel Astra K. Tippfehler sind kein Problem.“
- Kein Treffer: „Kein Treffer für „…“. Geben Sie Ihr Fahrzeug einfach selbst ein.“ Knopf: „Fahrzeug selbst eingeben“.
- Generation: „Welche Generation fahren Sie? Wenn Sie es nicht wissen, wählen Sie nur das Baujahr.“
- Fehlt-Formular: „Ihr Fahrzeug ist nicht in der Liste. Tragen Sie Marke, Modell und Baujahr so ein, wie sie im Fahrzeugschein stehen.“ (zweiter Satz wie `src/lib/fahrzeuge/anfrage-klassen.ts:292`)
- HSN/TSN: „Freiwillig. Steht im Fahrzeugschein in den Feldern 2.1 und 2.2 und hilft uns bei der Zuordnung.“

---

## 8. Pflege, Import, Versionen, Aktualisierung

### 8.1 Pflege im Admin
1. Gruppe „Autoschlüssel“, Sammlung „Fahrzeugkatalog“. Neue Listenspalten: Generationen (Anzahl), ohne Beleg (Anzahl), Datenstand. Filter: ohne Generation, mit unsicherer Generation, Status.
2. In der Generation: Belege als Liste mit anklickbarer Adresse; `sicherheit` und `widerspruch` sichtbar oben.
3. Freigabe: `entwurf` → `geprueft` (Prüfskript bestanden) → `freigegeben` (Stichprobe durch das Team).
4. **Schlüsseldaten:** Nur die Rolle des Inhabers darf `schluessel[].status = bestaetigt`, `klonbar = bestaetigt` setzen (Zugriff auf Feldebene nach dem Muster in `src/payload/access/rollen.ts`). Der Bogen KLONBAR (MA-04) bleibt der Weg dahin.
5. Fehlende Fahrzeuge: Admin-Ansicht der Anfragen mit gesetztem Feld „Fahrzeug fehlt“, Spalten Marke, Modell, Baujahr, HSN, TSN, Suchtext. Das Team legt fehlende Reihen oder Generationen mit Beleg an.

### 8.2 Import
1. CHROME liefert je Los `fahrzeuge-generationen-<los>-<JJJJMMTT>.csv` (Dok. 19, Abschnitt 7).
2. CODE legt die Datei unter `_werkstatt/ausbau/daten/fahrzeuge/` ab (nicht committet, `_werkstatt/ausbau/.gitignore` sperrt `/daten/`), nie im Repository. Committet wird nur der abgeleitete Katalog mit Beleg je Generation, wie A-047 es für die KBA-Rohdaten festlegt (`_werkstatt/ausbau/ENTSCHEIDUNGEN.md:308-315`).
3. **Prüfen:** `_werkstatt/ausbau/werkzeuge/sicher.sh -- node scripts/fahrzeuge-generationen-pruefen.mjs <datei>` mit den Regeln P1 bis P12 (Dok. 19, Abschnitt 6.2). Ein Fehler weist die Zeile ab und nennt die Regelnummer; Warnungen (P11) erscheinen im Bericht. Abgewiesene Zeilen gehen mit Zeilennummer und Regel an CHROME zurück.
4. **Probelauf:** `sicher.sh -- node scripts/fahrzeuge-generationen-import.mjs <datei> --trocken` zeigt übernommen, ersetzt, nicht zugeordnet.
5. **Lauf** ohne `--trocken` schreibt `content/fahrzeugkatalog.json` atomar (wie heute `:109-111`) und setzt `datenstand`.
6. **Datenbank:** Der Seed-Plan `fahrzeugreihen` bekommt `abgleich` für `generationen` und `suchbegriffe` nach dem vorhandenen Startwert-Mechanismus (`seed.ts:18-25`, Muster Array-Abgleich `seed.ts:664`). Hat das Team eine Generation im Admin geändert, bleibt seine Fassung.
7. Kennungen: Der Import vergibt `kennung` einmal und ordnet Zeilen späterer Lose über `katalog_id` und `kennung` oder `generation` zu.

### 8.3 Versionen
- Jede Änderung im Admin als Payload-Version (3.6 Punkt 5).
- Jeder Import trägt `datenstand` (Los und Datum).
- Der Katalog liegt in Git; ein Import ist ein eigener Commit mit Paketkennung durch den Orchestrator (G2).

### 8.4 Jährliche Aktualisierung

| Wann | Was | Wie |
|---|---|---|
| jährlich nach Veröffentlichung FZ 12 (2026: 27.4.) | neuer Bestand, neue Reihen | KBA-Datei laden (Mensch oder CHROME; kba.de verlangt laut robots.txt 30 s Abstand, belegt in der Quellenprüfung), SHA-256 in `QUELLEN.md`, `scripts/fahrzeuge-import.mjs --trocken`, dann Lauf |
| jährlich nach FZ 2 (2026: 30.7.) | Handelsnamen, Krafträder, seltene Marken | `scripts/fahrzeuge-import-fz2.mjs --trocken`, dann Lauf; Generationen bleiben erhalten (`fahrzeuge-import-fz2.mjs:1018`) |
| monatlich | FZ 10 Neuzulassungen nach Reihen | neue Reihen in ein Los „N“ für CHROME aufnehmen |
| nach jedem Lauf | Abdeckung, Index-Größe, Testliste | Bericht an den Orchestrator |

Termine aus `QUELLEN.md:9`, `:18`.

---

## 9. Arbeitspakete für CODE und Abnahme

Projektbefehle nur über die Datenweiche: `_werkstatt/ausbau/werkzeuge/sicher.sh -- npm run test:unit`, `sicher.sh -- npm run typecheck`, `sicher.sh -- npm run lint`. Prüfungen werden nie abgeschaltet oder gelockert (G8); wo ein Test fachlich überholt ist, ändert CODE ihn mit Verweis auf die Entscheidung. Vor jedem Next-Code die Doku in `node_modules/next/dist/docs/` lesen (G12).

| AP | Inhalt | Tests | Abnahme |
|---|---|---|---|
| AP-F01 | Entscheidungseintrag in `ENTSCHEIDUNGEN.md` zu diesem Dokument; Branch nach LEITSTAND | | Eintrag vorhanden |
| AP-F02 | Datenmodell additiv: Typen, Felder in `Fahrzeugreihen.ts`, Migration, Versionen | Schematest: alle neuen Felder optional außer `kennung`, `belege`; Migration ohne `DROP`/`ALTER TYPE` | Alter Katalog lädt unverändert; Menge der Reihen-IDs vorher gleich nachher |
| AP-F03 | Prüfskript und erweiterter Import, Seed-Abgleich | Fixture mit den 5 Beispielzeilen aus Dok. 19 (müssen bestehen) und je einer Negativzeile pro Fehlerregel P1 bis P10 und P12 (müssen mit Regelnummer scheitern) sowie je einer Zeile pro Warnfall aus P11 (muss als Warnung erscheinen); zweiter gleicher Lauf ergibt identisches JSON | 100 % der Negativzeilen abgelehnt; Import idempotent; nie `bestaetigt` aus dem Import |
| AP-F04 | FZ-2-Handelsnamen als `suchbegriffe` statt verwerfen (`fahrzeuge-import-fz2.mjs:916-922`); Spalte „Typ-Schl.-Nr.“ prüfen und berichten | angepasster Test `fahrzeuge-import-fz2.test.ts:270` (fachlich: Name bleibt als Suchbegriff) | Bericht an Inhaber (D-FZ-08); setzt die KBA-Datei voraus (L11) |
| AP-F05 | Suche nach S1 bis S8 | Teil A der Testliste vollständig; vorhandene Tests in `fahrzeuge.test.ts` bleiben grün | **Alle 76 Anfragen aus Teil A liefern den erwarteten Treffer unter den ersten 3, die mit „Platz 1“ auf Platz 1** |
| AP-F06 | Index und Route (S9) | Index enthält Generationsfelder nur für sichtbare, geprüfte Generationen | Größe gemessen und berichtet; Budget 100 KB gzip oder Aufteilung je Marke |
| AP-F07 | Suchfeld als Combobox (S7) | Komponententest: Pfeil runter, Pfeil runter, Enter wählt Treffer 2; Escape schließt; `aria-activedescendant` zeigt auf den aktiven Eintrag | `_werkstatt/ausbau/werkzeuge/a11y.mjs --routen /autoschluessel/anfrage --geraet beide`: 0 Verstöße „critical“ und „serious“ |
| AP-F08 | Klickpfad und Baujahr (7.4, 7.5) | Test über den echten Katalog: jede sichtbare Pkw-Reihe ist über Marke → Reihe (höchstens ein Aufklappen) erreichbar; Baujahrliste Golf IV beginnt 1997 trotz `yearFrom` 2003 | **Alle 1.004 Pkw-Reihen im Klickpfad erreichbar; alle 72 Marken gelistet; die 12 häufigsten oben** |
| AP-F09 | „Mein Fahrzeug fehlt“ mit HSN/TSN (7.6) | Feldprüfung HSN genau 4 Ziffern, TSN 3 bis 10 Zeichen; Werte im PDF-Zusammenfassungsblock | Fahrzeugschein-Upload weiter Pflicht (bestehender Test bleibt grün) |
| AP-F10 | Klassen `nutzfahrzeug`, `leichtfahrzeug`, Klassenübergriff in der Suche | Test A71 und A72 auf neues Verhalten fachlich anpassen | nur nach D-FZ-04 |
| AP-F11 | Admin: Spalten, Filter, Rechte für Schlüsseldaten | Zugriffstest: Rolle Team kann `bestaetigt` nicht setzen | |
| AP-F12 | Teil B der Testliste je Los aktivieren | je importiertem Los die passenden B-Zeilen | **Jede aktivierte B-Anfrage liefert ihren Treffer unter den ersten 3** |
| AP-F13 | Quellenvermerk nach 5.2 | vorhandener Test zum Quellenvermerk (`fahrzeug-ziel.test.ts`) | nur nach MA-17 |

Weitere messbare Abnahme:
- Für jede Generation mit Jahren enthält die Baujahrliste genau die Jahre nach 7.5; für Reihen ohne Generation 1950 bis Folgejahr.
- Keine Reihe verliert ihre Kennung; alle Produkt-Relationen bleiben gültig.
- Jede Generation im Katalog hat mindestens einen Beleg mit Adresse und Abrufdatum (Zählung im Prüfbericht = 100 %).
- Anteil der Top-100-Reihen mit mindestens einer Generation mit Startjahr ≥ 90 % nach Welle 1 (Quellenprüfung).

---

## 10. Offene Entscheidungen des Inhabers

Kennungen D-FZ-01 bis D-FZ-14, damit sie nicht mit den Schritt-IDs E-01 bis E-08 der Einrichtung verwechselt werden. Dok. 20 übernimmt sie in die zentrale Liste; D-FZ-08 ist dort **D-KBA**.

| Nr | Frage | Empfehlung | Folge ohne Antwort | Beleg |
|---|---|---|---|---|
| D-FZ-01 · MA-37 | Quelle für Generationen: lizenzierte Datenbank oder freie Erhebung | Freie Erhebung nach Dok. 19 (Wikidata über QLever plus Wikipedia als Beleg); Vertrag nur, wenn die Erhebung nach Welle 1 unter 90 % bleibt | Struktur gebaut, Generationen leer, Baujahr wie bisher | `MENSCHEN.md:47` |
| D-FZ-02 · MA-38 | Klassen und Ersatznachweise für Kleinstfahrzeuge; Baujahr Pflicht bei „nicht gefunden“; Fahrzeugart abfragen | Baujahr Pflicht lassen; im Fehlt-Formular keine eigene Fahrzeugart, weil die Klasse aus dem Einstieg kommt | vorläufige Liste gilt | `MENSCHEN.md:48` |
| D-FZ-03 · MA-43 | neue Marken ohne Preisseite, MINI-Zuordnung, Quellenvermerk | Marken bleiben Anfrage; MINI-Reihen aus FZ 2 („Cooper“, „One“) unter MINI belassen und in der Reihenliste zusammen zeigen | alles auffindbar, nur Anfrage | `MENSCHEN.md:53` |
| D-FZ-04 · MA-55 (3), (4) | Kleinstfahrzeuge ohne Datenquelle; seltene Marken als Marken ohne Reihen | keine Modellliste für E-Scooter, Seniorenmobil, Fahrrad; seltene Marken als Einträge ohne Reihen, die direkt in „Mein Fahrzeug fehlt“ führen; N1-Klasse aus FZ 2.7 bis 2.10 prüfen | Freitext; seltene Marken fehlen | `MENSCHEN.md:65` |
| D-FZ-05 · MA-17 | Nutzung der KBA-Statistik und Wortlaut des Vermerks | Vermerk nach 5.2 anwaltlich prüfen lassen | heutiger Vermerk bleibt | `MENSCHEN.md:27` |
| D-FZ-06 · MA-04 | Bogen KLONBAR: welche Fahrzeuge und Transponder klonbar | Bogen je Top-100-Reihe und Generation ausfüllen, sobald Welle 1 da ist | `klonbar` überall unbekannt, nichts angezeigt | `MENSCHEN.md:14` |
| D-FZ-07 | neue Schlüsselarten `karte`, `digital`, `mechanisch-transponder` | aufnehmen als Anfrage ohne Preis | nur die fünf heutigen Arten | Quellenprüfung; `types.ts:314-319` |
| D-FZ-08 (= D-KBA) | KBA SV 4.2 anfragen (Zustimmung oder Auftrag); Spur FZ 2 „Typ-Schl.-Nr.“ | Anfrage an die Individualstatistik des KBA (Kontaktweg auf kba.de), Ergebnis von AP-F04 abwarten | HSN/TSN nur freiwillige Kundenangabe | Quellenprüfung; Abschnitt 5.3 |
| D-FZ-09 | kommerzielle Fahrzeugdaten (TecDoc, DAT u. a.) ja oder nein | vorerst nein; Angebot nur bei Lücke nach Welle 1 | freie Erhebung | Quellenprüfung |
| D-FZ-10 | eigene Sammlung `fahrzeuggenerationen` später | erst bei Bedarf | Array in `fahrzeugreihen` | 3.6 |
| D-FZ-11 | Darf CHROME QLever nutzen (Wikidata-SPARQL bleibt Menschen vorbehalten) | ja, ≤ 1 Abruf je Sekunde | nur Einzelseiten, viel langsamer | Bestandsanalyse; Quellenprüfung |
| D-FZ-12 · FA-KERN-09 | Paket Kleinstfahrzeuge und Marken A bis Z | nach D-FZ-02, D-FZ-04 freigeben | wartet | `_werkstatt/ausbau/FA-PLAN.md:33` |
| D-FZ-13 | Karosserie als eigener Schritt | nur je Generation auf Wunsch des Inhabers | Schritt entfällt | 7.4 Punkt 5 |
| D-FZ-14 | BMW-Nummernregel (S4) bestätigen | bestätigen | Regel nur mit Marke BMW aktiv, Tests A16 bis A19 gelten trotzdem | S4 |

---

## Prüfliste

- [ ] Ist-Stand mit Belegen `Datei:Zeile` (Abschnitt 2), zwölf Lücken benannt.
- [ ] Ebenen, Kennungsschema mit doppeltem Bindestrich, Feldtabellen für Reihe und Generation mit Typ, Pflicht, Beispiel, Herkunft (3.1 bis 3.4).
- [ ] Schlüsseldaten nur als Kandidat, `bestaetigt` nur durch den Inhaber (3.5).
- [ ] Keine neue Sammlung, nur additive Felder; JSON-Rückfall mit gleicher Struktur (3.6, 3.7).
- [ ] Klassen und Mengengerüst (Abschnitt 4).
- [ ] Quellen mit Einstufung, Namensnennung als Entwurf zur Prüfung, HSN/TSN-Regel (Abschnitt 5).
- [ ] Suchregeln S1 bis S9; 76 Testanfragen Teil A, 25 Teil B mit Beleg (Abschnitt 6).
- [ ] Oberfläche: Einstieg F01 bis F06, Suche, Klickpfad, Baujahrregel, Rückfall mit HSN/TSN, Zustände, Maße 390 px, Kundentexte in Sie-Form (Abschnitt 7).
- [ ] Pflege, Prüfen, Probelauf, Import, Seed-Abgleich, Versionen, Jahreslauf (Abschnitt 8).
- [ ] 13 Arbeitspakete mit Tests und messbarer Abnahme, Datenweiche genannt, G8 eingehalten (Abschnitt 9).
- [ ] 14 offene Entscheidungen mit Empfehlung und Folge (Abschnitt 10).
- [ ] Keine Preise, keine Kundendaten, keine personenbezogenen Daten im Dokument (öffentliches Repository).
