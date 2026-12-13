# Bericht · Auftrag „Lokal“ (Großstadt-Hubs)

Branch `claude/adoring-feynman-aht8da`. Kein Deploy, kein Livegang; live geht nur der Orchestrator.

## Welle 0 · Pilot Köln (Stand 12.12.2026)

### Was gebaut ist

- `/standorte/koeln` als Hub: Wege mit Abschluss und Nachweis (R13), belegte Gebäudebestände, Kölner
  Anschlussbedingungen der Feuerwehr in beiden öffentlich einsehbaren Fassungen (2010 und 2018) mit Folge für den
  Schließplan, Türregeln aus Landesbauordnung, Sonderbauverordnung, Krankenhausbaurichtlinie und
  Arbeitsstättenverordnung, Denkmalrecht, Versandablauf und Werkstatt mit Luftlinie, Umland nach Kreis, nummerierte
  Quellenliste und Quellenvermerk der Ortsdaten (Destatis, GeoNames mit Lizenz).
- Kopf: H1, Kurzantwort, Angaben (Luftlinie, Postleitzahlen, „Einsätze vor Ort: nicht angeboten“), Inhaltsverzeichnis
  „Auf dieser Seite“, schematische Umlandzeichnung mit Radius und Pfeil zur Werkstatt.
- Prüfung `src/lib/lokal/pruefung.ts`: Belege vollständig und verwendet, Abrufdatum, Sperrwörter (Notdienst, Anfahrt,
  Reaktionszeit, Vorwahl, Floskeln, Gedankenstrich, Ausrufezeichen, Kundenbeziehung, „rund um die Uhr“), Textgleichheit
  zwischen Hubs, Informationsgewinn-Probe mit mindestens drei Punkten.
- Indexierung unverändert über `stadtIndexierbar`. Köln bleibt noindex und außerhalb von Sitemap und Übersicht.

### Indexierbar

Hubs fertig 1, indexierbar 0. ML-001 ist offen; nach AUFTRAG Abschnitt 13 bleiben Stadt-Hubs ohne aktiven Partner
auf noindex. Ein „ja“ wäre eine Regeländerung durch den Inhaber, nicht eine Auslegung.

### Gegenprüfung (unabhängig, Unteragent mit Modell opus, 12.12.2026)

Geprüft gegen R2, R3, R4, R8, R9, R11, R12, R13 und UWG, mit eigenem Abruf der Quellen. Urteil: noch nicht
freigabefähig; als noindex-Pilot nach Behebung von B1 und B2. Alle Befunde sind bearbeitet (Commit L-003):

| Befund | Inhalt | Erledigt |
|---|---|---|
| B1 | Fassung 2018 der Kölner TAB öffentlich, Satz „aktuelle Fassung auf Wunsch“ falsch | beide Fassungen genannt, geltende offen (L-015, ML-004 korrigiert) |
| B2 | Quellenvermerk Destatis und GeoNames fehlt | `Quellenvermerk` unter der Quellenliste, Test |
| W1 | Erreichbarkeit im Werkstattblock | entfernt (L-014), Test |
| W2 | Brotkrume „Einsatzgebiete“, Beschreibung „Mit Kölner Feuerwehr-Schlüsseldepot“ | Brotkrume nur Köln (L-013), Beschreibung „Mit den Kölner Regeln zum …“, Titel „per Versand“ |
| W3 | Zeile Laufkarten (Stand 2010) | entfernt |
| W4 | ArbStättV fehlt, Panikschloss als Vorschrift lesbar | ArbStättV Anhang 2.3 Abs. 2 ergänzt, Panikschloss als „Für die Schließtechnik“ (L-017) |
| W5 | KhBauR 5.5 nur Ausnahme | Grundregel zuerst, dann Satz 5 und Muster-Richtlinie Dezember 1997 |
| W6 | Titel DSchG NRW | Titel wie auf recht.nrw.de |
| W7 | Informationsgewinn-Probe ohne benannte Treffer | neu mit je fünf benannten Adressen |
| W8 | Fachbegriffe ohne Erklärung | Halbzylinder, Generalschlüssel, Übertragungseinrichtung, Aufenthaltsräume, notwendige Flure erklärt; „läuft auf“ ersetzt |
| W9 | Vorschlag zu ML-001 im Widerspruch zu R2 und Abschnitt 13 | Vorschlag jetzt „nein“, Regeländerung nur durch den Inhaber |
| H1–H6 | Wortlaute (bewirtschaftet, VdS, Kartensysteme, § 33 Satz 3, § 36 Abs. 3, § 74 Geltung, § 21 Abs. 4) | übernommen, am Volltext gegengelesen |
| H7 | „Normalfall“ unbelegt | Einleitung ohne diese Aussage |
| H8 | Abholung, „gehen per Post“ | Abholung „in unserer Werkstatt in …“, „kommen per Versand“ |
| H9 | lange Sätze | Schließplan und Depot in kurzen Sätzen |
| H10 | Inhaltsverzeichnis fehlt | „Auf dieser Seite“ (L-016), Test |
| H11 | Titel ohne „per Versand“ | „Köln: Schließanlagen per Versand“ |
| H12 | TAB-Link auf gesperrten Pfad, SBauVO-Stand | Titelseite der ULB, „Fassung gültig ab 15.11.2019“ |
| H13 | Nachträge in den Protokollen | Nachträge in beiden Rechercheprotokollen |
| H14 | Beschriftungen Bonn und Wetzlar dicht | schon in L-002 behoben, im Bild nachgeprüft |
| H15 | alter Köln-Eintrag in den Startwerten | ML-007 an den Orchestrator |

Die Korrekturen habe ich selbst an den Quelltexten geprüft (Kopien der Gegenprüfung, eigener Abruf der Titelseite der
ULB Bonn, der ArbStättV und der robots.txt). Eine zweite Gegenprüfung der Korrekturen hat nicht stattgefunden.

### Abrufe fremder Seiten (G1)

- Verstoß in der ersten Recherche: Die Kölner TAB 2010 wurde über `https://epflicht.ulb.uni-bonn.de/download/pdf/335211`
  geladen. robots.txt der ULB Bonn sperrt `/download/`. Seitdem nicht mehr abgerufen; der Beleg zeigt auf die erlaubte
  Titelseite `/content/titleinfo/335211`.
- din-14675.de: robots.txt sperrt nur `/borlabs-cookie/`, `/tab/` ist erlaubt (Kopfabruf der Fassung 2018).
- gesetze-im-internet.de: robots.txt „Disallow:“ leer, Abruf erlaubt (erst im zweiten Versuch erreichbar).
- Alle Abrufe einzeln mit Pausen, höchstens ein Abruf je Sekunde. Wettbewerberseiten nur als Suchtreffer, nicht abgerufen.

### Gemeinsam genutzte Dateien (additiv oder minimal)

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Eintrag `koeln` (L-001), Titel und Beschreibung angepasst (L-003) | Ortsseite zum Hub |
| `.gitignore` | `/_werkstatt/lokal/daten/` | interne Listen nie ins Repository (G13) |
| `src/lib/orte/abdeckung.test.ts` | Wetzlar über die Adresse statt über die Position | mit Köln sortiert die Liste anders; Prüfung unverändert streng |
| `src/lib/orte/ortsseiten.test.ts` | dasselbe | dasselbe |

Nicht berührt: Sitemap, llms.txt, Navigation, Fußzeile, Kopf, Layout, `globals.css`, `src/lib/data/*`,
Payload-Sammlungen, Migrationen, `src/payload-types.ts`, Rechtstexte, Preise, Firmendaten, Design-Tokens,
`content/**` außer `cities.json`, `_werkstatt/ausbau/**` (onpage-Ausgaben nach dem Lauf mit `git checkout` zurückgesetzt).

### Eigener Bereich

`src/lib/lokal/**`, `src/components/lokal/**`, `src/app/(site)/standorte/[city]/page.tsx` (Hub-Zweig; die bisherige
Ortsseite bleibt für alle anderen Adressen, Wetzlar unverändert) und `hub.test.tsx`, `_werkstatt/lokal/**`.

### Prüfungen (Stand L-003, alle über die Datenweiche)

| Prüfung | Ergebnis |
|---|---|
| `npx tsc --noEmit` | EXIT 0 |
| `npx eslint .` | EXIT 0 |
| `npx vitest run` | EXIT 0, 449 Dateien, 7545 Tests bestanden, 2 übersprungen |
| Hub-Tests (`src/lib/lokal`, `standorte`) | 5 Dateien, 54 Tests |
| `SM24_INDEXIERUNG=an npm run build` | EXIT 0, `/standorte/koeln` und `/standorte/wetzlar` statisch |
| Ausgeliefert | `<meta name="robots" content="noindex, follow">`, Titel „Köln: Schließanlagen per Versand \| SCHLÜSSELMACHER24“ |
| Browser 320, 390, 1440 px | Konsole 0, fremde Abrufe 0, Überlauf 0 px, axe (WCAG 2.0 bis 2.2 AA) 0 Verstöße |
| Tastatur | je 80 Tabs, alle mit sichtbarem Umriss; nach dem Scrollen alle im Bild; bei 390 px 14 Halte teilweise oder ganz unter der globalen Aktionsleiste (auch Wetzlar: 9), ML-009 |
| Forced Colors (390 px) | Konsole 0, lesbar |
| onpage (`--nur /standorte/koeln`) | 1 Seite, Wert 100, rot 0, gelb 0; Titel 547 px, Beschreibung 152 Zeichen, 2227 Wörter |

### Offene Fragen

Siehe `FRAGEN.md`: ML-001 (Freigabe R2), ML-002 (Wellenfolge), ML-003 (Bilder), ML-004 (geltende Fassung der Kölner
TAB), ML-005 (Pflege im Admin), ML-006 (Erreichbarkeitsleiste im Kopf), ML-007 (alter Köln-Eintrag in den
Startwerten), ML-008 (Titel in der Verweisliste), ML-009 (Fokus unter der Aktionsleiste).

## Welle 1 · Düsseldorf, Bonn, Frankfurt am Main, Mainz, Wiesbaden (Stand 12.12.2026)

### Was gebaut ist

Fünf Hubs unter `/standorte/<stadt>`, jeder mit eigener Gliederung, eigenen Abschnitten, eigenen Belegen und eigenem
Strukturdaten-Graphen (L-019, L-020, L-021). Kein Hub verlinkt einen anderen. Der Köln-Pilot ist auf dasselbe
Abschnittsmodell umgestellt.

| Stadt | Abschnitte | Belege | Schwerpunkt | Kopfzeichnung |
|---|---|---|---|---|
| Düsseldorf | 6 | Anschlussbedingungen der Feuerwehr 1.4 (02/2026), Stadtseiten, IT.NRW, DSchG NRW | Schlüsseldepot, elektronische Anlagen, Hotels | keine |
| Bonn | 5 | DSchG NRW (Fassung 01.09.2026), Berlin/Bonn-Gesetz, Auswärtiges Amt, Universität | Zuständigkeit bei Bund, Land, Hochschulen | Umland |
| Frankfurt am Main | 6 | HBO, H-VV TB mit Hochhaus-Richtlinie (Erlass 10.11.2025), HDSchG mit Novelle, Universität, ABG | Abschließen, Hochhaus, Kulturdenkmal | Umland |
| Mainz | 5 | Merkblatt M-20, VV TB RP Anlage 2, Wohnungsmarktbericht 2025 | Brandwarnanlage ohne Depot | keine |
| Wiesbaden | 6 | Stadt Wiesbaden, HDSchG mit Novelle und Synopse, H-VStättR, Statistik, GWW | Gesamtanlagen, Antrag, Versammlungsstätten | Umland |

Neu in der Prüfung (`pruefung.ts`, Test in `pruefung.test.ts`): Ein Verweis auf eine Leistungsseite mit Arbeiten vor
Ort braucht den Hinweis, dass es diese Arbeiten in der Stadt nicht gibt (L-022).

### Indexierbar

Keiner. Der Inhaber will die Seiten in Suchmaschinen (ML-001, Antwort vom 12.12.2026). Die Bedingung schreibt der
Orchestrator (ML-010). Bis dahin noindex, nicht in Sitemap und Übersicht.

### Gegenprüfungen (unabhängig, Unteragent mit Modell opus)

Erste Runde über alle fünf Hubs und Köln, zweite Runde nur über die geänderten Stellen gegen die lokalen Quelltexte.

| Runde | MUSS | SOLL | KANN | Erledigt |
|---|---|---|---|---|
| 1 | Zuständigkeit nach § 38a DSchG NRW fehlte; „vor dem Zylindertausch fragen“ fehlte | Typ A bei aufgeschalteter BMA, Transponder abstimmen, R11-Nähe in Bonn, Düsseldorf, Frankfurt, Wiesbaden; Hochhaus-Richtlinie statt allgemeiner Sonderbauten; § 39 HBO; Titel Bonn und Mainz; „nicht besetzt“ in Mainz; Kundenhinweis bei Zahlen; Verweise auf Seiten mit Arbeiten vor Ort; allgemeine Bestände (R3); HDSchG-Novelle | Rundungen, Beschriftungen | alle MUSS und SOLL; KANN „Alle Einsatzgebiete“ in cities.json bleibt wie bei Köln (L-013) |
| 2 | Frankfurt: Fristen der Novelle als neu dargestellt, obwohl die Fiktion schon gilt; § 39 HBO ohne „innerhalb“ | Hochhaus-Richtlinie im Wortlaut „mechanische Vorrichtungen“, „müssen“, nur Rettungswege und innenliegende Sicherheitstreppenräume; „können Teile sein“; Bonn „in der Regel“, „Eigentümer und Nutzer“; Düsseldorf „zuständige Denkmalbehörde“; Mainz Wohnheime im Wortlaut; Wiesbaden GWW als Eigenangabe | Wortlaut § 18 Abs. 4, Ausnahme nur für Gesamtanlagen, „geplant ab 1. Januar 2027“, Verkündung der Novelle, § 38a-Zeile in Bonn, „verbaut werden können“ | alle MUSS, SOLL und KANN eingearbeitet |

Bestätigt hat die zweite Runde an der Quelle unter anderem: TAB Düsseldorf Seiten 26 bis 28, Beherbergungszahlen,
§§ 21, 38a, 9 DSchG NRW, Berlin/Bonn-Gesetz § 4, UN Campus, 67 von 349 Uni-Gebäuden, HBO §§ 2, 36, 39, 53,
Anhang HE 12, HDSchG 2016 und Novelle, M-20 und VV TB RP Anlage 2, Wohnungsmarktbericht Mainz, Wiesbadener
Antragsunterlagen, H-VStättR § 9, GWW. Keine Versprechen zu Arbeiten vor Ort, Fristen oder Genehmigungen, keine
nennenswerten wörtlichen Übernahmen, Stil eingehalten.

### Abrufe fremder Seiten (G1)

Offen benannte Abweichungen der Unteragenten in der Recherche (Modell haiku):

- Bonn: `gesetze-im-internet.de/berlin_bonng/__4.html` einmal abgerufen, obwohl robots.txt in dem Moment nicht lesbar
  war. Später gelesen: „Disallow:“ leer, Abruf erlaubt.
- Frankfurt am Main: `kultur-frankfurt.de` und `frankfurt.de` je einmal abgerufen. Deren robots.txt erlaubt `*`, sperrt
  aber ClaudeBot namentlich. Inhalte von dort sind nicht verwendet.
- Mainz: drei Merkblatt-Adressen aus Suchtreffern abgerufen, obwohl die Vorgabe „Treffer nicht abrufen“ lautete.
  Antwort 404, nichts verwendet.

Eigene Abrufe dieser Sitzung: robots.txt jeweils vorher gelesen (wirtschaft.hessen.de `/sites/` erlaubt,
wissenschaft.hessen.de `*` erlaubt, mainz.de Downloads erlaubt), je ein Abruf mit mindestens 1,5 s Pause. Für Welle 2
ist die robots-Regel im Auftrag an die Unteragenten verschärft: Eine namentliche Sperre für Claude-Agenten gilt wie
eine Sperre für alle.

### Gemeinsam genutzte Dateien

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Einträge `duesseldorf`, `bonn`, `frankfurt-am-main`, `mainz`, `wiesbaden` | Ortsseiten zu den Hubs (L-001) |

Sonst nichts außerhalb des eigenen Bereichs. Nicht berührt wie in Welle 0, `_werkstatt/ausbau/**` nach onpage mit
`git checkout` zurückgesetzt.

### Eigener Bereich

`src/lib/lokal/**` (neu: `inhalt.ts`, `strukturdaten.ts` mit Test, fünf Stadtmodule; geändert: Typen, Belege,
Prüfung, Köln), `src/components/lokal/hub-seite.tsx`, `_werkstatt/lokal/**`.

### Prüfungen (Endstand Welle 1, alle über die Datenweiche)

| Prüfung | Ergebnis |
|---|---|
| `npx tsc --noEmit` | EXIT 0 |
| `npx eslint .` | EXIT 0 (dazu `freigabe.ts` und Test einzeln, EXIT 0) |
| `npx vitest run` | EXIT 0, 450 Dateien, 7590 Tests bestanden, 2 übersprungen; dazu `freigabe.test.ts` 9 Tests |
| Hub-Tests (`src/lib/lokal`, `src/components/lokal`, `standorte`, `seo-laengen`) | 7 Dateien, 667 Tests |
| `SM24_INDEXIERUNG=an npm run build` | EXIT 0, alle sechs Hubs statisch erzeugt |
| Ausgeliefert | je `noindex, follow`; Titel 31 bis 35 Zeichen plus Marke, alle unter 580 px; Strukturdaten WebPage, City, Legislation, CreativeWork, BreadcrumbList; LocalBusiness nur der globale Eintrag Wetzlar; kein Link auf einen anderen Hub |
| Browser 320, 390, 1440 px | je Hub Konsole 0, fremde Abrufe 0, Überlauf 0 px, axe 0 Verstöße |
| Forced Colors | je Hub Konsole 0 |
| Tastatur | je 80 Tabs; 1440 px nach dem Scrollen alle im Bild; 390 px je 15 Halte teilweise unter der globalen Aktionsleiste (ML-009) |
| onpage (`--nur`) | je 1 Seite, Wert 100, rot 0, gelb 0; Wörter Düsseldorf 1535, Bonn 1169, Frankfurt 1600, Mainz 1263, Wiesbaden 1560 |
| Textgleichheit (Trigramme, ohne Ortsnamen) | höchstens 0,046 (Frankfurt am Main und Wiesbaden, beide mit hessischem Denkmalrecht), Grenze 0,12 |

### Offene Fragen

Neu: ML-010 (Indexierung im Orchestrator, mit `hubBereitschaft`), ML-011 (fehlende Anschlussbedingungen), ML-012
(Leistungsseiten mit Arbeiten vor Ort), ML-013 (hessische Hubs nach dem 1. Januar 2027). ML-001 und ML-002 beantwortet.

## Welle 2 · Berlin, Hamburg, München, Stuttgart, Dortmund (Stand 13.12.2026)

### Was gebaut ist

Fünf Hubs unter `/standorte/<stadt>`, jeder mit eigener Gliederung, eigenen Abschnittstiteln, eigenen Belegen und
eigenem Strukturdaten-Graphen (L-026). Kein Hub verlinkt einen anderen. Gemeinsame Rechtsgrundlagen stehen nur dort,
wo sie für die Stadt etwas Eigenes sagen; Dortmund hat deshalb keinen Denkmalabschnitt.

| Stadt | Abschnitte | Belege | Schwerpunkt | Kopfzeichnung |
|---|---|---|---|---|
| Berlin | 8 | Merkblätter der Berliner Feuerwehr, BauO Bln (Synopse), Landesdenkmalamt, Senatsmitteilung | Berliner Schlüssel, Depot und Schlüsselschrank, Feuerwehrflächen, Dachausbau | keine |
| Hamburg | 7 | Gestaltungsverordnung und Managementplan Speicherstadt, DSchG §§ 9 und 11, Merkblätter 05 und 11, BeVO, SAGA | Welterbe, Fristen am Denkmal, Feuerwehraufzug, Hotelzimmertüren | keine |
| München | 6 | AB-BMA mit Anlagen 7 bis 9, BStättV § 7, BayDSchG Art. 6, Stadtseiten, Drucksache 19/9683 | Transponder im Depot, eigene Feuerwehrschließung, Ensemble | keine |
| Stuttgart | 7 | TAB BMA und Merkblatt Feuerwehrschließungen (2019), Denkmal-Merkblatt, SWSG, Universität | Generalhauptschlüssel im Depot, Hoftor und Zufahrt, Kulturdenkmal | keine |
| Dortmund | 6 | TAB AÜA (07/2025), SBauVO NRW § 27, DOGEWO21, TU Dortmund | Schließungen an der Brandmeldeanlage, Meldepflicht; Stadiontore als Landesrecht am Ende | keine |

Ältere Zahlen stehen nur mit Stichtag und Hinweis (L-029). Nichtamtliche Wiedergaben sind als solche benannt (L-027).
Stuttgarter TAB und Merkblatt widersprechen sich nicht (L-028).

### Indexierbar

Keiner, wie in Welle 1. Die Bedingung schreibt der Orchestrator (ML-010, Liste auf elf Hubs ergänzt).

### Gegenprüfung (unabhängig, Unteragent mit Modell opus)

Die erste Gegenprüfung brach am 12.12.2026 gegen 23 Uhr wegen des Nutzungslimits ab und wurde danach fortgesetzt.
Vorher hatte diese Sitzung alle Aussagen an den lokalen Quelltexten nachgelesen und dabei korrigiert: Berlin § 48
Abs. 6 statt Abs. 5, Hamburg Genehmigungspflicht § 9 und Frist § 11, Studierendenwerk Stuttgart nicht nur für
Stuttgart, Münchner Wohnheimzahlen gegen die Tabelle der Drucksache.

| Stufe | Befunde | Erledigt |
|---|---|---|
| MUSS | Hamburg: Verweis auf Elektronische Zutrittslösungen ohne Satz, dass Montage und Termine vor Ort in Hamburg nicht angeboten werden | eingearbeitet; dieselbe Lücke in Düsseldorf (Welle 1) ebenfalls geschlossen |
| SOLL | Prüfung kannte nur Leistungsseiten unter `/tuer-und-schliesstechnik/`; Hamburg Zwei-Monats-Frist verkürzt (Fiktion, vollständige Unterlagen, Verlängerung, Hemmung durch den Senat) und BeVO ohne § 14; München BStättV ohne Geltungsbereich (mehr als 30 Betten, § 13) und Folge mit angedeuteter Nähe zur Verwaltung; Berlin FSD 3 als Folge jeder Aufschaltung dargestellt, Firmennamen ohne Beleg; Stuttgart „oft“ ohne Beleg, mechanische Schließpflicht nach TAB 5.3.4 fehlte; Dortmund § 27 Abs. 3 SBauVO fehlte, „Stadiontor“ in H1 und Titel ohne Dortmunder Regel; austauschbare Wohnheim-Folgen | alle eingearbeitet: Prüfung um `/elektronische-zutrittsloesungen` verschärft (mit Test), Folgen bei Zahlen sind jetzt freiwillig und stehen nur noch, wo sie an die Zahl gebunden sind (L-030), Stadionabschnitt nachrangig, Titel „Dortmund: Depot und Meldepflicht“ |
| KANN | Berlin „Genehmigung des Bezirks“, Dachausbau-Titel, Stand zweier Belege; Hamburg Herausgeber der Gesetzeswiedergabe, Rauchschutzabschluss erklären, Gestaltungsverordnung als Vorgabe; München „grundsätzlich“, „zusätzliches Aufbewahrungssystem“; Stuttgart Hinweis zur aktuellen Fassung, „Tür verschließen“, Stand Juli 2024; Dortmund Tabellenzeile teilen, Folge als Empfehlung, Seite 17, Beschreibung; Sätze über 30 Wörter; gleiche Sätze über Hubs | alle eingearbeitet, auch die gleichen Sätze in Bonn, Düsseldorf und Mainz (Welle 1); „Alle Einsatzgebiete“ in cities.json bleibt wie bei Köln (L-013) |

Bestätigt hat die Gegenprüfung an der Quelle unter anderem: Museum und Mieterverein zum Berliner Schlüssel,
Anschlussbedingungen, Schlüsselschrank- und Flächenmerkblatt der Berliner Feuerwehr, BauO-Bln-Synopse, Senatsmitteilung;
Gestaltungsverordnung, Managementplan, DSchG HH §§ 9 und 11, Merkblätter 05 und 11, BeVO, SAGA, Studierendenwerk Hamburg;
AB-BMA München mit Anlagen 7 bis 9, BayDSchG Art. 6, Drucksache 19/9683; TAB BMA und Merkblatt Stuttgart,
Denkmal-Merkblatt, SWSG, Universität; TAB AÜA Dortmund, SBauVO § 27, DOGEWO21, TU Dortmund. Keine erfundenen Kunden,
Ortsadressen, Vorwahlen, Notdienst-, Anfahrts- oder Reaktionsangaben, keine Logos, kein LocalBusiness je Stadt, kein FAQ.

### Abrufe fremder Seiten (G1)

Offen benannte Abweichungen der Unteragenten in der Recherche (Modell haiku):

- Berlin: gesetze.berlin.de dreimal versucht; Seiten des Landesdenkmalamts aus Suchtreffern abgerufen; ein HEAD-Abruf
  auf berlin.de/feuerwehr.
- Hamburg: Gestaltungsverordnung und Zuständigkeitsübersicht aus Suchtreffern abgerufen; HBauO zweimal angefragt.
  robots.txt von saga.hamburg, landesrecht-hamburg.de und studierendenwerk-hamburg.de nicht lesbar, dort nichts abgerufen.
- München: muenchenerwohnen.de mit TLS-Fehler, nicht abgerufen.
- Stuttgart: landesrecht-bw.de sperrt alle Abrufe, der Wortlaut des DSchG BW ist deshalb nicht zitiert; die
  FSD-Vereinbarung lieferte 404.
- Dortmund: robots.txt der FH Dortmund erst nach dem Abruf gelesen (erlaubt); rathaus.dortmund.de antwortete mit 401.
- Gegenprüfung: zwei Abrufe auf gesetze-bayern.de (BStättV §§ 1 und 13), robots.txt vorher gelesen („Allow: /“).

### Gemeinsam genutzte Dateien

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Einträge `berlin`, `hamburg`, `muenchen`, `stuttgart`, `dortmund` | Ortsseiten zu den Hubs (L-001) |

Sonst nichts außerhalb des eigenen Bereichs. `_werkstatt/ausbau/**` nach onpage mit `git checkout` zurückgesetzt.

### Eigener Bereich

`src/lib/lokal/staedte/` (fünf neue Module, Verzeichnis; Sätze in Bonn, Düsseldorf und Mainz), `src/lib/lokal/pruefung.ts`
mit Test (Verweisprüfung verschärft), `src/lib/lokal/typen.ts`, `src/lib/lokal/inhalt.ts` und
`src/components/lokal/hub-seite.tsx` (Folge bei Zahlen freiwillig, L-030), `_werkstatt/lokal/**`.

### Prüfungen (Endstand Welle 2 nach Merge mit main und Gegenprüfung, alle über die Datenweiche)

| Prüfung | Ergebnis |
|---|---|
| `npx tsc --noEmit` | EXIT 0 |
| `npx eslint .` | EXIT 0 |
| `npx vitest run` | EXIT 0, 455 Dateien, 7704 Tests bestanden, 2 übersprungen |
| Hub-Tests (`src/lib/lokal`, `src/lib/orte`, `src/components/lokal`, `standorte`, `seo-laengen`, `sitemap-orte`, `waisen`) | 15 Dateien, alle bestanden |
| `SM24_INDEXIERUNG=an npm run build` | EXIT 0, alle elf Hubs statisch erzeugt |
| Ausgeliefert | je `noindex, follow`; Titel 30 bis 35 Zeichen plus Marke, alle unter 580 px; Strukturdaten WebPage, City, CreativeWork, BreadcrumbList, dazu Legislation in Hamburg, München und Dortmund; LocalBusiness nur der globale Eintrag Wetzlar; kein Link auf einen anderen Hub |
| Browser 320, 390, 1440 px | je Hub Konsole 0, fremde Abrufe 0, Überlauf 0 px, 80 Tabs mit sichtbarem Fokus; axe 0 Verstöße außer Stuttgart bei 320 px: `target-size` an der Kopfsuche aus main (ML-015) |
| Forced Colors | je Hub Konsole 0 |
| Tastatur nach dem Scrollen | 1440 px alle Halte im Bild; 390 px einzelne Halte unter der globalen Aktionsleiste (ML-009, wie Welle 1) |
| onpage (`--nur`) | je 1 Seite, Wert 100, rot 0, gelb 0; Wörter Berlin 2076, Hamburg 1943, München 1660, Stuttgart 1664, Dortmund 1303 |
| Textgleichheit (Trigramme, ohne Ortsnamen) | höchstens 0,046 (Frankfurt am Main und Wiesbaden); neue Hubs höchstens 0,029 (Hamburg und München), Grenze 0,12 |

### Offene Fragen

Neu: ML-014 (fehlende TAB BMA Hamburg, Stuttgarter Unterlagen von 2019), ML-015 (Kopfsuche bei 320 px).

## Welle 3 · Dresden, Nürnberg, Leipzig, Essen (Stand 13.12.2026)

### Was gebaut ist

Vier Hubs unter `/standorte/<stadt>`, jeder mit eigener Gliederung, eigenen Abschnittstiteln, eigenen Belegen und eigenem
Strukturdaten-Graphen. Kein Hub verlinkt einen anderen. Bremen ist zurückgestellt, weil die städtischen Quellen nicht
lesbar sind (L-032). Dresden und Leipzig haben keinen Zahlenabschnitt (L-031).

| Stadt | Abschnitte | Belege | Schwerpunkt | Kopfzeichnung |
|---|---|---|---|---|
| Dresden | 7 | TAB der Regionalleitstelle (2022), Formulare Freigabe und Depotvereinbarung, Denkmalseiten und Antragsformular, Satzungen der Denkmalschutzgebiete | Schließung Dresden, Schlüssel im Depot tauschen, acht Denkmalschutzgebiete | keine |
| Nürnberg | 7 | Merkblätter Schlüsselschrank, Absperrungen und Feuerwehraufzüge, Ensemble-Seiten, wbg, Hochschulen | Schließung N1, Sperrpfosten mit Dreikant, Schlüsselschrank, Ensemble | keine |
| Leipzig | 8 | Brandschutzmerkblätter Nr. 2 und Nr. 5, Information Nr. 35, SächsDSchG, Erhaltungssatzungen | Schließung Leipzig, Tandemschließung statt Rohrdepot, abgeschlossene Haustür, Erhaltungsgebiet | keine |
| Essen | 8 | Seiten der Feuerwehr zu Schließsystemen und Formularen, Denkmalseiten, Zollverein, Allbau, Universität | drei Schließgruppen, Berechtigungsschein, Zufahrt ohne Brandmeldeanlage, Zollverein | keine |

### Indexierbar

Keiner, wie in Welle 1 und 2 (ML-001, ML-010).

### Gegenprüfung (unabhängig, Unteragent mit Modell opus)

Geprüft gegen R2, R3, R4, R8, R9, R11, R12, R13 und UWG an den lokalen Quelltexten. Der Prüfer hat keine fremde Seite
abgerufen und für Satzvergleiche eigene Skripte mit `python3 -I` im Notizordner geschrieben.

| Stufe | Befunde | Erledigt |
|---|---|---|
| MUSS | Essen: Zollverein mit falscher Reihenfolge von Schließung, Denkmalschutz und Welterbe; Essen: Folge zur Fluktuation der Allbau mit Schablonensatz | beide eingearbeitet, Daten an der Basis-Information von Zollverein nachgelesen |
| SOLL | Leipzig § 36 SächsBO ohne eigenen Leipziger Bezug; Titel und Beschreibung Essen und Nürnberg; Kurzantwort Nürnberg ohne Sperrpfosten; Leipzig Unterlagen unvollständig; Dresden Vollmacht; Essen Bestellweg und Hinweis; Tandemschließung ohne „unabhängig“; gleiche Funktionssätze über Hubs | alle eingearbeitet; § 36 SächsBO samt Beleg entfernt; gleiche Sätze in Welle 3 und den Entwürfen der Welle 4 umgeschrieben |
| KANN | Dresden Preußisches Viertel, Kosten, Schritt ohne Beleg; Nürnberg Tableau, Depot, „in der Regel“, Einzeldenkmal; Leipzig „können“, Alternativen im Schließplan, „Information Nr. 35“, Laufkartenkästen; Essen Depot; wiederkehrendes Motiv „Zylinder tauschen“; Sätze über 28 Wörter | alle eingearbeitet |
| R8 | Anschlussbedingungen der Feuerwehr als `Legislation` ausgezeichnet | Belegart `dokument`, damit `CreativeWork` (L-034) |
| R9 | Übersicht `/standorte` nannte für jede Stadt ohne Radius „Einsätze vor Ort nach Prüfung“ | Hub-Städte jetzt „Versand, keine Einsätze vor Ort“ (L-035), sichtbar erst mit Indexierung |

Bestätigt hat die Gegenprüfung an den Quellen unter anderem: TAB Dresden und die Formulare zur Schließung Dresden;
Merkblätter der Feuerwehr Nürnberg; Brandschutzmerkblätter Nr. 2 und Nr. 5 der Branddirektion Leipzig; Seiten der
Feuerwehr Essen. Keine erfundenen Kunden, Ortsadressen, Vorwahlen, Notdienst-, Anfahrts- oder Reaktionsangaben, keine
Logos, kein LocalBusiness je Stadt, kein FAQ.

### Abrufe fremder Seiten (G1)

Offen benannte Abweichungen der Unteragenten in der Recherche (Modell haiku):

- Dresden: ein versehentlicher Aufruf von `create_session` mit Platzhalter, abgelehnt, keine Sitzung erzeugt; Startseite
  der TU vor dem Lesen der robots.txt des Hosts mit „www“ geladen (der Host ohne „www“ erlaubt). Crawl-delay 5 von
  dresden.de eingehalten.
- Leipzig: Crawl-delay 5 von www.leipzig.de nicht eingehalten (Abstand 1,5 s, etwa 40 Abrufe); zwei Abrufe über WebFetch
  vor curl; zwei Pfade mit 404. Seit L-033 gilt ein Crawl-delay über einer Sekunde ausdrücklich.
- Nürnberg: vier Abrufe mit 404, je Adresse ein Versuch; die TAB liegt hinter einem Formular und wurde nicht geladen.
- Essen: robots.txt mit 404 als keine Regel gewertet (heute L-033); media.essen.de (403) und whc.unesco.org (gesperrt)
  nicht abgerufen; vier Pfade mit 404.
- Bremen: fast alle Behördenhosts antworten auf robots.txt mit 403, dort nichts abgerufen (L-032).
- Websuche: Die Rechercheagenten liefen in das gemeinsame Suchlimit und haben nicht über Umwege gesucht. Diese Sitzung
  hat vier eigene Websuchen gemacht.

### Gemeinsam genutzte Dateien

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Einträge `dresden`, `nuernberg`, `leipzig`, `essen` | Ortsseiten zu den Hubs (L-001) |

Sonst nichts außerhalb des eigenen Bereichs. `_werkstatt/ausbau/**` nach onpage mit `git checkout` zurückgesetzt.

### Eigener Bereich

`src/lib/lokal/staedte/` (vier neue Module, Verzeichnis), `src/app/(site)/standorte/page.tsx` (Zeile für Hub-Städte,
L-035), `_werkstatt/lokal/**`. Das Prüfskript im Notizordner wartet jetzt das sanfte Scrollen ab, bevor es den Fokus misst.

### Prüfungen (Endstand Welle 3 nach Merge mit main und Gegenprüfung, alle über die Datenweiche)

| Prüfung | Ergebnis |
|---|---|
| `npx tsc --noEmit` | EXIT 0 |
| `npx eslint .` | EXIT 0 |
| `npx vitest run` | EXIT 0, 456 Dateien, 7737 Tests bestanden, 2 übersprungen |
| Hub-Tests | 15 Dateien, 801 Tests bestanden |
| `SM24_INDEXIERUNG=an npm run build` | EXIT 0, alle 15 Hubs statisch erzeugt |
| Ausgeliefert | je `noindex, follow`; Titel 32 bis 33 Zeichen plus Marke, alle unter 580 px; Strukturdaten WebPage, City, CreativeWork, BreadcrumbList, dazu Legislation in Dresden (Satzungen), Nürnberg und Leipzig; LocalBusiness nur der globale Eintrag Wetzlar; kein Link auf einen anderen Hub |
| Browser 320, 390, 1440 px | je Hub Konsole 0, fremde Abrufe 0, Überlauf 0 px, 80 Tabs mit sichtbarem Fokus; axe 0 Verstöße außer Leipzig: `target-size` am Knopf der Kopfsuche, je nach Scrolllage bei 320 oder 390 px (ML-015) |
| Forced Colors | je Hub Konsole 0 |
| onpage (`--nur`) | je 1 Seite, Wert 100, rot 0, gelb 0; Wörter Dresden 2409, Nürnberg 1755, Leipzig 2060, Essen 1609 |
| Textgleichheit (Trigramme, ohne Ortsnamen) | höchstens 0,046 (Frankfurt am Main und Wiesbaden); neue Hubs höchstens 0,015 (Nürnberg und Essen), Grenze 0,12 |
| Gleiche Sätze (Verhältnis ab 0,8, Ortsnamen maskiert) | nur noch kurze Funktionssätze bis 0,85 und der Linktext „Panik- und Fluchttürtechnik“ |

### Offene Fragen

ML-015 ergänzt: Der Befund an der Kopfsuche hängt von der Scrolllage ab. Bei fester Kopfzeile verdeckt sie je nach Lage
auch Links im Fuß; die Hub-Inhalte sind nicht beteiligt.


## Welle 4 · Hannover, Duisburg, Bochum, Wuppertal, Bielefeld (Stand 13.12.2026)

### Was gebaut ist

Fünf Hubs unter `/standorte/<stadt>`, jeder mit eigener Gliederung, eigenen Abschnittstiteln, eigenen Belegen und eigenem
Strukturdaten-Graphen. Kein Hub verlinkt einen anderen. Duisburg und Wuppertal haben keinen Zahlenabschnitt, weil die
Quellen keinen Bestand mit Stichtag hergaben.

| Stadt | Abschnitte | Belege | Schwerpunkt | Kopfzeichnung |
|---|---|---|---|---|
| Hannover | 7 | TAB 2026 mit Anlagen 1 und 2, Denkmalseiten, Erhaltungssatzung, Beteiligungsbericht, Studentenwerk | drei Feuerwehrschließungen, ein Zylinder mit höchstens drei Schlüsseln, Schlüsselschrank, Denkmalgenehmigung | keine |
| Duisburg | 6 | Bedingungen BMA mit FSD 3 (2019), Antrag Profilhalbzylinder, Checkliste, Denkmalseiten, Gestaltungsfibel Bissingheim | Generalschlüssel für Bedienfeld und Anzeigetableau, elektronischer Generalschlüssel, Aufzug, Schrank, Tiefgarage, Bissingheim | keine |
| Bochum | 7 | Anschlussbedingungen 03.2014 und Fassung ab 01.01.2027, Leitfaden Feuerwehrpläne, Denkmalseiten, Satzung Langendreer, VBW, Ruhr-Universität | zwei Fassungen nebeneinander, Schlüsselverwaltung, Absperrungen im Feuerwehrplan, Langendreer | keine |
| Wuppertal | 6 | TAB Rev. 01-2023 mit Anlage 7, Denkmalbereichssatzung Zoo-Viertel, Gestaltungssatzung Cronenberg | elektronische passive Schließsysteme, Schlüsselbunde, Notschlüsselrohr, Zoo-Viertel und Cronenberg | keine |
| Bielefeld | 6 | Anschlussbedingungen BMA 03/2025, Denkmalseite, Antragsformular, Merkblatt Fenster und Türen, Satzungen, BGW, Studierendenwerk | zwei Schlüsselsätze, kein Rohrdepot an der Zufahrt, Feuerwehrschließung, Denkmalantrag mit Beschlägen | keine |

### Indexierbar

Keiner, wie in den Wellen 1 bis 3 (ML-001, ML-010).

### Gegenprüfung (unabhängig, Unteragent mit Modell opus)

Geprüft gegen R2, R3, R4, R8, R9, R11, R12, R13 und UWG an den lokalen Quelltexten.

| Stufe | Befunde | Erledigt |
|---|---|---|
| MUSS | Hannover H1: Zwei-Jahres-Folge im Denkmalabschnitt falsch abgeleitet; Duisburg D1: Kurzantwort nannte nur die Vorrangfahrt und widersprach der eigenen Seite | beide eingearbeitet; H1 ohne Fristsatz, D1 nennt jetzt, was der Generalschlüssel öffnet und was nicht |
| SOLL | Hannover H3 bis H6 (Depot-Halbzylinder beim Anlagentausch, Kurzantwort, „haftet“, Schlüsselschrank-Folge); Duisburg D2 bis D5 (Widersprüche 4.3 gegen A 2.5, A 4.1 gegen Checkliste, A 2.4 gegen Checkliste Nr. 5, Floskel im Lead); Bochum B1, B2 (Beschreibung mit Stand 01.01.2027, Fundstelle § 4 Abs. 2); Wuppertal W1 (Lieferung nur an die Feuerwehr auf Depot, Freischaltelement und Notschlüsselrohr eingegrenzt); Bielefeld BI1, BI2 (Bestellung der Feuerwehrschließung, Auftragslead); Q1 Fachbegriffe | alle eingearbeitet; die Widersprüche der Duisburger Quelle stehen offen auf der Seite |
| KANN | Hannover H2, H8; Duisburg D6, D7; Bochum B3 bis B5; Wuppertal W2; Bielefeld BI3 bis BI8; Q2 Sätze über 28 Wörter | eingearbeitet; Q2 in Welle 4 und Münster vollständig, ältere Hubs mit langen Sätzen bleiben wie in Welle 1 bis 3 angenommen |
| offen | BI9: Unterschied Rohrdepot und Depot an der Zufahrt nur knapp erklärt, Herkunft der Halbzylinder nicht aufgenommen | bewusst knapp gelassen, die Quelle nennt keinen Bezugsweg |
| Hinweis | H7: Entwurf zur Änderung des NDSchG (Landtag Drs. 19/11397, 19/11398), kein Inkrafttreten gefunden | kein Hub-Satz betroffen; vor einer Freigabe Hannovers erneut prüfen |
| Hinweis | BI10: robots.txt des Studierendenwerks Bielefeld antwortet mit 404 | nach L-033 keine Regel, Beleg bleibt |
| Hinweis | Q4: DSchG NRW ab 01.09.2026 | vom Prüfer an recht.nrw.de nachgelesen; § 9 Abs. 1 bis 3 und § 27 Abs. 3 unverändert, kein Hub-Satz betroffen |

Codeänderung `einsetzen()` in `src/lib/lokal/staedte/index.ts` (Rückfall ohne Werkstattort): vom Prüfer als korrekt
und minimal bestätigt. Alle Stellen mit `{werkstatt}` stehen nach „aus“, „von“ oder „in“.

Der Prüfer hat drei Abrufe gemacht (recht.nrw.de robots.txt, DSchG NRW ab 01.09.2026 mit Weiterleitung) und eine
Websuche zum NDSchG ohne Abruf.

### Abrufe fremder Seiten (G1)

Offen benannte Abweichungen der Unteragenten in der Recherche (Modell haiku):

- Hannover: DSW-Statistik trotz robots-404 abgerufen (heute nach L-033 zulässig); mw.niedersachsen.de wegen 502 nicht
  abgerufen; eine PDF-Adresse von ihk.de lieferte HTML und wurde gelöscht.
- Duisburg: In Runde 1 war die robots.txt von duisburg.de nicht lesbar, deshalb fehlten die Feuerwehrdokumente; in
  Runde 2 nach L-033 abgerufen. www2.duisburg.de (502) blieb gesperrt. Eine Seite der Universität nach gezielter Anfrage
  abgerufen, die zugleich Suchtreffer zu Frage 6 war. Die Stadt nennt für die Denkmalbehörde drei Adressvarianten; auf
  der Seite steht keine davon.
- Bochum: zwei Fehlaufrufe eines Repository-Werkzeugs ohne Datennutzung; geoinfo.bochum.de nicht abgerufen; robots.txt
  von www.bochum.de zweimal gelesen.
- Wuppertal: Suchkontingent voll genutzt (16); zwei Stadtdokumente aus Suchtreffern zu Fragen 3 und 4 abgerufen.
- Bielefeld: Datensatzseite von open-data.bielefeld.de angefragt, obwohl robots.txt nicht erreichbar war (Anfrage
  scheiterte); Geschäftsbericht des Studierendenwerks bei robots-404 abgerufen (heute L-033); eine selbst gebildete
  Adresse auf recht.nrw.de mit 404.

### Gemeinsam genutzte Dateien

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Einträge `hannover`, `duisburg`, `bochum`, `wuppertal`, `bielefeld` | Ortsseiten zu den Hubs (L-001) |

Sonst nichts außerhalb des eigenen Bereichs. `_werkstatt/ausbau/**` nach onpage mit `git checkout` zurückgesetzt.

### Eigener Bereich

`src/lib/lokal/staedte/` (fünf neue Module, Verzeichnis, `einsetzen()`), `src/lib/lokal/pruefung.test.ts` (Test für den
Rückfall), `_werkstatt/lokal/**`.

### Prüfungen (Endstand Welle 4, gemeinsam mit Welle 5 nach Merge mit main, alle über die Datenweiche)

| Prüfung | Ergebnis |
|---|---|
| `npx tsc --noEmit` | EXIT 0 |
| `npx eslint .` | EXIT 0 |
| `npx vitest run` | EXIT 0, 463 Dateien, 7822 Tests bestanden, 2 übersprungen |
| Hub-Tests | 15 Dateien, 865 Tests bestanden |
| `SM24_INDEXIERUNG=an npm run build` | EXIT 0, alle Hubs statisch erzeugt |
| Ausgeliefert | je `noindex, follow`; Titel 31 bis 34 Zeichen plus Marke, alle unter 580 px; Beschreibungen 154 bis 158 Zeichen; Strukturdaten WebPage, City, CreativeWork, BreadcrumbList, dazu Legislation in Hannover, Bochum und Wuppertal; kein FAQPage; LocalBusiness nur der globale Eintrag Wetzlar; kein Link auf einen anderen Hub |
| Browser 320, 390, 1440 px | je Hub Konsole 0, fremde Abrufe 0, Überlauf 0 px, 80 Tabs mit sichtbarem Fokus; axe 0 Verstöße außer einmal Duisburg bei 320 px: `target-size` an der Kopfsuche (ML-015), zwei Wiederholungen ohne Befund |
| Forced Colors | je Hub Konsole 0 |
| onpage (`--nur`) | je 1 Seite, Wert 100, rot 0, gelb 0; Wörter Hannover 2041, Duisburg 1986, Bochum 1835, Wuppertal 1951, Bielefeld 1840 |
| Textgleichheit (Trigramme, ohne Ortsnamen) | höchstens 0,046 (Frankfurt am Main und Wiesbaden), Grenze 0,12 |
| Gleiche Sätze (Verhältnis ab 0,75, Ortsnamen maskiert) | ohne Befund außer Linktexten wie „Elektronische Zutrittslösungen“ |

## Welle 5 · Mannheim, Münster, Karlsruhe, Augsburg (Stand 13.12.2026)

### Was gebaut ist

Vier Hubs unter `/standorte/<stadt>`, jeder mit eigener Gliederung, eigenen Abschnittstiteln, eigenen Belegen und eigenem
Strukturdaten-Graphen. Kein Hub verlinkt einen anderen. Mönchengladbach und Gelsenkirchen sind zurückgestellt (L-036,
L-037).

| Stadt | Belege | Schwerpunkt | Kopfzeichnung |
|---|---|---|---|
| Mannheim | TAB BMA 26.02.2024, Merkblatt Steuerbescheinigung, Studierendenwerk, Universität | drei Bunde mit je höchstens drei Schlüsseln, Freigabeantrag vier Wochen vorher, Informationszentrale, Wechsel der Schließanlage, Kulturdenkmal und Steuerbescheinigung | keine |
| Münster | TAB gültig ab 01.05.2026, Merkblatt Feuerwehrschließung, Altstadtsatzung, Erhaltungssatzungen, Universität, Studierendenwerk, Wohn+Stadtbau | Zylinder, die die Feuerwehr stellt, zwei Schlüsselsätze, Merkblatt-Varianten, Schranken, Prinzipalmarkt | keine |
| Karlsruhe | TAB 24.04.2025 mit Anlage 1, Feuerwehrplan-Bestimmungen, Satzungen Durlach und Gutenbergplatz, Jahrbuch, KIT | Sabotagealarm alt und neu, zwei Sätze, Verbindung der Sätze, Umstellschloss, Haustüren in den Satzungen | keine |
| Augsburg | gemeinsame TAB mit vier Landkreisen, Denkmalseite, Bauordnungsamt, Einsatzplan-Richtlinie, Kurzmitteilung 2023 | Schadensverzicht, Schlüsselschalter an Automatiktüren, Innentüren im Einzeldenkmal | keine |

### Indexierbar

Keiner (ML-001, ML-010).

### Gegenprüfung (unabhängig, Unteragent mit Modell opus)

Geprüft gegen R2, R3, R4, R8, R9, R11, R12, R13 und UWG an den lokalen Quelltexten, ohne eigene Abrufe.

| Stufe | Befunde | Erledigt |
|---|---|---|
| MUSS | Mannheim M1: Folge zu den Wohnheimplätzen stützte sich auf ein Sonderjahr und versprach einen einzigen Termin | eingearbeitet; Vorjahr und Neubau stehen im Text, die Folge spricht vom Semesterbeginn im Herbst |
| SOLL | Mannheim M2 (Denkmalabschnitt auf die Steuerbescheinigung begrenzt); Münster MS1 (Rat mit Erstinformationsstelle und allen Sicherungsbereichen), MS2 (Sicherungskarte im Auftrag); Karlsruhe K1 (Tabellen 401 und 403 im Beleg); Augsburg A1 (Schadensverzicht als Formularfeld, nicht als Pflicht ab dem vierten Schlüssel, in Titel, H2 und Beschreibung), A2 (Versicherungshinweis nach dem Formular), A3 (drei Personen oder Bereitschaftstelefon), A4 (Sicherungskarte); Q1 (Sicherungskarte in Kurzantwort und Auftrag) | alle eingearbeitet |
| KANN | M3 bis M6, MS3 bis MS9, K2 bis K7, A5 bis A8, Q2 (Fachbegriffe), Q3 (gleiche Sätze) | eingearbeitet; Q2 in Mannheim mit dem Freischaltelement nachgezogen, das Umstellschloss erklärt die Mannheimer Quelle nicht und bleibt ohne eigene Erklärung |
| offen | M7 und MS10: Zahlen von Studierendenwerk Mannheim (Ende 2023) und Wohn+Stadtbau (2022) sind nicht die neuesten Jahre | bleiben mit ihrem Stichtag stehen, eine neuere lesbare Quelle fehlt |

Q1 gilt ab Welle 5 für jeden neuen Hub (L-041). Die älteren Hubs zeigen den Nachweis über die Komponente „wege“.

### Abrufe fremder Seiten (G1)

Offen benannte Abweichungen der Unteragenten in der Recherche (Modell haiku):

- Münster: robots.txt zweimal gelesen; die Adresse wohn-stadtbau.de wurde geraten.
- Karlsruhe: Wiederholte Abrufe nach 404; robots.txt zweimal gelesen; ein Abruf auf einem Host mit 401 (einmal, ohne
  Datennutzung).
- Augsburg: ein Abruf auf einem Host mit 403 (assets der Universität); die Startseite der Universität vor der Prüfung
  der ClaudeBot-Gruppe abgerufen; www.wassersystem-augsburg.de ohne vorherige robots.txt abgerufen.
- Mönchengladbach: Domain geraten. Gelsenkirchen: zwei PDF aus Suchtreffern zu Frage 6 abgerufen.

Eigene Abrufe dieser Sitzung: zwei Websuchen zu Karlsruhe, robots.txt von aachen.de und chemnitz.de, drei HEAD-Abfragen
auf kiel.de zur Prüfung der Belegadressen.

### Gemeinsam genutzte Dateien

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Einträge `mannheim`, `muenster-nordrhein-westfalen`, `karlsruhe`, `augsburg` | Ortsseiten zu den Hubs (L-001) |

### Prüfungen (Endstand Welle 5, gemeinsam mit Welle 6 nach Merge mit main, alle über die Datenweiche)

| Prüfung | Ergebnis |
|---|---|
| `npx tsc --noEmit` | EXIT 0 |
| `npx eslint .` | EXIT 0 |
| `npx vitest run` | EXIT 0, 467 Dateien, 7855 Tests bestanden, 2 übersprungen |
| Hub-Tests | 15 Dateien, 880 Tests bestanden |
| `SM24_INDEXIERUNG=an npm run build` | EXIT 0, alle Hubs statisch erzeugt |
| Browser 320, 390, 1440 px | je Hub Konsole 0, fremde Abrufe 0, Überlauf 0 px, 80 Tabs mit sichtbarem Fokus; axe 0 Verstöße außer Karlsruhe bei 320 px: `target-size` an der Kopfsuche, in zwei Läufen (ML-015) |
| Forced Colors | je Hub Konsole 0 |
| onpage (`--nur`) | je 1 Seite, Wert 100, rot 0, gelb 0; Wörter im Hauptteil Mannheim 2094, Münster 2320, Karlsruhe 2183, Augsburg 1912 |
| Textgleichheit (Trigramme, ohne Ortsnamen) | höchstens 0,046 (Frankfurt am Main und Wiesbaden), Grenze 0,12 |
| Gleiche Sätze (Verhältnis ab 0,75) | nur kurze Wendungen und Linktexte |

## Wellen 6 bis 8 · Braunschweig, Kiel, Freiburg im Breisgau, Krefeld, Rostock, Oberhausen, Potsdam (Stand 13.12.2026)

### Was gebaut ist

Sieben Hubs unter `/standorte/<stadt>`, jeder mit eigener Gliederung, eigenen Abschnittstiteln, eigenen Belegen und
eigenem Strukturdaten-Graphen. Kein Hub verlinkt einen anderen. Zurückgestellt sind Aachen, Chemnitz, Magdeburg (L-038,
L-039), Halle, Erfurt, Lübeck (L-040), Kassel und Hagen (L-042).

| Stadt | Belege | Schwerpunkt | Kopfzeichnung |
|---|---|---|---|
| Braunschweig | TAB BMA 30.04.2026, Denkmalantrag der Stadt, Nibelungen-Wohnbau, Studentenwerk | Weg des Feuerwehrzylinders, FSD 3 und Freischaltelement, Tausch der Objektschlüssel, Denkmalantrag mit Pflichtanlagen | keine |
| Kiel | Anschlussbedingungen BMA März 2025, Denkmalunterlagen der Stadt, Beteiligungsbericht 2024, DSW 2026 | Generalschlüssel im Depot, Betreibertür am FIBS, Schranke und Poller, Rückbau, Kulturdenkmal mit Detailzeichnung | keine |
| Freiburg im Breisgau | TAB BMA mit Anlagen, Gesamtanlagensatzung, Flächenpapier, Studierendenwerk | Depotklassen, Leitersicherung, mechatronische Zylinder im Depot, Gesamtanlage Altstadt | keine |
| Krefeld | Gestaltungssatzung Uerdingen 2023, Denkmalbereich Linn, Ortsrecht 6.90 und 6.91, Wohnstätte 2025, DSW 2026 | Türblatt, Lichteinschnitt und Tor als Tabelle, Erlaubnis und Zuständigkeit, Mieterwechsel; ohne Feuerwehrteil (L-042) | keine |
| Rostock | Anschlussbedingungen BMA Juli 2026, Denkmalseiten der Stadt, WIRO 2024, Universität | Feuerwehrschließung Typ A und B mit Bedarfsbestätigung, FSD 3, Verschluss nach dem Alarm, Schlüsselwechsel nur über das Sachgebiet | keine |
| Oberhausen | Anschlussbedingungen BMA 14.02.2025, Broschüre Feuerwehrpläne 2025, Amtsblatt Nr. 4/2026, NRW.BANK 2025 | Objektschlüssel im Depot, Zylinder der Feuerwehr, Anschaltung, Erhaltungssatzung und vorläufiger Denkmalschutz Dunkelschlag | keine |
| Potsdam | Gestaltungssatzung Babelsberg Nord 2021, Hinweisblatt der Stadt, ProPotsdam 2024 | Haustür und Tor in Holz oder Stahl mit Farbliste, Briefkasten im Zaun, Denkmalerlaubnis, Plattenbauanteil; ohne Feuerwehrteil (L-044) | keine |

### Indexierbar

Keiner (ML-001, ML-010). Die Seiten tragen `noindex`, bis der Inhaber je Stadt freigibt; das ist so gewollt.

### Gegenprüfung (unabhängig, Unteragenten mit Modell opus)

Geprüft gegen R2, R3, R4, R8, R9, R11, R12, R13 und UWG an den lokalen Quelltexten, ohne eigene Abrufe. Drei Läufe:
Braunschweig, Kiel und Freiburg zusammen (37 Befunde), Rostock und Oberhausen zusammen (23 Befunde), Potsdam und Krefeld
zusammen.

| Lauf | Stufe | Befunde | Erledigt |
|---|---|---|---|
| Welle 6 und 7 | SOLL | Braunschweig B1 (Kennzeichnung im FIBS), B4 (Pflichtanlagen im Denkmalantrag), B8 (SEO-Titel), B9 (Fachbegriffe), B12 (austauschbare Folge); Kiel KI4 (Wohnheim-Folge), KI5 (Denkmal-Rat überdehnt), KI8 (Fachbegriffe); Freiburg F1 (mechatronischer Zylinder), F2 (Zylindermaß), F3 (Satzungszitat), F4 (Strukturdatentyp), F5 (Fachbegriffe); G1 (Versandtitel in neun Hubs gleich gebaut) | alle eingearbeitet |
| Welle 6 und 7 | KANN | B2 bis B7, B10, B11, KI1 bis KI3, KI7, KI9 bis KI11, F6 bis F10, G2 bis G4 | eingearbeitet bis auf KI6: Die Kieler Quelle nennt für die Bestellung ausdrücklich den „FSE-Zylinder“, der Hub bleibt beim Wortlaut |
| Welle 6 und 7 | Technik | G3: doppelter React-Schlüssel bei zwei Regeln mit gleicher Fundstelle | Schlüssel aus Fundstelle und Geltung, neue Regel in `pruefung.ts` mit Test |
| Welle 8 | MUSS | RO5: Verweis auf die Zutrittslösungen schloss nur den Anschluss aus, nicht Einrichtung und Montage vor Ort | eingearbeitet |
| Welle 8 | SOLL | RO1 bis RO4, RO6; OB1 (Kosten einseitig), OB2 (vorläufiger Denkmalschutz fehlte), OB3, OB4, OB5 | alle eingearbeitet |
| Welle 8 | KANN | RO7 bis RO11, OB6 bis OB12 | eingearbeitet; Oberhausen behält den SEO-Titel „zwei Depotschlüssel“, weil jede genauere Fassung über 580 px liegt; die Zentralschloss-Folge ist gestrichen |
| Wellen 7 und 8 (Potsdam, Krefeld) | MUSS | PD1: Genehmigungspflicht in Erhaltungs- und Sanierungsgebieten stand im Hinweisblatt nur für Solaranlagen; KR1: der Stadtkern Uerdingen ist selbst Denkmalbereich (§ 4 Abs. 1 der Gestaltungssatzung) | PD1 gestrichen; KR1 als belegter Absatz und in der Zuständigkeit |
| Wellen 7 und 8 (Potsdam, Krefeld) | SOLL | PD2 bis PD5, PD8 (Pufferzone, Fluktuation, Denkmal-Folge zu eng, Vorgärten und Zaunverbote, Fachbegriffe); KR2 bis KR5, KR9 (Linn räumlich, Herkunft der Satzung von 1986, Abweichung nach § 69 BauO NRW, Ersatzzylinder in Zentralschlossanlagen, Fachbegriffe); PK1 gleiche Gliederung beider Hubs | alle eingearbeitet: BbgDSchG eigener Beleg nach eigenem Abruf, Potsdam beginnt mit dem Denkmalrecht und hat ein neues H1, Krefeld hat Linn als eigenen Abschnitt, der Feuerwehrhinweis steht in Potsdam am Ende; die Ersatzzylinder-Frage geht als ML-016 an den Inhaber |
| Wellen 7 und 8 (Potsdam, Krefeld) | KANN | PD6, PD7, KR6 bis KR8, KR10, KR11; PK2 gleiche Sätze über Hubs | eingearbeitet, auch Kurzantwort, Auftrags-Lead und localIntro beider Städte neu formuliert; PK3 (Leads ohne Belegnummer) und PK4 (Gebiet nicht sichtbar, „in“ im Rückverweis) sind systemisch und bleiben für die Freigabeprüfung offen; „Alle Einsatzgebiete“ in cities.json bleibt (L-004, auf den Hubs nicht angezeigt) |

G4 (Methode): Die zweite Leitanfrage der Informationsgewinn-Probe war bisher eine Reihe von Fachwörtern. Das ist eine
bekannte Schwäche der Proben bis Welle 8 und steht in jedem Protokoll. Ab Welle 9 lautet die zweite Anfrage wie eine
Suche von Laien (Zusatz Welle 9).

### Abrufe fremder Seiten (G1)

Offen benannte Abweichungen der Unteragenten in der Recherche (Modell haiku):

- Braunschweig: Eine Adresse aus einem Suchtreffer lieferte 404, die gültige Fassung kam über die Navigation.
- Kiel: Drei Adressen aus Suchtreffern lieferten Fehlerseiten; die Anschlussbedingungen wurden ohne ein Pfadsegment des
  Links abgerufen; Landesrecht ohne amtliches Portal (Portale gesperrt).
- Rostock: Eine Weiterleitung auf rathaus.rostock.de wurde abgerufen, bevor dessen robots.txt gelesen war; Treffer zu
  Frage 5 abgerufen (erlaubt, aber benannt).
- Oberhausen: Ein Merkblatt aus einer Suche zu Frage 6 abgerufen; robots.txt zweier Hosts zunächst unter demselben
  Dateinamen gespeichert.
- Potsdam: Nach einem Verbindungsabbruch auf potsdam.de im selben Befehl ein weiteres Dokument dieses Hosts abgerufen;
  acht statt sechs Websuchen; Abstand zur ersten Seite auf bravors.brandenburg.de nicht gemessen.
- Krefeld: Sperrseite auf krefeld.de ohne protokollierten Statuscode; robots.txt auf www.wohnstaette-krefeld.de mit 301
  nicht weiter ausgewertet (der Zielhost antwortet mit 404, also keine Regel); eine Adresse auf recht.nrw.de selbst
  gebildet und nicht verwendet.

Eigene Abrufe dieser Sitzung: eine HEAD-Abfrage auf wohnstaette-krefeld.de zur endgültigen Adresse des Jahresberichts. Nach der Gegenprüfung ein Abruf des BbgDSchG auf bravors.brandenburg.de (robots.txt erlaubt, Crawl-delay 20 eingehalten), weil das Gesetz in den lokalen Kopien fehlte.

### Gemeinsam genutzte Dateien

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Einträge `braunschweig`, `kiel`, `freiburg-im-breisgau`, `krefeld`, `rostock`, `oberhausen-nordrhein-westfalen`, `potsdam`; SEO-Titel Braunschweig, Rostock und Potsdam, Einleitung und Beschreibung Potsdam und Krefeld nach Gegenprüfung | Ortsseiten zu den Hubs (L-001) |
| `src/components/lokal/hub-seite.tsx` | Listenschlüssel der Regeln aus Fundstelle und Geltung | doppelter Schlüssel (G3) |
| `src/lib/lokal/pruefung.ts` und Test | Regel: keine zwei Regeln mit gleicher Fundstelle und Geltung in einem Teil | verhindert G3 dauerhaft |
| Versandtitel in Braunschweig, Kiel, Freiburg, Augsburg, Karlsruhe, Münster, Mannheim, Rostock, Oberhausen (eigene Hub-Module) | eigene Überschrift statt „Versand nach <Stadt>“ | G1, L-043 |

### Prüfungen (Endstand Wellen 6 bis 8 nach Merge mit main, alle über die Datenweiche)

| Prüfung | Ergebnis |
|---|---|
| `npx tsc --noEmit` | EXIT 0 |
| `npx eslint .` | EXIT 0 |
| `npx vitest run` | EXIT 0, 472 Dateien, 7922 Tests bestanden, 2 übersprungen |
| Hub-Tests | 15 Dateien, 919 Tests bestanden (nach der Gegenprüfung der Wellen 7 und 8) |
| `SM24_INDEXIERUNG=an npm run build` | EXIT 0, alle Hubs statisch erzeugt |
| Browser 320, 390, 1440 px | je Hub Konsole 0, fremde Abrufe 0, Überlauf 0 px, 80 Tabs mit sichtbarem Fokus, axe 0; einmal Rostock bei 390 px `target-size` an der festen Kopfzeile (`left-0.5`), in der Wiederholung 0 (ML-015) |
| Forced Colors | je Hub Konsole 0 |
| onpage (`--nur`) | je 1 Seite, Wert 100, rot 0, gelb 0; Wörter im Hauptteil Braunschweig 1941, Kiel 2129, Freiburg 2367, Rostock 2101, Oberhausen 2232, Potsdam 1597, Krefeld 1692 |
| Textgleichheit (Trigramme, ohne Ortsnamen) | höchstens 0,046 (Frankfurt am Main und Wiesbaden), Grenze 0,12 |
| Gleiche Sätze (Verhältnis ab 0,75) | nur Linktexte und kurze Einheiten |

## Wellen 9 bis 13 · Saarbrücken, Mülheim an der Ruhr, Hamm, Oldenburg (Oldb), Leverkusen, Osnabrück, Regensburg, Paderborn, Heidelberg, Heilbronn, Pforzheim, Neuss, Göttingen, Wolfsburg (Stand 13.12.2026)

### Was gebaut ist

Vierzehn Hubs unter `/standorte/<stadt>`, jeder mit eigener Gliederung, eigenen Abschnittstiteln, eigenen Belegen und
eigenem Strukturdaten-Graphen. Kein Hub verlinkt einen anderen. Zurückgestellt sind Ludwigshafen am Rhein (L-045),
Herne (L-046), Solingen (L-047), Darmstadt (L-048), Ingolstadt (L-049), Fürth (L-050), Offenbach am Main (L-051),
Würzburg (L-052), Ulm (L-053), Bremerhaven (L-054) und Reutlingen (L-055). Sie stehen in Welle 16 und werden dort mit
neuem Abruf der robots.txt aufgenommen.

| Stadt | Belege | Schwerpunkt | Kopfzeichnung |
|---|---|---|---|
| Saarbrücken | TAB 1.1 vom 19.02.2025 mit Anlage 3 und 6, Gestaltungssatzung St. Arnual 2015, Erhaltungssatzung Eisenbahnstraße | zwei Schlüsselsätze im Depot, Bestellweg der Schließung „Feuerwehr Saarbrücken“, Fristentabelle, Vorgartenzaun und Eingänge | keine |
| Mülheim an der Ruhr | Anschlussbedingungen BMA 05.08.2021 mit Anhang A, Gestaltungsrichtlinie Feuerwehrpläne 01/2022, Listenblatt Mausegattstraße, DSchG NRW, NRW.BANK 2025 | Generalschließanlage nach Vorgabe der Feuerwehr, Transponder im Depot mit Ex-Prüfung, Depotvereinbarung, Eingangstüren im Listenblatt | keine |
| Hamm | Erhaltungs- und Gestaltungssatzungen Heessen 1991, Wiescherhöfen 1989, Herringen (2. Änderung 2007), Denkmalbereich Markgrafenufer 2024, Entwurf Ostring 2025, Entgeltordnung Brandschutz 2016, Masterplan Wohnen 2024 | Haustüren in den Siedlungen als Vergleichstabelle, Denkmalbereiche, Entgelte der Feuerwehr | keine |
| Oldenburg (Oldb) | drei Erhaltungssatzungen 2023 mit Begründungen, Örtliche Bauvorschrift Innenstadt 2016, Denkmalantrag, Statistik 2025, DSW 2026 | Siedlungen der 1920er Jahre, Häusing-Tor und Ladeneingang, Denkmalantrag, Feuerwehrplan | keine |
| Leverkusen | Anschlussbedingungen BMA 01/2023, Infoblatt Feuerwehrschließungen 12/2022, Entgeltordnung und Gebührensatzung 2022 | Depot Typ 1 und Typ 3 im Vergleich, Generalschlüssel, wer welchen Zylinder schließt, Entgelte und Fehlalarmpauschalen | keine |
| Osnabrück | TAB BMA 01.01.2023, Anforderungen Objektfunk 13.05.2026 | Depotregeln, Code-Karte und Transponder kurz, Geräte ohne Betreiberschlüssel, Widerspruch zur Freigabe des Torzylinders, Abnahme | keine |
| Regensburg | Altstadtschutzsatzung, Einfriedungssatzung, BayDSchG, Leitfaden für Denkmaleigentümer, TAB der Integrierten Leitstelle mit Anlagen, Kostenersatzsatzung | Türen und Tore im Welterbe, Einfriedungen im ganzen Stadtgebiet, Feuerwehrschließung und Hinterlegung im Depot, Entgelte mit Umsatzsteuer | keine |
| Paderborn | Aufschaltbedingungen der Feuerwehren im Kreis Paderborn, Merkblatt FSD Klasse 1, Kostenersatzsatzung, Denkmalbereichssatzung und Gestaltungsfibel Schloß Neuhaus, Aufhebung der Gestaltungssatzung 2025, Geschäftsbericht 2025, Alanbrooke-Quartier | Depot nach Kreisregeln, Schließsysteme, Klasse 1, Denkmalbereich Schloß Neuhaus ohne Gestaltungssatzung, Konversionsquartier | keine |
| Heidelberg | TAB BMA mit Freigabeantrag „Schließung HD“, Kostenersatzsatzung mit Kostenverzeichnis, Gesamtanlagensatzungen Alt Heidelberg und Weststadt, Gestaltungssatzung Handschuhsheim, Denkmalanträge, Jahresabschluss 2025 | Depot mit zwei Generalhauptschlüsseln, Freigabe der Schließung, Gesamtanlagen, Einfriedung in Alt-Heidelberg, Handschuhsheim | keine |
| Heilbronn | Hinweisblatt der Feuerwehr zu Depot Klasse 1, Schlüsselrohr und Feuerwehrschließung ohne BMA, TAB BMA, Beteiligungsbericht 2024 | vier Wege neben dem Dreikant an Hoftor und Schranke, Depot mit zwei oder vier Generalhauptschlüsseln, Schließung „Heilbronn“, Stadtsiedlung | keine |
| Pforzheim | Anschlussbedingungen Enzkreis und Pforzheim mit Depotvereinbarung, Merkblatt Feuerwehr-Schließung, Erhaltungs- und Gestaltungssatzung Wartberg, Innenstadtsatzung, Denkmalantrag, Stadtbau 2023 und Kennzahlen | Zylinder im Eigentum der Brandschutzdienststelle, Schlüsselplombe K1 und Transponder, Holztür am Wartberg, sechs Jahre Wohnungswechsel | keine |
| Neuss | Leitfäden 20.12 und 20.13, Infoblatt 10.19 Schließungen, Geschäftsbericht Bauverein 2024 | Sperren in der Feuerwehrzufahrt, Torschlüssel im Depot Typ 1, Generalschlüssel im Typ 3, Poller und Ketten | keine |
| Göttingen | TAB-BMA mit Freigabevordruck, Depotvereinbarung und Checkliste zur Aufschaltung, Kostensatzung der Feuerwehr, Brandschutzordnung Teil C der Universität | drei Feuerwehrschließungen, Depot und Depotvereinbarung, Transponder, Abnahme, Depot der Universität | keine |
| Wolfsburg | Hinweise der Feuerwehr zu Brandmeldeanlagen und Feuerwehrplänen, Erhaltungssatzungen Fallersleben und Detmerode (Amtsblatt 04/2026), Vordruck erhaltungsrechtliche Genehmigung, Denkmalseite der Stadt | Depot Typ 3 und Typ 1, Bedienfeldzylinder erst nach Freigabe, Türen und Tore in zwei Erhaltungsgebieten, Antrag mit Fotos | keine |

### Indexierbar

Keiner (ML-001, ML-010). Die Seiten tragen `noindex`, bis der Inhaber je Stadt freigibt; das ist so gewollt.

### Gegenprüfung (unabhängig, Unteragenten mit Modell opus)

Geprüft gegen R2, R3, R4, R8, R9, R11, R12, R13 und UWG an den lokalen Quelltexten. Fünf Läufe, je Welle einer.

| Lauf | Stufe | Befunde | Erledigt |
|---|---|---|---|
| Welle 9 | MUSS | HA1: Ausnahme für den Gebäudetyp H in Wiescherhöfen falsch wiedergegeben; HA2: Entwurf Ostring als geltende Regel dargestellt | beide eingearbeitet: Türregel nach § 8 Abs. 6 und 11, Ostring ausdrücklich als Entwurf |
| Welle 9 | SOLL und KANN | SB1 bis SB9, MH1 bis MH12, HA3 bis HA11, UE1 bis UE3 (Kündigung nach Ziffer 24, Erhaltungssatzung IV, Ausgangsstellung, Doppelschließung, Normstände, Fachbegriffe, Satzlängen, Überschriften) | eingearbeitet |
| Welle 10 | MUSS | OL1: Zelle zu den Einfriedungen im Oldenburger Vergleich falsch | eingearbeitet |
| Welle 10 | SOLL und KANN | OL2, OL3 (§ 18, Eingangsziele); LE1 bis LE3 (Entgeltmaßstab, Hubpoller, Fachbegriffe); OS1 bis OS6 (H1, Abnahmetabelle, Generalhauptschlüssel, Freigabe der Bedienfeldzylinder, Folge zum einzigen Schlüssel); Nähe Osnabrück zu Wuppertal | eingearbeitet, dazu die Linkbezeichnung der drei Einträge in `cities.json` |
| Welle 11 | MUSS | RG1: Entgelte der Regensburger Feuerwehr ohne den Zusatz „zuzüglich Umsatzsteuer“ | eingearbeitet |
| Welle 11 | SOLL und KANN | RG2 bis RG4 (Einfriedung, Zylinder, Fachbegriffe); Paderborn (kein „zum Bestellen“ bei Produkten auf Anfrage, Stundensatz je Kraft, Alanbrooke-Wortlaut, Depot-Rat, Aufhebung der Gestaltungssatzung 2025); Heidelberg (zwei Bedeutungen von „Konzessionär“, Depot öffnet nur mit Alarm, Kommandowagen je Stunde); Austauschprobe | eingearbeitet; Wohnheimzahlen ohne Bezug zur Schließtechnik in Paderborn, Heidelberg, Heilbronn und Pforzheim gestrichen |
| Welle 12 | MUSS | HN1: Heilbronn erweckte den Eindruck, wir lieferten die Halbzylinder der Feuerwehrschließung; NE1: Neusser Meta-Beschreibung nannte eine falsche Regel | beide eingearbeitet: Kurzantwort und Titel neu, Feuerwehrzylinder baut die Feuerwehr selbst ein; neue Beschreibung |
| Welle 12 | SOLL und KANN | HN2 bis HN8, PF1 bis PF9, NE2 bis NE6, NE8, ALLE-1 (Fachbegriffe für Laien), ALLE-2 (austauschbare Folgen am Bestand) | eingearbeitet bis auf NE7: Die Prüfung hielt die Wellenangabe im Protokoll für falsch, Neuss gehört aber zu Welle 11 |
| Welle 13 | MUSS | WOB1: Wolfsburg sagte nicht, dass die Zylinder für Bedienfeld und Anzeigetableau die Lieferfirma der Feuerwehr liefert und nicht wir | eingearbeitet im Rat des Abschnitts und im Bestellschritt |
| Welle 13 | SOLL | GOE1 bis GOE5, GOE13, GOE15 (H1 mit missverständlichem „Depotschlüssel“, „Kastenschloss“ ohne Quelle, nur einer von zwei Bezugswegen des Umstellschlosses, Tatsachen und unbelegte Gründe in Folgen, Fachbegriffe, Nähe zu Hannover, Osnabrück, Münster und Freiburg); WOB2 bis WOB5, WOB9, WOB10 (Denkmalgenehmigung, Bußgeld nur bei Abbruch oder Änderung, Antragsvordruck, Zuschussaktion, Fachbegriffe, eigene Folgen) | alle eingearbeitet; zusätzlich selbst gefunden: Die Göttinger Vereinbarung verlangt, das Depot dem Versicherer anzuzeigen, nicht seine Zustimmung |
| Welle 13 | KANN | GOE6 bis GOE12, GOE14, GOE16, WOB6 bis WOB8 | eingearbeitet; GOE14 war durch L-056 schon entschärft, die Brandschutzordnung der Universität ist jetzt ein Dokument |

### Abrufe fremder Seiten (G1)

Offen benannte Abweichungen der Unteragenten in der Recherche (Modell haiku):

- Saarbrücken: zwei Dateien aus Suchtreffern der Frage 6 abgerufen, eine davon verwendet (Anlage 6); Landesrecht nur
  als Suchtreffer, die Portale des Saarlands waren gesperrt.
- Mülheim an der Ruhr: Landesrecht aus dem Nachtrag NRW übernommen, nicht neu geprüft; zwei Feuerwehrdokumente aus
  Suchen zu Frage 1 und 4.
- Hamm: eine Bekanntmachung auf hamm.de ohne www abgerufen, bevor dessen robots.txt gelesen war (sie leitet auf www
  um, dort keine Sperre); TAB-Aussagen nur als Suchtreffer und deshalb nicht im Hub.
- Oldenburg (Oldb): elf von zwölf Suchen; zwei Adressen aus Suchtreffern ohne verwertbare Fassung; Landesrecht aus
  dem Hannover-Protokoll übernommen.
- Leverkusen: Denkmalaussagen nur als Suchtreffer, im Hub nicht verwendet.
- Osnabrück: Verstoß gegen Regel 2. Zwei Dateien von informiert.osnabrueck.de geladen, obwohl dessen robots.txt
  ClaudeBot sperrt; eine Seite des Landesrechts ohne robots-Prüfung. Beides ist nicht ausgewertet und nicht zitiert,
  die Kopien liegen nur im Scratchpad.
- Regensburg: eine nicht einschlägige Gebührensatzung aus einem Suchtreffer abgerufen, nicht ausgewertet.
- Paderborn: eine Seite des Serviceportals aus einem Suchtreffer der Laienfrage abgerufen (A1).
- Neuss: Infoblatt 10.19 aus einem Treffer der Standardsuche abgerufen und verwendet; im Nachtrag über die
  Downloadseite der Feuerwehr bestätigt.
- Pforzheim: Scans der Satzungen als Bild gelesen, weil kein OCR verfügbar war.
- Göttingen: uni-goettingen.de ohne www einmal abgerufen, bevor dessen robots.txt gelesen war (keine Sperre); die
  Seite der Feuerwehr fehlte im ersten Lauf, ein Nachtrag hat sie ergänzt.
- Wolfsburg: zwei Adressen auf wolfsburg.de ohne www abgerufen, bevor dessen robots.txt geprüft war (Weiterleitung auf
  www, dort 404, also keine Regel).
- Reutlingen (zurückgestellt): zwölf statt sechs Websuchen bei gesperrtem Hauptauftritt.
- Bremerhaven (zurückgestellt): Landesrecht von einem privaten Portal, im Hub nicht verwendet.

Eigene Abrufe dieser Sitzung: die Denkmalseite www.wolfsburg.de/bauenwohnen/denkmalschutz, nachdem die robots.txt des
Hosts mit 404 geantwortet hatte (keine Regel). Den Paragrafen 2 der Wartberg-Satzung habe ich am Scan aus der
Recherche selbst nachgelesen.

### Gemeinsam genutzte Dateien

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Einträge `saarbruecken`, `muelheim-an-der-ruhr`, `hamm-nordrhein-westfalen`, `oldenburg-oldb`, `leverkusen`, `osnabrueck`, `regensburg`, `paderborn`, `heidelberg`, `heilbronn`, `pforzheim`, `neuss`, `goettingen`, `wolfsburg`; Beschreibungen und Einleitungen nach den Gegenprüfungen (Neuss NE1, Pforzheim) | Ortsseiten zu den Hubs (L-001) |
| `src/lib/lokal/strukturdaten.ts`, `typen.ts` und Test | Richtlinien der Feuerwehren werden `CreativeWork` statt `Legislation` | L-056, R8 |

### Hinweis zu zwei Commit-Kennungen

Die Commits bbf5c26f (Rechercheprotokolle Welle 12) und b8374a9a (Hub Heidelberg) tragen versehentlich die Kennung
[L-047] statt [L-009]. Inhaltlich gehören sie zu L-009; L-047 betrifft nur Solingen. Die Commits sind veröffentlicht
und bleiben unverändert.

### Prüfungen (Endstand Wellen 9 bis 13 nach Merge mit main, alle über die Datenweiche)

| Prüfung | Ergebnis |
|---|---|
| `npx tsc --noEmit` | EXIT 0 |
| `npx eslint .` | EXIT 0 |
| `npx vitest run` | EXIT 0, 477 Dateien, 8053 Tests bestanden, 2 übersprungen (nach Merge mit main, vor der Einarbeitung Welle 13) |
| Hub-Tests | 15 Dateien, 1021 Tests bestanden (nach der Einarbeitung Welle 13) |
| `SM24_INDEXIERUNG=an npm run build` | EXIT 0, alle Hubs statisch erzeugt |
| Browser 320, 390, 1440 px | Göttingen und Wolfsburg je Konsole 0, fremde Abrufe 0, Überlauf 0 px, 80 Tabs mit sichtbarem Fokus, axe 0; Regensburg bei 320 px einmal `target-size` an der Kopfsuche (`left-0.5`), in der Wiederholung 0 (ML-015); die übrigen Hubs wie in ihren Wellen geprüft |
| Forced Colors | je Hub Konsole 0 |
| onpage (`--nur`) | alle 14 Hubs je 1 Seite, Wert 100, rot 0, gelb 0 |
| Textgleichheit (Trigramme, ohne Ortsnamen) | höchstens 0,046 (Frankfurt am Main und Wiesbaden), Grenze 0,12 |
| Gleiche Sätze (Verhältnis ab 0,75) | nach der Einarbeitung ohne Treffer für Göttingen, Wolfsburg, Heilbronn, Pforzheim und Neuss |


## Welle 14 · Remscheid, Recklinghausen, Bottrop, Erlangen, Koblenz (Stand 13.12.2026)

### Was gebaut ist

Fünf Hubs unter `/standorte/<stadt>`, jeder mit eigener Gliederung, eigenen Abschnittstiteln, eigenen Belegen und
eigenem Strukturdaten-Graphen. Kein Hub verlinkt einen anderen. Damit gab es nach Welle 14 50 Hubs.

| Stadt | Belege | Schwerpunkt | Kopfzeichnung |
|---|---|---|---|
| Remscheid | TAB Brandmeldeanlagen, Hinweise Objektfunk, Gestaltungsrichtlinie Feuerwehrpläne, Leitfaden und Merkblatt Flächen der Feuerwehr, Gestaltungssatzungen Lennep 1982 und Lüttringhausen 2001, Denkmalbereichssatzung Lüttringhausen, Gebührensatzung Brandverhütungsschau 2023, Kostensatzung im Amtsblatt 2023, Beteiligungsbericht 2024 | wer welches Schloss fürs Depot liefert, Sperren an Zufahrten und Tandemschließung, Haustüren und Beschläge in Lennep und Lüttringhausen, Entgelte, Bestand der GEWAG | keine |
| Recklinghausen | Anschlussbedingungen BMA mit Anlage 2, Entgeltordnung Vorbeugender Brandschutz 2025, Satzungen der Zechensiedlungen Dreiecksiedlung, Kolonie, Hibernia, Speckhorn, Altstadt und Suderwich | zwei plombierte Schlüsselsätze, Ablauf der Feuerwehrschließung, Depot-Vereinbarung, Abnahme, Blendrahmentüren und Garagen in den Siedlungen | keine |
| Bottrop | Satzung Siedlung Kleiststraße 2020, Kosten- und Entgeltsatzung der Feuerwehr 2016, Beteiligungsbericht 2025 | Haustür aus Holz nach Zeichnung und RAL-Farbe, Entgelte rund ums Depot, Bestand der GBB | keine |
| Erlangen | Feuerwehrgebührensatzung 2024, Datenschutzhinweise zu Zufahrt und Aufschaltung, Merkblatt FwEr-M02, Brandschutzordnung der Universität 2019, Seite zu den Erhaltungssatzungen, Beteiligungsbericht 2023/2024 | Depotinspektion mit der Feuerwehr an der Innentür, Fluchttüren der Universität, Zugänge und Sperren, Milieuschutz, Bestand der GEWOBAU, Ansprechstellen | keine |
| Koblenz | Merkblatt zum Denkmalrecht 2022, Bebauungsplan 164c (2. Änderung 2019), Gestaltungssatzung Bebauungsplan 39, Gebührensatzung der Feuerwehr mit Tarifanlage 2001, Beteiligungsbericht 2024, Wohnbautätigkeit 2025 | Genehmigung auch für Reparaturen an Haustür und Wohnungseingangstür, verschließbare Müllnischen in Ehrenbreitstein, offene Garagenhöfe, Aufschalten mit Schlüsselkasten, Bestand der Wohnungsbaugesellschaft | keine |

Bewusst weggelassen: die Türöffnungspauschalen der Feuerwehren in Bottrop, Erlangen und Koblenz (Sperrwortprüfung,
wir bieten keine Türöffnung an), der Koblenzer Posten für den Verschluss von Türen nach einem Einbruch (Einsatz vor
Ort) und in Remscheid die Erreichbarkeitsvorgabe der TAB für Betreiber (R9).

### Indexierbar

Keiner (ML-001, ML-010). Die Seiten tragen `noindex`, bis der Inhaber je Stadt freigibt; das ist so gewollt.

### Gegenprüfung (unabhängig, Unteragent mit Modell opus)

Ein Unteragent mit Modell opus hat die fünf Hubs gegen R2, R3, R4, R8, R9, R11, R12, R13 und UWG § 5 geprüft und
dafür die Quellen selbst gelesen. Er fand 2 Befunde der Stufe MUSS, 14 der Stufe SOLL und 21 der Stufe KANN. Ohne
Befund blieben R3, R9, R12, R13, R8 im Code und der Stil.

| Befund | Stufe | Inhalt | Umsetzung |
|---|---|---|---|
| RS1 | MUSS | Kurzantwort Remscheid: „Diese Halbzylinder“ bezog sich auf die Zylinder der Feuerwehr | neu gefasst: Halbzylinder der eigenen Schließung von uns, Feuerwehrzylinder Sache der Feuerwehr |
| KO1 | MUSS | Kasten Koblenz: „Zylinder und Depotschlüssel“ legte Teile der Feuerwehrschließung nahe | Zylinder der Objektschließung und Objektschlüssel fürs Depot; Feuerwehrschließung ausdrücklich ausgenommen |
| RS2 | SOLL | H1 Remscheid ließ offen, wer Feuerwehrzylinder liefert | „Feuerwehrzylinder von der Feuerwehr“ |
| RS3 | SOLL | Erklärung der Tandemschließung als belegte Aussage | Beleg nennt nur den Begriff; Erklärung in die Einschätzung verschoben |
| RS4 | SOLL | Seiten im Beteiligungsbericht | S. 158 bis 160 |
| RS5 | SOLL | Lüttringhausen „ohne Denkmalschutz“, Geltung ohne Instandsetzungen | Wortlaut § 14 Abs. 1 und § 2 übernommen |
| RS6 | SOLL | Einschätzung setzte Profilzylinder voraus und riet zum Wechsel ohne Rückfrage | bedingt gefasst, Rückfrage bei der Denkmalbehörde vor jedem Eingriff |
| RE1 | SOLL | Speckhorn/West als Zechensiedlung, „Vier davon“ nicht prüfbar | drei Zechensiedlungen und Speckhorn/West; H2 „Siedlungen“ |
| RE2 | SOLL | Beschreibung „Feuerwehrzylinder nach Freigabe“ | „nur über die Fachfirma der Feuerwehr“ |
| RE3 | SOLL | „Originalschlüssel“ mehrdeutig | Originalschlüssel der Feuerwehr zum Depotschloss |
| RE4 | SOLL | Halbzylinder im Depot läuft nach Ziffer 14 über die Fachfirma | Regel nach Wortlaut, Rat zur Klärung mit dem Vorbeugenden Brandschutz, H2 Auftrag angepasst |
| BOT1 | SOLL | Bauzeit Kleiststraße | nur 1930er-Jahre |
| ER1 | SOLL | „zwei Erhaltungssatzungen“, daneben gibt es die Burgberg-Satzung | „zwei Milieuschutzsatzungen“ |
| ER2 | SOLL | H1 schrieb eine Regel der Universität der Stadt zu | „an der Universität: Vorgaben in Erlangen“ |
| KO2 | SOLL | Anteil der Stadtteile bezog sich auf 2021 bis 2025 | so benannt |
| KO3 | SOLL | Zwischengesellschaft nicht belegt | „Eigengesellschaft der Stadt Koblenz“ |
| RS7 bis RS11 | KANN | Kasten, Lead Abschnitt 8, Stand von vier Belegen, Garagen und Stellplätze, Einschätzung bedingt, Hinweis zu zwei Abrechnungen, eigene Erläuterung aus belegtem Satz entfernt, Fachdienst Gefahrenvorbeugung ausgeschrieben | umgesetzt; „Doppelbartschloss“ bleibt als Fachbegriff der Quelle |
| RE5, RE6 | KANN | „unter Umständen“, „Nur so“, „unverzüglich“, Hibernia-Farben, Lichtöffnung „zulässig“, Speckhorn nur für genehmigungsbedürftige Bauten | umgesetzt |
| BOT2 | KANN | Bautyp von 1936, „grundlose, vorsätzliche“, Garagen und Stellplätze | umgesetzt |
| ER3 bis ER7 | KANN | vier Ziffern, Kasten als Bedingung, Verweis auf VdS und DIN, Antrag ohne „Eigentümer“, Siegel nur „künftig“, Sachgebiet als Ansprechpartner, Bauabschnitte ohne Ort | umgesetzt |
| KO4 bis KO9 | KANN | Gebiet des Bebauungsplans, Ausnahme der festgesetzten Standorte, „verschließbar“, Einschätzungen bedingt, Einfriedungshöhe, eigener Schlüssel je Garagentor, Beschreibung ohne Genehmigungszusage und mit Tarifjahr, Denkmalzone erklärt | umgesetzt |
| X1 | KANN | Fluktuationsquote unerklärt | in Remscheid, Bottrop, Erlangen und Koblenz je eigener Satz |
| X2 | KANN | fast gleiche Sätze zwischen Remscheid, Bottrop, Erlangen und Heidelberg | je Paar eine Seite umformuliert |

Nach der Einarbeitung: `tsc` EXIT 0, Hub-Tests 15 Dateien mit 1079 Tests bestanden, Gründe- und Satzlängenprüfung ohne
Befund, Prüfung auf gleiche Sätze ohne Treffer für die fünf Hubs bis auf die gleichlautende Linkbeschriftung.

### Abrufe fremder Seiten (G1)

Offen benannte Abweichungen der Unteragenten in der Recherche (Modell haiku):

- Remscheid: die robots.txt von www.remscheid.de und remscheid.de im selben Befehl ohne Pause abgerufen, eine
  Wiederholung am Ende ebenfalls ohne Pause; alle übrigen Abrufe mit 2 Sekunden Pause.
- Recklinghausen: die robots.txt beider Hosts ohne Pause abgerufen; eine falsche Satzungskennung (1979, Entgeltordnung
  für Schulräume) versehentlich geladen, nicht verwendet, Datei entfernt.
- Erlangen: zwei Dokumente von www.doc.zuv.fau.de geladen, bevor die robots.txt dieses Hosts geprüft war; die Prüfung
  danach ergab 404, also keine Regel. erlangen.de verlangt 60 Sekunden Abstand; eingehalten.
- Koblenz: landesrecht.rlp.de war nicht erreichbar und blieb gesperrt. Der Unteragent legte eine Erinnerung als
  geplante Aufgabe an; ich habe sie gelöscht, bevor sie ausgelöst wurde.

Eigene Abrufe dieser Sitzung, jeweils nach erneuter Prüfung der robots.txt:
- Bottrop: Sitemap, Ortsrecht, Kostensatzung der Feuerwehr, Brandverhütungsschausatzung und Beteiligungsbericht 2025
  auf www.bottrop.de, Pause mindestens 1 Sekunde (Nachtrag im Protokoll).
- Erlangen: die deutsche Fassung der Seite zu den Erhaltungssatzungen, 60 Sekunden nach der robots.txt.
- Koblenz: Seite der Eigen- und Beteiligungsgesellschaften und Beteiligungsbericht 2024 auf www.koblenz.de, Pause
  mindestens 2 Sekunden; dazu zwei Websuchen auf koblenz.de.

### Gemeinsam genutzte Dateien

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Einträge `remscheid`, `recklinghausen`, `bottrop`, `erlangen`, `koblenz`; Beschreibung von `bottrop` ohne Türöffnung, von `recklinghausen` und `koblenz` nach der Gegenprüfung (RE2, KO8) | Ortsseiten zu den Hubs (L-001) |

### Prüfungen (Endstand Welle 14 nach Merge mit main, alle über die Datenweiche)

| Prüfung | Ergebnis |
|---|---|
| `npx tsc --noEmit` | EXIT 0 |
| `npx eslint .` | EXIT 0 |
| `npx vitest run` | EXIT 0, 477 Dateien, 8089 Tests bestanden, 2 übersprungen |
| `SM24_INDEXIERUNG=an npm run build` | EXIT 0, alle Hubs statisch erzeugt |
| Browser 320, 390, 1440 px | Remscheid, Recklinghausen, Bottrop, Erlangen, Koblenz, dazu Göttingen und Wolfsburg nach ihren Korrekturen: je Konsole 0, fremde Abrufe 0, Überlauf 0 px, 80 Tabs mit sichtbarem Fokus, axe 0 |
| Forced Colors | je Hub Konsole 0 |
| onpage (`--nur`) | alle sieben Seiten Wert 100, rot 0, gelb 0 |
| Textgleichheit (Trigramme, ohne Ortsnamen) | höchstens 0,046 (Frankfurt am Main und Wiesbaden), Grenze 0,12 |
| Gleiche Sätze (Verhältnis ab 0,75) | ohne Treffer für die fünf neuen Hubs, bis auf die gleichlautende Linkbeschriftung „Panik- und Fluchttürtechnik“ |

## Welle 15 · Jena, Trier, Salzgitter, Siegen, Bergisch Gladbach (Stand 13.12.2026)

### Was gebaut ist

Fünf Hubs unter `/standorte/<stadt>`, jeder mit eigener Gliederung, eigenen Abschnittstiteln, eigenen Belegen und
eigenem Strukturdaten-Graphen. Kein Hub verlinkt einen anderen. Damit gab es nach Welle 15 55 Hubs.

| Stadt | Belege | Schwerpunkt | Kopfzeichnung |
|---|---|---|---|
| Jena | Merkblatt „Flächen für die Feuerwehr“, Antworten zum Denkmalschutz, Prüfbericht mit Lagebericht 2025 der jenawohnen | wo die Feuerwehrschließung an Tor, Schranke und Sperrpfosten sitzt, Schlüsselrohr nur mit Schlüssel der Hausanlage, Erlaubnis für Türen, Zäune und Tore in den Ensembles, Bestand mit Garagen | keine |
| Trier | TAB Brandmeldeanlagen der Integrierten Leitstelle, Informationsblatt Beratungsgebühren, Faltblätter Erhaltungssatzung und Gestaltungssatzung Saarstraße, Gestaltungssatzung Gartenfeld, Gestaltungshandbuch Irrbachquartier, Bautätigkeit 2022 | Generalschlüssel, Transponder und Batterien im Depot, Halbzylinder der Feuerwehrschließung, Außentür an Saarstraße und Südallee, Dachzone und Hecke statt Zaun | keine |
| Salzgitter | TAB Brandmeldeanlagen, Gebührensatzung der Feuerwehr in nicht amtlicher Lesefassung, Seite zum Denkmalschutz, Beteiligungsbericht 2024 | zwei gleiche Objektschlüssel und passive Transponder, Schlösser nur über die Feuerwehr, Abnahme und Schlüsseltausch, Genehmigung vor dem Umbau, Wohnungswechsel der Wohnungsbaugesellschaft | keine |
| Siegen | BauO NRW, Gestaltungssatzungen Ortsmitte Eiserfeld und Hinteres Wenscht, Hinweise zu Feuerwehrplänen, Feuerwehrsatzung, Gebührensatzung Brandverhütungsschau, Bekanntmachung der Innenstadtsatzungen, Beteiligungsbericht 2021 | Haustür, Garagentor und Zaun nach Gestaltungssatzung, Schranke und Tor im Feuerwehrplan, Stundensätze, Bestand der Entwicklungsgesellschaft | keine |
| Bergisch Gladbach | Entgeltordnung der Brandschutzdienststelle, Bedingungen für Gebäudefunkanlagen, Kostenersatzsatzung, Gebührensatzung Brandverhütungsschau, Erhaltungssatzung Gronauer Wald, Fachbeitrag Denkmalschutz, Wohnbaustatistik 2025 | Entgelt fürs Schlüsseleinlegen, Zylinder im Funkbedienfeld erst nach der Abnahme, Genehmigung im Gronauer Wald, Einfamilienhäuser und gleichschließende Zylinder | keine |

Bewusst weggelassen: Türöffnungspauschalen der Feuerwehren (wir bieten keine Türöffnung an, später als L-060
festgehalten) und Firmennamen von Konzessionären und Lieferanten (R12).

### Indexierbar

Keiner (ML-001, ML-010). Die Seiten tragen `noindex`, bis der Inhaber je Stadt freigibt; das ist so gewollt.

### Gegenprüfung (unabhängig, Unteragent mit Modell opus)

Ein Unteragent mit Modell opus hat die fünf Hubs gegen R2, R3, R4, R8, R9, R11, R12, R13 und UWG § 5 geprüft und
dafür die Quellen selbst gelesen. Er fand 1 Befund der Stufe MUSS, 14 der Stufe SOLL und 32 der Stufe KANN.

| Befund | Stufe | Inhalt | Umsetzung |
|---|---|---|---|
| SI1 | MUSS | H1, Kurzantwort und Beschreibung Siegen behaupteten eine Genehmigungspflicht für die Haustür, hergeleitet aus der Bauordnung von 2000 | neu gefasst: die Satzungen regeln das Aussehen; nach der geltenden BauO NRW sind Fenster und Türen verfahrensfrei, die Anforderungen der Satzungen gelten trotzdem (§ 62 Abs. 1 Satz 1 Nr. 11 c, § 60 Abs. 2); Rat zur Rückfrage bei der Bauaufsicht |
| SI2 | SOLL | absolute Negativaussage zu veröffentlichten Vorgaben | „haben wir nicht gefunden“ |
| JE1, JE2 | SOLL | mehrdeutiger Bezug beim Rohrschlüssel, Bestell-Lead gegen die Wegzeile | eindeutig gefasst, Lead an die Wege angeglichen |
| TR1, TR2 | SOLL | Kurzantwort Trier ohne Sicherungskarte, Karte und Batterien verkürzt | neu gefasst |
| TR3, TR4 | SOLL | Rechtsfolge ohne Quelle, „keine Vorgabe“ zu Türen gegen das eigene Handbuch | Rechtsfolge gestrichen, Abschnitt nach Faltblatt und Handbuch neu, Titel „Dachzone, Hecke statt Zaun …“ |
| BG1 | SOLL | Titel „Schlüsseltarif“ | „Entgelt der Feuerwehr fürs Schlüsseleinlegen“, SEO-Titel angepasst |
| BG2 | SOLL | Satz zum Gronauer Wald als Pflicht zur Erteilung lesbar | jede Maßnahme braucht die Genehmigung der Stadt |
| JE3, TR5, SZ1, SI3, BG3 | SOLL | Ortstext in `content/cities.json` ohne Sicherungskarte | Satz zur Sicherungskarte ergänzt, ebenso für Bottrop, Erlangen und Koblenz aus Welle 14 |
| JE4 bis JE10 | KANN | Titel, Zuspitzung, Präzision, Zahlen, Fachbegriffe | umgesetzt; 760 und 143 am Testat nachgelesen, „rund 290“ als gerundete Zahl |
| TR6 bis TR13 | KANN | Verweise, Gebiet, Fundstellen, Kennzeichnung, Fachbegriffe, Rolle des Kaufvertrags, Einheit | umgesetzt, Fundstellen „Teil B, Abschnitt 2.3“ |
| SZ2 bis SZ6 | KANN | zu allgemein, Bezug, Einschränkung, Tabellentitel, Datum | umgesetzt |
| SI4 bis SI8 | KANN | Fundstellen, Wortlaut zu Zäunen, Informationsgewinn, Sicherungskarte im Kasten, Stil | umgesetzt |
| BG4 bis BG7 | KANN | Versagungsgründe, Entgeltordnung, Zeitreihenbruch, Datum | umgesetzt |
| SZ7, SZ8, BG8 | KANN | Host `preview` der Salzgitter-Lesefassung, Depotklassen und Gebäudefunk erklären | nicht umgesetzt: die Datei ist unter www nicht belegt, und die Erklärungen sind im Wortlaut der Quellen nicht geprüft |
| Hinweis | außerhalb | Bottrop leitet die Genehmigung ebenfalls aus einer Satzung ab | nachgeprüft: dort trägt § 172 BauGB über die Erhaltungssatzung; Regel § 2 Abs. 1 ergänzt |

Nach der Einarbeitung: `tsc` EXIT 0, Hub-Tests 15 Dateien mit 1114 Tests bestanden, Gründe- und Satzlängenprüfung ohne
Befund, Prüfung auf gleiche Sätze ohne Treffer bis auf die gleichlautende Linkbeschriftung „Elektronische
Zutrittslösungen“, Textgleichheit höchstens 0,023.

### Abrufe fremder Seiten (G1)

Offen benannte Abweichungen der Unteragenten in der Recherche (Modell haiku):

- Jena: die robots.txt von service.jena.de in einem eigenen Befehl ohne führende Pause; die robots.txt von
  landesrecht.thueringen.de ohne Pause, danach kein Seitenabruf, der Host blieb gesperrt.
- Salzgitter: die robots.txt von www2.salzgitter.de dreimal ohne Pause angefragt, dazu ein Verbindungstest per openssl
  ohne Proxy; dabei floss nur der TLS-Handshake.
- Siegen: alle zwölf Websuchen genutzt; die robots.txt von zv.uni-siegen.de war nicht lesbar, dort nichts geladen.
- Bergisch Gladbach: alle zwölf Websuchen genutzt; bei den ersten Abrufen von rbk-direkt und www.bergischgladbach.de
  lag die Pause nur vor dem ersten Abruf des Hosts.
- Trier: keine Abweichung.

Eigene Abrufe dieser Sitzung, jeweils nach Prüfung der robots.txt (Nachträge in den Protokollen):
- Jena: eine Websuche, dann der Prüfbericht zum Jahresabschluss 2025 der kommunalen Wohnungsgesellschaft aus dem
  Lobbyregister des Bundestags, Pause 2 Sekunden.
- Siegen: Beteiligungsbericht 2021 auf www.siegen.de mit Crawl-delay 3; eine Archivkopie mit Browserprüfung per Skript
  galt als gesperrt und wurde nicht umgangen.
- Bergisch Gladbach: zwei Websuchen, die robots.txt eines Archivs ohne Dokumentabruf und zwei Kopfabfragen mit
  2 Sekunden Pause.
- Gegenprüfung: nur die robots.txt von recht.nrw.de; den Gesetzestext las der Unteragent aus einer vorhandenen Kopie.

### Gemeinsam genutzte Dateien

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Einträge `jena`, `trier`, `salzgitter`, `siegen`, `bergisch-gladbach`; Ortstexte von `bottrop`, `erlangen` und `koblenz` mit Sicherungskarte; Beschreibungen von `siegen` und `trier` nach der Gegenprüfung | Ortsseiten zu den Hubs (L-001), R13 |

### Prüfungen (Endstand Welle 15, alle über die Datenweiche)

| Prüfung | Ergebnis |
|---|---|
| `npx tsc --noEmit` | EXIT 0 |
| `npx eslint .` | EXIT 0 |
| `npx vitest run` | EXIT 0, 477 Dateien, 8125 Tests bestanden |
| `SM24_INDEXIERUNG=an npm run build` | EXIT 0, alle Hubs statisch erzeugt |
| Browser 320, 390, 1440 px | die fünf Hubs nach Neustart des Servers: je Konsole 0, fremde Abrufe 0, Überlauf 0 px, axe 0 |
| onpage (`--nur`) | rot 0, gelb 0 |

## Welle 16 · Ingolstadt, Moers, Kaiserslautern (Stand 13.12.2026)

### Was gebaut ist

Drei Hubs unter `/standorte/<stadt>`, jeder mit eigener Gliederung, eigenen Abschnittstiteln, eigenen Belegen und
eigenem Strukturdaten-Graphen. Kein Hub verlinkt einen anderen. Damit gibt es 58 Hubs.

| Stadt | Belege | Schwerpunkt | Kopfzeichnung |
|---|---|---|---|
| Ingolstadt | Anschaltrichtlinie der Region 10, Kostenersatzsatzung der Feuerwehren 2026, Satzung zu Verkleidung, Verputz und Farbanstrich in der Altstadt, Seite zur Denkmalpflege, Beteiligungsbericht 2026 | höchstens drei Schlüssel im Depot, Schiebetür mit Schlüsselschalter, Bedienfeld mit der Schließung der Feuerwehr, Fehlalarm-Pauschalen seit Januar 2026, Genehmigung schon für den Anstrich, Garagen der GWG | keine |
| Moers | BauO NRW, Anschlussbedingungen Teil A der Stadt und Teil B des Kreises Wesel, Kostenersatzsatzung der Feuerwehr, Satzungen Meerbeck-Hochstraß, Innenstadt und Schmitthenner-Siedlung, Erhaltungssatzung, Denkmalbereiche Altmarkt und An der Linde | zwei Generalschlüssel mit Plombe und eigenem Halbzylinder, Türen und Laufkartenkasten, Freigabe der Feuerwehrschließung, Fehlalarm-Pauschale, moosgrüne Haustür und Garagentor in Meerbeck, Innenstadt und Schmitthenner-Siedlung im Vergleich | keine |
| Kaiserslautern | Beteiligungsbericht 2025, Kostenersatz- und Gebührensatzung der Feuerwehr 2023, Bauinformationsbroschüre, Serviceportal Denkmalschutz, Gestaltungssatzungen 6/25, 6/26 und 6/27 | Bestand, Garagen und Neuvermietungen der Bau AG, Gebühren fürs Aufschalten und die jährliche Prüfung des Schlüsselkastens, Türen im Maß der Nachbarhäuser, Tor mit Abstand zur Straße | keine |

Bewusst weggelassen: die Gebühren der Kaiserslauterer Feuerwehr fürs Öffnen von Türen (nachträglich entfernt und als
L-060 festgehalten), Wohnheimzahlen in Ingolstadt, Firmennamen von Errichtern und Konzessionären (R12).

Zurückgestellt: Gelsenkirchen (L-058), weil www.gelsenkirchen.de je nach Kennung des Abrufs mit 403 antwortet, und
Halle (Saale) (L-059), weil Feuerwehr und Landesrecht gesperrt sind und die lesbaren Quellen keinen eigenständigen
Hub tragen.

### Indexierbar

Keiner (ML-001, ML-010). Die Seiten tragen `noindex`, bis der Inhaber je Stadt freigibt; das ist so gewollt.

### Gegenprüfung (unabhängig, Unteragent mit Modell opus)

Ein Unteragent mit Modell opus hat die drei Hubs gegen R2, R3, R4, R8, R9, R10, R11, R12, R13 und UWG § 5 geprüft und
die Quellen selbst gelesen. Er fand in Ingolstadt 3 Befunde der Stufe MUSS, 7 der Stufe SOLL und 8 der Stufe KANN, in
Moers 4 SOLL und 10 KANN, in Kaiserslautern 5 SOLL und 6 KANN. Ohne Befund blieben Kurzantworten, Stil, SEO-Längen,
R9 mit L-060, R12, R8 und die Ähnlichkeit zu den übrigen Hubs.

| Befund | Stufe | Inhalt | Umsetzung |
|---|---|---|---|
| IN1 | MUSS | Ortstext Ingolstadt ohne Sicherungskarte | ergänzt, Satz mit 33 Wörtern geteilt (IN10) |
| IN2 | MUSS | Genehmigung für Putz und Anstrich aus der Fassadensatzung von 1995 ohne Einordnung als geltendes Recht | Jahr der Satzung in Titel, Lead, Zuständigkeit und Ortstext; neuer Satz: Grundlage Art. 91 BayBO in der Fassung von 1997, Fortgeltung neben der heutigen Bauordnung von uns nicht geprüft |
| IN3 | MUSS | Rat ließ Anhänger entfallen, die Abnahme verlangt sie | nur Farbmarken entfallen; Anhänger und Ring verlangt die Abnahme |
| IN4, IN5 | SOLL | „gelber Anhänger“ im H1, Grenze von drei Schlüsseln ohne die Ausnahme der Richtlinie | „gelb gekennzeichnet“, „in der Regel höchstens drei“; neue Regel zu weiteren Generalhauptschlüsseln in weitläufigen Gebäuden |
| IN6, IN7 | SOLL | Stadt als Akteur der Ausweisung, Prognose als Tatsache im Titel | Passiv wie die Quelle; „in der Prognose für 2026“ |
| IN8, IN9 | SOLL | Folge zur Altstadt ohne Denkmalerlaubnis, Kurzantwort ließ die Karte nur für Nachschlüssel gelten | Erlaubnis bei der Unteren Denkmalschutzbehörde zuerst; „beides nur gegen Vorlage der Sicherungskarte“ |
| IN11 bis IN18 | KANN | Seiten, Anlage I, Heizung als Pflicht, Muster vorlegen, Datum der Satzung, Bezugsweg, Ensemble, Titel der Pauschalen | umgesetzt |
| MO1 | SOLL | Teil A nennt beim Kreis Wesel auch einen Teil C | offen benannt: Teil C nicht gelesen; Titel ohne „welche gelten“ |
| MO2, MO3 | SOLL | Abrechner des Rettungswagens erfunden, Denkmalbereich Altmarkt in Repelen verortet | Gebühr nach der Satzung des Rettungsdienstes; Altmarkt in der Innenstadt |
| MO4 | SOLL | Folge verlangte einen mechanischen Weg, Teil A lässt passive Transponder zu | „der hinterlegte Generalschlüssel muss passen“ |
| MO5 bis MO14 | KANN | Seiten im Amtsblatt, Alter der Ermächtigung, Bezug von „Beides“, Pflichten im Indikativ, Viertelstundentakt und Verwaltungsgebühr, Zuständigkeit für den Antrag, FSD III, Zählung, Schaufenster und Geltungsbereich, Sollvorschrift | umgesetzt |
| KL1, KL2 | SOLL | Gebührenposten als Prüfpraxis, Bedingung „solange aufgeschaltet“ erfunden | Kurzantwort und H1 nennen die Pauschale der Satzung; Bedingung gestrichen |
| KL3, KL4 | SOLL | „kein Dokument“ als Tatsache, „Ihre Gebührensatzung“, Schloss des Kastens als Eigentum der Feuerwehr | „haben wir nicht gefunden“, „Gebührensatzung der Stadt“; Schloss liefern wir nicht, Schließung erfragen |
| KL5 | SOLL | Torregel des Sondergebiets im H1 verallgemeinert | H1 und H2 nennen das Sondergebiet Mannheimer Straße |
| KL6 bis KL11 | KANN | Grundstücksgrenzen, Wortlaut § 5 Abs. 2, Zuschläge, Garagen- und Tiefgaragenplätze, Aufgabengebiet statt Abteilung, Beleg der Denkmalbehörde | umgesetzt |

Nach der Einarbeitung: `tsc` EXIT 0, Hub-Tests 15 Dateien mit 1114 Tests bestanden, Gründe- und Satzlängenprüfung ohne
Befund, Prüfung auf gleiche Sätze ohne Treffer.

### Abrufe fremder Seiten (G1)

Offen benannte Abweichungen der Unteragenten in der Recherche (Modell haiku):

- Kaiserslautern: Behördenseiten aus Treffern von sechs Suchen direkt abgerufen statt über eine eigene gezielte
  Anfrage; die Downloadseite der Feuerwehr wurde nicht gefunden.
- Gelsenkirchen: zusammen mit dem früheren Lauf 13 Websuchen bei gesperrtem Hauptauftritt, Grenze sechs; ein Befehl
  mit einer selbst gebildeten Adresse auf recht.nrw.de lief im Hintergrund und hat womöglich eine Anfrage gesendet,
  die Antwort ist nicht gespeichert und nicht verwertet. Für den Hub wurde nichts davon verwendet.
- Ingolstadt, Moers und Halle (Saale): keine Abweichung.

Eigene Abrufe dieser Sitzung: die robots.txt aller zurückgestellten Städte, je Host ein Abruf mit zwei Sekunden Pause,
dazu je eine Startseite für Fürth und Gelsenkirchen (`protokolle/robots-pruefung-welle16.md`). Ein weiterer Abruf
von www.gelsenkirchen.de durch diese Sitzung wurde vor dem Senden abgelehnt; es floss nichts (L-058).
Die Gegenprüfung rief nichts ab und las nur die lokal abgelegten Quellen.

### Gemeinsam genutzte Dateien

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Einträge `ingolstadt`, `moers`, `kaiserslautern`; Ortstext von `kaiserslautern` ohne Türöffnung (L-060), von `ingolstadt` mit Sicherungskarte und Satzungsjahr (IN1, IN2, IN10) | Ortsseiten zu den Hubs (L-001) |

### Prüfungen (Endstand Welle 16, alle über die Datenweiche)

| Prüfung | Ergebnis |
|---|---|
| `npx tsc --noEmit` | EXIT 0 |
| `npx eslint .` | EXIT 0 |
| `npx vitest run` | EXIT 0, 477 Dateien, 8146 Tests bestanden, 2 übersprungen (vor der Gegenprüfung); danach Hub-Tests 1114 und Prüfungstest 81 mit der neuen Regel L-061 bestanden |
| `SM24_INDEXIERUNG=an npm run build` | EXIT 0, vor und nach der Einarbeitung |
| Browser 320, 390, 1440 px | Ingolstadt, Moers, Kaiserslautern nach der Einarbeitung, dazu Siegen, Jena, Trier, Salzgitter, Bergisch Gladbach und Bottrop nach ihren Korrekturen: je Konsole 0, fremde Abrufe 0, Überlauf 0 px, 80 Tabs mit sichtbarem Fokus, axe 0. Der Befund der Kopfsuche aus ML-015 trat in Trier, Bergisch Gladbach und Ingolstadt einmal auf und verschwand bei der Wiederholung. Ein Überlauf von 2 px in Kaiserslautern nach der Einarbeitung ist behoben (L-061) |
| Forced Colors | je Hub Konsole 0 |
| onpage (`--nur`) | alle neun Seiten rot 0, gelb 0; die drei neuen Hubs nach der Einarbeitung erneut rot 0, gelb 0 |
| Textgleichheit (Trigramme, ohne Ortsnamen) | höchstens 0,046 (Frankfurt am Main und Wiesbaden), Grenze 0,12 |
| Gleiche Sätze (Verhältnis ab 0,75) | ohne Treffer für die drei neuen Hubs |

## Gesamtstand nach Welle 16 (13.12.2026)

58 der 79 Großstädte aus `content/orte/gemeinden.json` haben einen eigenen Hub. Jeder Hub hat eigene Gliederung,
eigene Abschnittstitel, eigene Belege und einen eigenen Strukturdaten-Graphen; kein Hub verlinkt einen anderen, und die
Prüfung auf Textgleichheit liegt für jedes Paar höchstens bei 0,046 (Grenze 0,12). Jede Welle ist von einem
unabhängigen Unteragenten mit Modell opus an den Quellen gegengeprüft; alle Befunde der Stufe MUSS sind behoben.

Indexierbar ist keiner. Die Hubs tragen `noindex` und fehlen in Sitemap und Übersicht, bis der Inhaber je Stadt
freigibt (ML-001, ML-010).

Ohne Hub bleiben 21 Städte, weil ihre Quellen für Programme gesperrt sind oder die lesbaren Quellen keine eigenständige
Seite tragen: Bremen, Mönchengladbach, Gelsenkirchen, Aachen, Chemnitz, Magdeburg, Halle (Saale), Erfurt, Lübeck,
Kassel, Hagen, Ludwigshafen am Rhein, Herne, Solingen, Darmstadt, Fürth, Offenbach am Main, Würzburg, Ulm, Bremerhaven
und Reutlingen. Die Gründe stehen je Stadt in `ENTSCHEIDUNGEN.md`, die Standardannahme in ML-017.

Offen für den Inhaber: ML-001 und ML-010 (Indexierung), ML-003 (Bilder), ML-004, ML-011 und ML-014 (neuere Fassungen von
Anschlussbedingungen), ML-016 (Ersatzzylinder mit neuer Schließung), ML-017 (gesperrte Städte). Offen für den
Orchestrator: ML-005 bis ML-009, ML-012 und ML-015. Termin: ML-013 (hessische Hubs nach dem 1. Januar 2027).

## Livegang am 13.12.2026

Auf Anweisung des Inhabers („Fusioniere alles mit Main und stelle sicher, dass alles live ist“) steht `main` per
Fast-Forward auf `6dcbbcb2`. Darin sind alle Wellen bis 16, der Stand von `main` bis `bf68559b` und die drei
Buchführungs-Commits des Orchestrators bis `fc61174e`. Vorgehen nach `_werkstatt/ausbau/werkzeuge/livegang/LIESMICH.md`.

| Schritt | Ergebnis |
|---|---|
| Diff `bf68559b..6dcbbcb2` | 240 Dateien; außerhalb der Lokal-Bereiche nur `.gitignore` (Ordner `_werkstatt/lokal/daten/`) und die Buchführung des Orchestrators; keine Schlüssel, Modellkennungen, Mailadressen oder Telefonnummern |
| tsc, ESLint, Unit, Build | je EXIT 0; Unit 477 Dateien, 8147 Tests bestanden, 2 übersprungen |
| DB-Tests | 246 von 248 bestanden. Die zwei Fehlschläge in `src/payload/shop-grundlage.db.test.ts` bestehen schon auf `main` seit A-155 (neun Unterkategorien statt drei); alle Eingaben des Tests sind mit `main` identisch. Hinweis an den Orchestrator in ML-018 |
| Grundlinie vor dem Push | 244 Seiten, alle 200 und `noindex`, 128 Register-Kennungen, 1075 Beträge auf 125 Seiten, Deployment `E7BZ2BLF…` |
| Deployment | `F7ag938Z…` (ausliefernd) und `KF2A3f4N…` (zweites Projekt), beide erfolgreich; Startseite trägt die neue Kennung ab dem ersten Abruf |
| Vergleich mit der Grundlinie | 244 Seiten, Sitemap 237 Pfade wie vorher, Messwerte ohne Abweichung; sichtbarer Text und Skriptdateien auf allen 245 Seiten gleich, geändert ist nur das Stylesheet |
| robots.txt, Nebendomains | robots.txt gleich; alle fünf Nebendomains leiten mit 308 auf www |
| Hubs in der Produktion | 58 von 58 mit Status 200, H1, Quellenteil und `noindex`; Ingolstadt zeigt den Stand nach der Gegenprüfung |

Die Hubs sind damit erreichbar, aber nicht indexierbar. Die ganze Seite trägt weiter `noindex`; die Freigabe je Stadt
bleibt bei ML-001 und ML-010. Laufzeitfehler bei Vercel konnte diese Sitzung nicht lesen, weil das Projekt nicht im
verbundenen Team liegt.

## Großstädte in der Navigation (13.12.2026, L-062)

Der Inhaber fand die Hubs nach dem Livegang nicht über die Navigation. Die Übersicht „Einsatzgebiete“ (`/standorte`,
im Fuß jeder Seite) zeigt jetzt unter „Großstädte“ alle 58 Hubs alphabetisch mit Bundesland. Der Abschnitt sagt
einmal für alle, dass es dort keine Einsätze vor Ort gibt und alles per Paket kommt. Indexierung, Sitemap und
Verweislisten sind unverändert (ML-008, ML-010).

| Prüfung | Ergebnis |
|---|---|
| tsc, ESLint, Unit, Build | vor und nach der Zusammenführung mit `main` (`30e43452`) je EXIT 0; danach 8299 Tests bestanden, 2 übersprungen |
| Browser 390 und 1440 px | `/standorte` und `/standorte/koeln`: Status 200, Konsole 0, Überlauf 0 px |
| Livegang | `main` per Fast-Forward auf `8fd84332`, Deployment `6KR8ATrY…` ausgeliefert |
| Vergleich mit der Grundlinie | 244 Seiten 200 und `noindex`, Sitemap 237 Pfade wie vorher, robots.txt gleich, Nebendomains 308; sichtbarer Text auf 244 von 245 Seiten gleich, geändert nur `/standorte` (ein Einblendbereich mehr) |
| Übersicht in der Produktion | 59 verlinkte Orte (Wetzlar und 58 Hubs), Abschnitt „Großstädte“ vorhanden, „Einsatzgebiete“ im Fuß jeder Seite |

## Großstädte in Menü und Fuß (13.12.2026, L-063)

Auf Anweisung des Inhabers sind alle 58 Großstädte über Menü und Fuß erreichbar, nach Bundesländern geordnet. Vorher
wies diese Sitzung auf Googles Regel zu Städtelisten, auf R6 und auf FA-26-02 hin; der Inhaber entschied sich
ausdrücklich für alle Städte mit geordneter Struktur.

- Menü: Bereich „Großstädte“ nach den fünf Gruppen, darin 14 Bundesländer und ihre Städte; „Alle anzeigen“ führt
  zur Übersicht. Das Menü hängt seinen Inhalt erst beim Öffnen ein, für Suchmaschinen zählt deshalb der Fuß.
- Fuß: „Großstädte (58)“ zugeklappt unter den vier Spalten, je Bundesland eine Zeile mit den Städtenamen als Anker.
- Übersicht `/standorte`: Sprungmarken je Bundesland, darunter je Land die Städte.
- Brotkrume der Hubs bleibt nach L-013 „Startseite › Stadt“.

| Prüfung | Ergebnis |
|---|---|
| tsc, ESLint, Unit, Build | nach Zusammenführung mit `main` (`6cc413c6`) je EXIT 0; 8367 Tests bestanden, 2 übersprungen |
| Browser 390 und 1440 px | `/`, `/standorte`, `/standorte/koeln`: Status 200, Konsole 0, Überlauf 0 px; Menü „Großstädte“ › „Nordrhein-Westfalen“ zeigt 23 Städte, Klick auf Köln öffnet den Hub; Fuß aufgeklappt mit 58 Links |
| Livegang | `main` per Fast-Forward auf `ff2fa1ad`, Deployment `2gHak8Yc…` ausgeliefert |
| Vergleich mit der Grundlinie | 244 Seiten 200 und `noindex`, Sitemap 237 Pfade wie vorher, robots.txt gleich, Nebendomains 308, Messwerte ohne Abweichung; ohne die neue Städteliste im Fuß ist der sichtbare Text auf 244 von 245 Seiten gleich, geändert nur `/standorte` (Gliederung nach Bundesländern) |
| Produktion | Menü bei 390 und 1440 px: „Großstädte“ › „Nordrhein-Westfalen“ mit 23 Städten, Klick auf Köln öffnet den Hub, Konsole 0; Startseite mit 58 Stadtlinks im HTML |
