# QUELLEN · Datenquellen, Lizenzen und Lücken (Stand 2026-12-05)

Für jede Quelle: Zweck · Inhalt · Lizenz und Nutzung · Stand · Abruf · Ablage · Lücken. Vertrauliche oder große Rohdateien liegen in `_werkstatt/ausbau/daten/` (nie committet); ins Projekt gelangen nur abgeleitete, lizenzkonforme Auszüge mit Quellenvermerk.

## Fahrzeuge (G-14, G-17, Z-07)

### KBA FZ 12 · Bestand an Pkw nach Segmenten und Modellreihen
- Zweck: Marken und Modellreihen des Katalogs, Gewichtung, Abdeckungsmessung (Z-07).
- Inhalt: Stichtag 1.1.2026, veröffentlicht 27.4.2026, Blatt FZ 12.1 mit 696 Zeilen (Segment, Modellreihe mit Markenpräfix, Anzahl und Anteil 2026 und 2025). Gesamtbestand 49.486.487 Pkw; 649 benannte Reihen = 97,33 %; „SONSTIGE“ 2,66 %. Ausgewiesen ab 1.000 Fahrzeugen.
- Lizenz: KBA-AGB (Stand 9/2022) § 1 Abs. 3: kostenfreie statistische Veröffentlichungen uneingeschränkt nutzbar mit Quellenangabe nach Datenlizenz Deutschland, Namensnennung 2.0. Das Blatt selbst nennt „© Kraftfahrt-Bundesamt, Flensburg“. Pflicht: Quellenvermerk „Quelle: Kraftfahrt-Bundesamt (KBA), FZ 12, Stand 1.1.2026, Datenlizenz Deutschland, Namensnennung, Version 2.0“ auf der Seite des Fahrzeugkatalogs und in content/fahrzeugkatalog.json.
- Abruf: https://www.kba.de/SharedDocs/Downloads/DE/Statistik/Fahrzeuge/FZ12/fz12_2026.xlsx (2026-11-02), SHA-256 08617982a04255cb22a78dceef5655f71f90baf79d90f618d0f6d14608ba1db5, 132.783 Byte.
- Ablage: `_werkstatt/ausbau/daten/kba/fz12_2026.xlsx`, abgeleitet `fz12_2026_modellreihen_abgeleitet.csv` (663 Zeilen, Rang, Kennzeichen 95 %).
- Abdeckung: 348 größte Reihen = 95,004 % (Reserve 1.961 Fahrzeuge), 535 Reihen = 97 %, 26 Marken für 95 %. Ziel des Katalogs: alle 649 benannten Reihen, mindestens die 535 für 97 %.
- Lücken: kein Baujahr, keine Generation, Markennamen als Präfix in Großbuchstaben (Aliasliste nötig: VW → Volkswagen, MERCEDES → Mercedes-Benz, SKODA → Škoda, SSANGYONG → KGM). Wortlaut der Datenlizenz-Seite nicht abgerufen (robots.txt sperrt /DE/Service/).

### KBA FZ 2 · Bestand an Kraftfahrzeugen und Kraftfahrzeuganhängern nach Herstellern und Handelsnamen (FA-KERN-01, A-047)
- Zweck: Fahrzeugklasse Kraftrad (Motorräder, Leichtkrafträder, zugelassene Roller) für den Motorradweg; seltene Automarken und Handelsnamen, die FZ 12 nicht führt.
- Inhalt: Stichtag 1. Januar 2026, veröffentlicht 30. Juli 2026, jährlich. Blätter FZ 2.1 bis 2.4 Pkw, FZ 2.5 und 2.6 Krafträder, FZ 2.7 bis 2.10 Nutzfahrzeuge, FZ 2.11 Anhänger. Genutzt: FZ 2.2 (Pkw nach Herstellern, Handelsnamen und Merkmalen, 16.524 Typzeilen) und FZ 2.6 (Krafträder nach Herstellern, Handelsnamen und Bundesländern, 2.887 Typzeilen, 5.071.468 Krafträder). Die Prüfsummen des KBA je Hersteller und insgesamt gehen beim Einlesen auf.
- Lizenz: Blatt „Impressum“, Zeile „Nutzungsbedingungen“, wörtlich: „© Kraftfahrt-Bundesamt, Flensburg“ und „Datenlizenz Deutschland - Namensnennung - Version 2.0“. Quellenvermerk je Zeile in content/fahrzeugkatalog.json: „Quelle: Kraftfahrt-Bundesamt (KBA), FZ 2, Stand 1.1.2026, © Kraftfahrt-Bundesamt, Flensburg, Datenlizenz Deutschland - Namensnennung - Version 2.0“; sichtbar am Ende der Fahrzeugsuche, der Markenübersicht und des Fahrzeugschritts im Motorradweg.
- Abruf: https://www.kba.de/SharedDocs/Downloads/DE/Statistik/Fahrzeuge/FZ2/fz2_2026.xlsx (Produktseite https://www.kba.de/DE/Statistik/Produktkatalog/produkte/Fahrzeuge/fz2), SHA-256 8dc0b15cfe8a6eed1fb2062b85e0d47141303032c6c8a3ad1e2fe0cfb3bd49a4, 4.680.834 Byte.
- Ablage: `_werkstatt/ausbau/daten/kba/fz2_2026.xlsx` (nicht committet). Übernahme mit `node scripts/fahrzeuge-import-fz2.mjs [--trocken] [--liste]` direkt aus der xlsx-Datei (Bordmittel von Node, keine abgeleitete CSV).
- Lücken: kein Baujahr, keine Generation; Handelsnamen auf 25 Zeichen gekürzt; die Sammelzeilen „SONSTIGE/NICHT GETYPT“ in FZ 2.6 (79 Zeilen, 1.438.872 Krafträder) nennen kein Modell; keine E-Scooter, Mofas mit Versicherungskennzeichen, Seniorenmobile und Fahrräder.

### KBA FZ 2.2 · Motorisierungen je Modellreihe (FA-FAHRZEUGDB, A-089)
- Zweck: genaue Fahrzeugauswahl nach Marke, Modell, Generation, Baujahr und Motorisierung (Leistung, Kraftstoff, Allrad, Cabriolet, Typschlüsselnummer).
- Inhalt: dieselbe Datei wie oben (FZ 2, Stand 1.1.2026, SHA-256 8dc0b15c…). Blatt FZ 2.2, Spalten Hersteller, Handelsname, Typ-Schl.-Nr. (die ersten drei Zeichen von Feld 2.2 des Fahrzeugscheins), kW, Kraftstoffart, Allrad, Aufbauart, Insgesamt. 16.524 Typzeilen; 15.348 Motorisierungen in 966 Reihen des Katalogs (Stand 8.12.2026 nach den FZ-10-Ergänzungen: 15.358 in 969 Reihen; A-119). Die Handelsnamen dienen seit A-119 auch als Suchwörter der Fahrzeugsuche (nur neue Wörter, höchstens 40 je Reihe), zusammen 46,68 Mio. von 49,49 Mio. Pkw.
- Kürzel: Die Datei erklärt die Kraftstoffkürzel nicht, das Methodenpapier des KBA war nicht abrufbar (404). Belegt durch Handelsnamen derselben Datei: E bei „e-tron“, „ELECTRIC“ und Tesla, H bei „TFSIe“ und „hybrid“, G bei „g-tron“, G/B bei bivalenten Gasfahrzeugen; S als „Sonstige“, leer als „ohne Angabe“. Allrad „A“, Aufbauart „C“ = Cabriolet (Kopfzeile der Datei). Ein unbekanntes Kürzel bricht den Import ab.
- Übernahme: `node scripts/fahrzeuge-varianten-import.mjs [--trocken] [--liste]` → `content/fahrzeugvarianten.json` (481 KB, 144 KB gzip; je Reihe Handelsnamen und Varianten [TSN, kW, Kraftstoff, Allrad, Cabriolet, Bestand, Handelsname]).
- Lücken: kein Baujahr je Typschlüssel; die TSN ist nur zusammen mit der HSN eindeutig, die FZ 2.2 nicht nennt (deshalb nur als Filter innerhalb einer Reihe); Zeilen ohne sichere Marke oder Reihe (mehrmarkige Konzerne, Sammelnamen) bleiben ohne Motorisierung und werden mit `--liste` genannt.

### KBA FZ 10 · Neuzulassungen von Pkw nach Marken und Modellreihen (FA-FAHRZEUGDB, A-089)
- Zweck: Marken und Modellreihen, die nach dem Stichtag 1.1.2026 neu auf den Markt kamen und deshalb in FZ 12 und FZ 2 fehlen (Chery, Deepal, Denza, Dongfeng, Fisker, Geely, Jaecoo, Lucid, Maxus, NIO, Omoda, Rolls-Royce, Togg, VinFast, Zeekr und neue Reihen bekannter Marken).
- Inhalt: Berichtszeitraum Oktober 2026, veröffentlicht 6. November 2026, Blatt FZ 10.1 (Marke, Modellreihe, Neuzulassungen im Monat und Januar bis Oktober). 483 Zeilen; übernommen 73 neue Reihen. „SONSTIGE“ (48 Zeilen) und Lkw-Baureihen in der Pkw-Statistik (DAF XF, Iveco Eurocargo und Stralis, MAN TGL bis TGX, Mercedes Actros, Arocs, Atego, Unimog, Volvo FH) bleiben draußen.
- Lizenz: Blatt „Impressum“ wörtlich „© Kraftfahrt-Bundesamt, Flensburg“ und „Datenlizenz Deutschland - Namensnennung - Version 2.0“. Quellenvermerk je Zeile: „Quelle: Kraftfahrt-Bundesamt (KBA), FZ 10, Neuzulassungen Januar bis Oktober 2026, © Kraftfahrt-Bundesamt, Flensburg, Datenlizenz Deutschland - Namensnennung - Version 2.0“.
- Abruf: https://www.kba.de/SharedDocs/Downloads/DE/Statistik/Fahrzeuge/FZ10/fz10_2026_10.xlsx?__blob=publicationFile&v=3 (2026-12-05; ohne den Zusatz liefert der Server eine HTML-Seite), SHA-256 2c39559bcd928cefb27204e1d20d689da58c3a5c8154bb71856ffdaebcc7bff0, 189.631 Byte.
- Ablage: `_werkstatt/ausbau/daten/kba/fz10_2026_10.xlsx` (nicht committet). Übernahme mit `node scripts/fahrzeuge-import-fz10.mjs [--trocken] [--liste]` nach FZ 12 und FZ 2; ein FZ-12- oder FZ-2-Lauf behält die FZ-10-Zeilen.
- Lücken: Neuzulassungen sind kein Bestand (die Zeilen tragen keinen); keine Motorisierungen, kein Baujahr; Marken mit nur „SONSTIGE“ (JAC) fehlen.

### Wikidata · Generationen mit Bauzeitraum (FA-FAHRZEUGDB, A-089)
- Zweck: Generationen je Modellreihe („Golf VII“, „Passat B8“, „Corsa F“, „Baureihe 205“) mit Bauzeitraum, wo Wikidata ihn nennt.
- Lizenz: strukturierte Daten CC0 1.0; je Generation steht die Kennung des Eintrags als Quelle („Wikidata Q…, CC0 1.0 (Abruf 5.12.2026)“).
- Abruf: Der Endpunkt query.wikidata.org sperrt `/sparql` per robots.txt. Genutzt wurde der öffentliche Wikidata-Spiegel der Universität Freiburg (QLever, https://qlever.dev/api/wikidata; robots.txt ohne Sperre, geprüft 2026-12-05), fünf Abfragen mit 15 Sekunden Abstand (`node scripts/fahrzeuge-wikidata-import.mjs --abruf`, Abfragen im Skript). Rohdaten `_werkstatt/ausbau/daten/wikidata/a.tsv` bis `e.tsv` (nicht committet), SHA-256 a 9942177f…, b 0be19381…, c 3cfa7710…, d 43135c1e…, e 600f1994….
- Übernahme: `node scripts/fahrzeuge-wikidata-import.mjs [--trocken] [--liste]`: 13.883 Automodelle; 602 Generationen für 208 Reihen, 119 davon mit Baujahr (Stand 8.12.2026 im Katalog: 592 Generationen in 206 Reihen; A-119). Nur als Generation, was die Bezeichnung so ausweist und belegt ist (Teil der Modellreihe, Folge aus Vorgänger und Nachfolger, starke Angabe wie Generationswort, Jahr, Code in Klammern); römische Zählung allein nur mit Bauzeit oder in einer Folge. Verworfen: 926 Kandidaten (Ausstattungen, Aufbauten, Rennwagen, Konzepte, eigene Modelle wie „Bronco II“, „Seal 06“, „C4 Picasso“).
- Lücken: Bauzeiträume nur für rund ein Fünftel der Generationen; viele Reihen ohne Generation (dann wählt der Kunde nur das Baujahr); Datumsfelder uneinheitlich (P571/P580, P2669/P582); Marken als Datensatz zu uneinheitlich, deshalb nicht übernommen.

### EEA · CO2-Monitoring Neuzulassungen 2010 bis 2025
- Zweck: Kontrolle von Modellnamen und Zulassungsjahren (kein Bestand, kein Baujahr).
- Lizenz: CC BY 4.0 laut Katalog, mit widersprüchlichem Einschränkungsfeld. Nicht genutzt, solange KBA genügt.

## Transponder (G-18)
- Herstellerseiten von Werkstattgeräten (Silca, Keyline, Abrites, Autel), Fachbetrieb kfz-dietrich.com, ADAC, TI-Datenblatt (erhebung/E1-transponder.md). Nur als Kandidatenliste für den Bogen KLONBAR, nie als Angabe auf der Seite. Lücken: Xhorse und NXP nicht erreichbar, JMA nur Stand 2010.

## Schließtechnik (G-27 bis G-32)
- Herstellerunterlagen ABUS (abus.com per robots.txt gesperrt; nur Suchauszüge und PDF auf c1.abus.com), BKS (bks.de, Produktseiten mit Anmeldung), ASSA ABLOY (dach.assaabloy.com sperrt ClaudeBot), Normenseiten DIN Media, KPK-Verzeichnis (Polizei Niedersachsen, Stand 2025-01), Baunetz Wissen. Einzelheiten in FACHWISSEN.md und den Erhebungen.

## Karte (G-42) · erhebung/E1-karte-video.md
- Zweck: Grenzen der Kreise, Städte und Gemeinden in Hessen für die selbst gehostete Karte mit Listenansicht (E7-OPUS-03).
- Quelle: BKG Verwaltungsgebiete 1:250 000 (VG250), Stand 01.01.2026, jährlich fortgeführt; GeoPackage-ZIP 70.630.747 Byte, SHA-256 6b096eb4862b4eafda9294e425fb5a6d0e7773eb5815a4d4edc78b639ec2728f.
- Inhalt (Eigenauszählung): Hessen mit 21 Landkreisen und 6 kreisfreien Städten (Hanau kreisfrei seit 01.01.2026, GVBl. 2025 Nr. 16), 421 Städte und Gemeinden, 4 gemeindefreie Gebiete; Lahn-Dill-Kreis mit 23 Kommunen (8 Städte, 15 Gemeinden).
- Lizenz: Datenlizenz Deutschland Namensnennung 2.0 (dl-de/by-2-0), geldleistungsfrei. Pflicht bei jeder Wiedergabe: „© BKG (Jahr des letzten Datenbezugs) dl-de/by-2-0, Datenquellen: https://sgx.geodatenzentrum.de/web_public/gdz/datenquellen/datenquellen_vg_nuts.pdf“, Links auf https://www.bkg.bund.de und https://www.govdata.de/dl-de/by-2-0, dazu ein Veränderungshinweis (Wortlaut noch nicht abgerufen).
- Ablage: `_werkstatt/ausbau/daten/geo/vg250/` (nicht committet); ins Projekt nur ein vereinfachter Auszug für Hessen mit Quellenvermerk.
- Alternativen: HVBG-Verwaltungsgrenzen (Lizenz-ID nicht belegt), opendata.hessen.de (robots.txt HTTP 403), OpenStreetMap (ODbL: Namensnennung; eigene abgeleitete Grenzdateien lösen die Weitergabepflicht aus). Entscheidung: BKG.
- Lücken: Veränderungshinweis, OSM-Namensnennung im Wortlaut, ältere Gemeindezahlen 422 und 426 aus Suchtreffern (gültig ist 421).

## Orte (FA-PLATTFORM-03, A-051) · erhebung/FA-RECHERCHE-02.md · content/orte/LIZENZ.md

### Destatis · Gemeindeverzeichnis GV-ISys, Jahresausgabe 31.12.2025
- Zweck: Ortsstamm (alle Gemeinden mit Schlüssel, Kreis, Land, Postleitzahl des Verwaltungssitzes, Mittelpunkt, Einwohner).
- Inhalt: Blatt „Onlineprodukt_Gemeinden31122025“, 16.018 Zeilen; Satzart 10 Land (16), 20 Regierungsbezirk (29), 30 Region (12), 40 Kreis (400), 50 Gemeindeverband (4.590), 60 Gemeinde (10.953, davon 202 gemeindefreie Gebiete). Übernommen: 10.751 Gemeinden, 400 Kreise.
- Lizenz: Vermerk im Blatt „Inhalt“: „© Daten (im Auftrag der Herausgebergemeinschaft Statistische Ämter des Bundes und der Länder) Statistisches Bundesamt (Destatis), 2026. Vervielfältigung und Verbreitung, auch auszugsweise, mit Quellenangabe gestattet.“ Quellenangabe auf Seiten: „Statistisches Bundesamt (Destatis), Gemeindeverzeichnis, Gebietsstand 31.12.2025“.
- Abruf: https://www.destatis.de/DE/Themen/Laender-Regionen/Regionales/Gemeindeverzeichnis/Administrativ/Archiv/GVAuszugJ/31122025_Auszug_GV.html (2026-11-15), 1.867.597 Byte, SHA-256 5bfb8b7a5ce0dc65988ff30b28146ec2f08dd0b29756c9c8c427cbd7baa00e79.
- Ablage: `_werkstatt/ausbau/daten/orte/31122025_Auszug_GV.xlsx` (nicht committet); abgeleitet `content/orte/gemeinden.json`, `kreise.json` mit `node scripts/orte-import.mjs`.
- Lücken: nur die Postleitzahl des Verwaltungssitzes; keine Ortsteile; Koordinaten nach BKG (Zuordnungsstand 31.12.2024), ob dafür ein eigener BKG-Vermerk nötig ist, ist offen.

### GeoNames · Postal Codes DE
- Zweck: Zuordnung aller Postleitzahlen zu Ortsnamen, Kreisen und Koordinaten (Postleitzahl-Abfrage, Entfernungen).
- Inhalt: `DE.txt`, 23.296 Zeilen, 10.815 Postleitzahlen, Kreisschlüssel im Feld admin code3 (alle 400 Kreise des Gemeindeverzeichnisses vorhanden), eine Zeile ohne Kreis (87491 Jungholz).
- Lizenz: laut `readme.txt` Creative Commons Attribution 4.0, Namensnennung mit Link auf www.geonames.org genügt; ohne Gewähr.
- Abruf: Datei DE.zip aus https://download.geonames.org/export/zip/ (2026-11-15), 388.077 Byte, SHA-256 1951e1fd5f577a5d315fbddd490c6b0bec032225eadee86191ed85a9fdfdfc28; `DE.txt` SHA-256 c5fa1e0905bedc2d67724cf142ac7ce8159b69658e419b912088068ff8128ea7.
- Ablage: `_werkstatt/ausbau/daten/orte/geonames/` (nicht committet); abgeleitet `content/orte/postleitzahlen.json`.
- Lücken: kein Gemeindeschlüssel in der Quelle (Zuordnung abgeleitet, 180 Postleitzahlen ohne eindeutige Gemeinde); Großempfänger und Postfächer mit Firmen- und Behördennamen (Zeilen ohne Genauigkeit) entfallen beim Import, übernommen 8.282 Postleitzahlen (Regel in `content/orte/LIZENZ.md`); Aktualisierungstakt von GeoNames nicht belegt.

## Video (G-44) · erhebung/E1-karte-video.md
- Zweck: Anleitungen hinter einer Datenschutz-Fassade (E8-OPUS-03).
- Quellen: Google-Hilfe zum erweiterten Datenschutzmodus (youtube-nocookie.com, B); Google-Dokumentation VideoObject (Pflicht name, thumbnailUrl, uploadDate; empfohlen contentUrl oder embedUrl; seit 24.09.2026 Feld creator, B); § 25 TDDDG nur als Suchtreffer (C).
- Folgen: Zwei-Klick-Lösung, vor dem Klick keine Verbindung zu Google (auch kein Vorschaubild von YouTube, eigenes Bild); CSP braucht `frame-src https://www.youtube-nocookie.com`; Hinweistext als Entwurf zur Prüfung durch den Inhaber (R10).
- Lücken: Speicherung vor dem Klick bei youtube-nocookie.com nicht belegt (Test mit Attrappe vor dem Livegang), Drittlandübermittlung, DSK-Orientierungshilfe nur als Suchtreffer.

## Suche und KI-Antworten (Auftrag 13) · erhebung/E1-lagebild-suche.md
- Zweck: Prüfung des Lagebilds und der Hebel (LAGEBILD.md Abschnitt 8, KANTEN.md).
- Quellen (alle abgerufen 2026-11-03, Herstellerangaben Stufe B): developers.google.com (Ranking-Systeme, KI-Funktionen, KI-Leitfaden, Spam-Richtlinien, Hinweise zu generativer KI, Updates-Seite, Strukturdaten LocalBusiness, Product, Merchant Listings, Video, FAQPage, Favicon, Seitennamen, Robots-Meta-Tag, Steuerung „control what you share“, Blogbeiträge vom 03.06. und 30.10.2026), blogs.bing.com (KI-Leistung in Bing Webmaster Tools, 10.02.2026), indexnow.org (Dokumentation und Teilnehmerliste), web.dev (Schwellen der Core Web Vitals), developer.chrome.com (Speculation Rules), Crawler-Seiten von OpenAI, Anthropic und Perplexity; Messung Vercel zu KI-Crawlern (Dezember 2024, Stufe A).
- Lücken: Bing und llms.txt, offizielle Dokumentation zu Google-Extended, aktuelle Messung der KI-Crawler, Ergebnisbilder für Deutschland.

## Nachfrage (Auftrag 13) · erhebung/E1-nachfrage.md
- Zweck: Suchfamilien, Leitanfragen und Ergebnisbilder (KARTE.md).
- Quellen: Suchauszüge und gelesene Seiten vom 2026-11-03 (Stufe B für Formulierungen, A nur für Preisangaben genannter Anbieter: ADAC, AutoScout24, Allianz Direct, pkw.de, GDV). 73 belegte Adressen.
- Lücken: kein Suchvolumen, keine Suchvorschläge, keine Kartenergebnisse; die Websuche kann US-gewichtet sein. Datenanfrage an den Inhaber: MA-10.

## Wettbewerb (G-31) · erhebung/E1-wettbewerb.md
- Zweck: Struktur, Abläufe, Preise und Preisgründe von vier Anbietern (WETTBEWERB.md).
- Quellen: e-schliessanlage.de, schluessel24.com, schliessanlagen-direkt.de, schliesszylinder-shop.com, gelesen am 2026-11-03; autoschluesselgehaeuse.de nicht lesbar (robots.txt HTTP 503).
- Nutzung: nur als Entscheidungsvorlage, nichts übernehmen (R11); Preise ohne Stand-Datum der Anbieter, Momentaufnahme.

## Versand (G-24, G-25, Z-08) · erhebung/E1-versand.md
- Deutsche Post „Leistungen und Preise“ (Stand 09/2026) und Preisblatt 01/2026: Kompaktbrief 1,10 €, Großbrief 1,80 €, Einschreiben Einwurf 4,15 € im Großbrief (Haftung 20 €), Einschreiben 4,45 € (25 €), Einschreiben Wert 6,25 € (bis 500 €, nur Filiale); DHL Päckchen S 4,19 €, Paket bis 5 kg 7,69 € (500 € Haftung inklusive).
- AGB Internetmarke und Portokasse (Stand 01/2024): Kundensendungen über die eigene Portokasse unzulässig (Ziffer VI 4); gewerbliche Weitergabe vertragswidrig. Folge: Versandmarken für Kunden nur über DHL Retoure mit Geschäftskundenvertrag (Retouren-API v1.1.0, developer.dhl.com); ohne Vertrag Begleitschein, der Kunde frankiert.
- Lücken: Retourenpreise nicht veröffentlicht, Haftung Päckchen und Brief ohne Zusatz offen, GLS und DPD ohne Quelle, Preise 2027 nicht geprüft.
