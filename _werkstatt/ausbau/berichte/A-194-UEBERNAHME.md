# A-194 · Übernahme aus ceoswoods und K-Aqua nach Schlüsselmacher24

Auftrag des Nutzers vom 21.12.2026, 05:23 MEZ: alles aus den eigenen Live-Projekten nutzen, „sämtliche
Designelemente übernehmen und uminterpretieren, damit du sie auch in das bestehende Projekt einbauen kannst“. Gemeint
war Schlüsselmacher24. Die Sitzung hatte das als ceoswoods gelesen und dort gebaut; am 21.12. um 17:30 MEZ
richtiggestellt (ceoswoods an dessen Hauptsitzung übergeben, dort `docs/UEBERGABE-REFERENZEN-2.md`).

## Bestand (21.12., 17:35 MEZ)

Sechs Leser haben ceoswoods (Referenzseiten, Fundament und Bewegung, Katalog, Shop, Prüfwerkzeuge), K-Aqua
(Gestaltung, 3D und Medien, Werkzeuge, Prüfungen, Betrieb) und den Ist-Stand von Schlüsselmacher24 gelesen:
479 Elemente, davon 88 mit hohem, 171 mit mittlerem Nutzen. Je Element sind die Quelle, die Technik, die passende
Stelle in Schlüsselmacher24 und die Risiken erfasst. Der vollständige Bestand liegt nur lokal
(`_werkstatt/ausbau/daten/a194/bestand.json`), weil er Inhalte der anderen Projekte beschreibt.

## Wellen

| Welle | Inhalt | Stand |
| --- | --- | --- |
| Ü1 Sichtbare Signaturen | Fuß-Wortmarke als Linie, die sich zeichnet (First Chair, ceoswoods-Seitenende) · Maßleiste als Kapitelkopf der Ratgeber (K-Aqua `Massleiste`) · Kacheln: Nachbarn treten beim Zeigen und beim Fokus zurück (Lusano-Feld) · Hinweispunkte mit gepunkteter Linie am Zylinderschnitt (Latente, First Chair) · Detail-Lupe auf Artikelfotos (ceoswoods `ImagePlate`) · Scroll-Szene „Vom Auftrag zum Schlüssel“ auf /schluessel-nach-code (ceoswoods `StammSzene`, Latente-Kamerafahrt) | erledigt 21.12. (Livegang 88) |
| Ü2 Bewegung und Leistung | Ruhe-Helfer für die Bühnen (Hero, Band) · Pausenschalter je Dauerschleife · Test für das Bewegungsregister · content-visibility für lange Listen | erledigt 21.12. (content-visibility gemessen und verworfen, siehe unten) |
| Ü3 Prüfwerkzeuge | JS-Budget-Ratsche je Route · Konsolen- und CLS-Gate · eine H1 und Meta je Seite gegen die Sitemap · SEO-Lauf über alle Adressen · Routen-Kollision im Bau · Erstbesuch am Telefon · Vollabgleich aller Keyframes mit dem Register (Titelmaske, Bildkarten-Auftritt, Trennlinien-Blitz ohne eigene Zeile) · Lexikon mit content-visibility nur zusammen mit einer Ankerkorrektur | erledigt 21.12. (Lexikon-Sprungkorrektur zurückgestellt, siehe unten) |
| Ü4 Betrieb und Sicherheit (K-Aqua) | Serverfehler nur maskiert protokollieren (`instrumentation`) · Freitext in Bestätigungsmails entschärfen · Notfallplan · tägliche Außenprüfung der Live-Seite · Freigabeliste je Themenkarte des Beraters | offen |
| Ü5 Große Stücke | Schlüssel-Feld auf /schluessel-nach-code (Lusano-Leinwand mit Millimeterraster, Liste daneben) · Über-uns-Rundgang mit echten Fotos (Latente) · Videobausteine mit Standbild für Tutorials · Quiz „Schlüsselart erkennen“ | offen, Fotos und Videos vom Inhaber |

## Bewusst nicht übernommen

- Laufende Uhr mit Ort (Lusano): suggeriert Erreichbarkeit; Erreichbarkeit nur im Wortlaut des Inhabers (R9, FA-23).
- Glasflächen und Glaspille (Traced, Lusano): Meide-Liste; Tiefe entsteht in Schlüsselmacher24 aus Flächen und Haarlinien.
- Leinwand, die das Mausrad übernimmt: Scroll bleibt Seite.
- Lorbeer-Plaketten, Kennzahlen, Logo-Laufbänder, Kundenstimmen ohne Beleg (R4, R5).
- Preis-Stufen und Preiskästen ohne Vorgabe des Inhabers (G9).
- Eingang mit Monogramm: Schlüsselmacher24 hat seinen Eingangsvorhang (A-176, A-187); keine Doppelung.
- Abschnittszähler 01/02/03 und Monospace-Kicker: Meide-Liste.

## Ü1 umgesetzt (21.12.2026)

Gebaut haben sechs Pakete, danach folgten eine Gegenprüfung (19 Befunde: 1 muss, 12 sollte, 6 kann) und eine
Nachprüfung. Register B-37 bis B-42 (KERN 2.9), DESIGN.md Abschnitt „Signaturen aus der Übernahme“.

| Signatur | Ort | Umdeutung für Schlüsselmacher24 | Aus der Gegenprüfung |
| --- | --- | --- | --- |
| Fräs-Szene (B-37) | /schluessel-nach-code | Ablauf aus den Rubrikdaten, je Schritt eine Zeichnung; ab 1024 px klebende Bühne, die nach dem Scrollweg zeichnet; Orange nur am Schnitt im Kaufweg; heute Anfrageweg mit drei Schritten | Lagen nur noch bei Start, Größenwechsel und Schriftladen gemessen; erster Stand im Layout-Effekt; Schritte 40vh statt 60vh |
| Fuß-Wortmarke (B-38) | Fuß jeder Seite | Name als Kontur in Markenblau, zeichnet sich einmal | Strich am Telefon feiner |
| Maßleiste (B-39) | Ratgeber | Lineal ohne Zahlen über der ersten Überschrift | nur einmal je Artikel (dazwischen die Profillinie), Überschrift 16 px darunter |
| Kachel-Dämpfung (B-40) | Startseite, Artikelansicht | Nachbarn treten beim Zeigen und Fokus zurück | nur die Bilder, Text bleibt kontrastreich |
| Hinweispunkte (B-41) | /gleichschliessende-zylinder | Punkte an der bestehenden Zylinderfigur, Liste darunter | keine zweite Zeichnung; am Telefon nur Liste; Umschalten, Beschreibung statt „erweitert“ |
| Detail-Lupe (B-42) | Artikelseite mit echtem Foto | 2× Ausschnitt bei feinem Zeiger | sichtbar erst nach dem Laden; Messung nach Scrollen neu |

Die Lupe erscheint nur, wenn ein Artikel ein hochgeladenes Foto hat. Ohne Datenbank (JSON-Rückfall) gibt es keins.
Deshalb ist sie durch Tests belegt; in der Produktion zeigt sie sich, sobald ein Artikel ein Foto trägt.

## Ü2 umgesetzt (21.12.2026)

Zwei Pakete, je eine Gegenprüfung. Register B-43 bis B-49 (KERN 2.10), DESIGN.md „Schmückende Bühnen“ und
Meide-Liste.

| Stück | Umsetzung | Aus der Gegenprüfung |
| --- | --- | --- |
| Ruhe-Helfer (`motion/use-ruhe-bereit.ts`) | meldet „bereit“ erst nahe am Bild (200 px Vorlauf) und im Leerlauf des Browsers; ohne `requestIdleCallback` nach 1 s; bei „Daten sparen“ nie | toter Export entfernt |
| Bandbühne (B-44) | lädt erst über den Ruhe-Helfer; bis dahin eine leere Messfläche ohne eigenen Stapelkontext | – |
| Hero-Bühne (B-48) | lädt ab 1024 px bei „an“ im Leerlauf; Ring und Schweben halten über `data-schleife` an | Zeiger-Parallaxe und Fadenkreuz hörten am Bildgrund unter dem Text und reagierten über dem Inhalt nie (schon vorher so); Hörer jetzt an der section, Test mit Gegenprobe |
| Dauerschleifen | Lichtpunkte, Oszilloskop, Ring, Schweben laufen nur über `useDauerschleife`; je Bühne ein Pause-Knopf (44 px, dunkle Variante) | – |
| Registertest (`src/lib/bewegungsregister.test.ts`) | jede Kennung im Code steht im Register, jede Zeile hat eine Fundstelle, Reihe lückenlos | Iris-Blende ohne Kennung gefunden: B-49; alte Kennungen DE-MOTION-01/04/06 in Kommentaren nachgezogen |
| content-visibility (Lexikon, Marken) | zurückgenommen | Lexikon: Sprungziele beim Direktaufruf mit weichem Scrollen und in der Buchstabenleiste um Hunderte bis Tausende Pixel verschoben (gemessen, auch mit korrigierten Höhen); Marken: Gewinn rund 3 %, und die Malbegrenzung schnitt den Fokusring ab |

Nicht übernommen: Ruhe-Helfer für Werkstatt-Rätsel und Berater-Schublade (laden schon auf Anforderung), Ratgeber
und Sortiment mit content-visibility (dieselben Ankerfallen). Der Gewinn im Lexikon wäre echt (Stil 701 → 347 ms,
Layout 252 → 104 ms bei 390 px und vierfach gedrosselter CPU); er ist nur mit einer eigenen Ankerkorrektur zu haben.

## Ü3 umgesetzt (21.12.2026)

Drei Bau- und Nachbesserungsrunden mit je eigener Gegenprüfung, dazu eine vierte für die letzten Befunde. Register
B-50 bis B-76 (KERN 2.11).

| Tor | Was es prüft | Wo es läuft |
| --- | --- | --- |
| JS-Budget (`scripts/gates/js-budget.mjs`) | gzip-Größe je Route gegen eine Grundlinie (114 Routen, Toleranz 1 KB); höher nur mit Begründung; ein fester Vergleichspuffer erkennt, ob sich die Kompression selbst geändert hat | CI, Stufe B |
| Vorab-Kollision (`scripts/gates/vorab-kollision.mjs`) | zwei Quellen für dieselbe vorgerenderte Adresse | CI, Stufe B |
| Bewegungsregister und Bewegungseigenschaften (`src/lib/*.test.ts`) | jede `@keyframes` hat eine Registerzeile; animiert wird nur, was K-007 erlaubt, auch bei Web Animations | CI, Stufe A und B |
| Sichtprüfung (`livegang/browser/sichtpruefung.cjs`) | abgeschnittener Text und überlappende Bedienelemente, mit Selbsttest an 44 Attrappen | Browserblick, Livegang, Stufe B |
| Rundgang (`livegang/browser/rundgang.cjs`) | alle 112 Seitenvorlagen bei 390 px (vierfach gedrosselt) und 1440 px: Konsole, Hydration, eigene Anfragen, Status, Verschiebung (CLS) | Stufe B |
| Onpage streng (`onpage.mjs --streng`) | Titel, Beschreibung, eine H1, Canonical und Strukturdaten gegen den sichtbaren Text, über die ganze Sitemap | Stufe B |
| Ladeweg, Lighthouse, Bildrate | blockierende Bytes, Lighthouse-Budget, verworfene Bilder; Grundlinie und strenger Lauf auf Wunsch | von Hand |
| `werkzeuge/tore.sh a` und `b` | bündelt die Prüfungen: Stufe A vor jedem Commit, Stufe B vor jedem Livegang | lokal |

Was die Tore an der Seite gefunden haben und was dafür geändert wurde:

- **404-Seiten verschoben sich beim Laden (CLS 0,19 bei 390 px, gedrosselt).** Next 16 rendert nach `notFound()` erst
  im Browser; ohne Startskript lief der Stilwechsel von `html` und `body` als Übergang. Eine Regel in `globals.css`
  senkt den Wert auf 0,0016. Dazu trägt die 404-Seite jetzt einen eigenen Titel und noindex statt des „index, follow“
  aus dem Layout.
- **Drei Bewegungen verstießen gegen K-007:** Abtastlinie und Laserlinie (`top`, `left`) und die Mengenwalze
  (`padding`) laufen jetzt über `transform`, gemessen mit demselben Bild wie vorher.

Zurückgestellt: content-visibility im Lexikon (braucht eine eigene Ankerkorrektur; der Gewinn liegt nur beim ersten
Aufbau einer einzigen Seite). Folgepakete: Schwebeknöpfe über der Seitenspalte bei 1024 px (16 von 92 geprüften Seiten),
ungenutzter Code hinter B-31, B-32 und `NumberRoll`, die doppelte Verwendung
des Namens `sm24-vorhang`, 48 Seitentitel über der Anzeigebreite, sieben Vorlagen, die der Rundgang nur über
Platzhalter erreicht, ein Name in den Strukturdaten von /abus-magtec, der im sichtbaren Text fehlt.
