# 09 · Leistungsseiten

**Zweck:** Eine einzige Vorlage für alle Leistungsseiten im neuen Stil (Desktop 1440 px, Mobil 390 px) und ihre Belegung je Seitengruppe: Kopfbild, weitere Bilder, Berechtigungsnachweis (Rote Linie R13), Ablauf, Preise, Besonderheiten. Dazu je Gruppe, welche heutige Zeichnung als Funktion bleibt und welche als Dekoration geht, mit Fundstelle. Am Ende eine Tabelle aller Routen mit Kopfbild-ID.
**Leser:** CODE (baut), Inhaber (gibt Bilder und Textentwürfe frei). CHROME prüft in P7 mit Dokument 11 und 20.
**Abhängigkeiten:** 02, 03, 04, 05, 06, 07, 08, 10, 11, 12, 13, 15, 17, 18, 20.
**Stand:** 05.12.2026. Belege als `Datei:Zeile`; Pfade ohne Ordner liegen in `src/app/(site)/`, Pfade mit `components/` oder `lib/` in `src/`.

---

## 0. Spielregeln

1. **Muster vor Masse (Festlegung 8, H-6).** Zuerst die Vorlage und genau zwei Seiten: `/autoschluessel` und `/autoschluessel/nachmachen`. Erst nach H-6 die übrigen Gruppen (Abschnitt 6).
2. **Nur das Aussehen ändert sich (Festlegung 10).** „Bestand“ heißt: aus der Quelle lesen, nicht umschreiben. Neue Kundentexte nur als „Entwurf, Freigabe Inhaber“ (D-TEXTE). Formulare, Anfragen, PDF, Preise, Fristen und Nachweistexte bleiben gleich (G9).
3. **Bildvorrang nach Dokument 07, Abschnitt 20:** Echtfoto, dann generiertes Bild, dann Funktionszeichnung, dann nichts. Nie FachIcon oder Platzhaltergrafik als Rückfall. Jedes generierte Bild trägt das KI-Etikett nach Dokument 07, Abschnitt 19.
4. **Bild-IDs nur aus der Bildliste (Dokument 12, Anhang A).** Wo keine ID passt, bleibt die Stelle ohne Bild; der Bedarf steht als offene Frage in Abschnitt 7.
5. **Erreichbarkeit nur im Wortlaut** aus `content/settings.json:95-99`: Kernaussage „24 Stunden erreichbar“, Zeilen „Notdienst rund um die Uhr“ und „Werkstatt und persönliche Beratung nach Terminvereinbarung“ (R9). Keine Öffnungszeiten, kein Ladengeschäft andeuten.
6. **Keine Designelemente (Inhaberwunsch).** Keine Mono-Augenbraue, keine Abschnittsnummer, keine Profillinie, kein Fach-Icon im Kopf, keine dekorative Zeichnung, keine Einblendung beim Scrollen, kein Hover-Schatten (Dokument 06, Abschnitte 8 und 10).

---

## 1. Was heute die Leistungsseiten baut

| Baustein | Fundstelle | heute | neu |
|---|---|---|---|
| Seitenkopf | `components/layout/page-header.tsx` | Fach-Icon (`:69-77`), Augenbraue (`:85`, `:88`), Profillinie (`:90`), H1 (`:97`), Brotkrumen (`:115`), Bildspalte mit `InView` (`:117-131`) | Kopf nach 2.3, Datei bleibt |
| Artikel der 8 Autoschlüssel-Leistungen | `components/autoschluessel/service-article.tsx` über `LeistungsArtikel` (`components/seo/seiten-daten.tsx:55`) | „Was ist das“ mit Bild (`:104-126`), „Wann“ mit Mono-Ziffern (`:131-149`), Brauchen, Abgrenzung, FAQ, Nächster Schritt, „Passend dazu“ (`:231`) | wird die Vorlage (Abschnitt 2) |
| Tür- und Sicherheits-Leistungen | `tuer-und-schliesstechnik/[slug]/page.tsx`, `sicherheitstechnik/[slug]/page.tsx` | eigenes Markup, Mono-Etiketten, keine FAQ | nutzen die Vorlage; Daten `content/service-pages.json` unverändert, nur `image` bekommt die Bild-ID |
| Ablauf und Nachweis je Rubrik | `content/rubriken.json`, `lib/rubriken.ts:55-60` | `RubrikAblauf` mit Nummern | Schrittpillen und Hinweiskasten (2.4, 2.5) |

---

## 2. Die Vorlage „Leistungsseite“

### 2.1 Dateien

- `components/layout/page-header.tsx` baust du in derselben Datei um. Neue Prop `bild` (`{ bildId, ratio, alt }`, Bildrahmen nach Dokument 07, Abschnitt 20) ersetzt `visual`. `eyebrow`, `bereich` und `rubrik` rendern nichts mehr; du entfernst sie in einem zweiten Schritt (Abschnitt 6). So bleibt jeder Zwischenstand lauffähig.
- `components/autoschluessel/service-article.tsx` wird zur Vorlage. Du verschiebst sie nach `components/leistung/leistungs-vorlage.tsx` und lässt in der alten Datei einen Re-Export, bis alle Einbindungen umgestellt sind. Die Props bleiben, dazu kommen `nachweis?`, `ablauf?`, `eckdaten?`, `ratgeber?` und `funktion?` (Abschnitt 2.2).
- Für Tür- und Sicherheitsleistungen füllen `service-pages.json`-Felder `fallback`, `what` (`bullets`) und `next` (`ctaHref`, `ctaLabel`). JSON-LD `Service` bleibt.

### 2.2 Reihenfolge der Abschnitte

| Nr | Abschnitt | Pflicht | Quelle | Fläche |
|---|---|---|---|---|
| 1 | Brotkrumen | ja | `crumbs` (Bestand) | Weiß |
| 2 | Kopf: H1, Lead, bis drei Haken, Hauptknopf und Textlink, Kopfbild | ja | `fallback`, Seitendaten, Bild-ID nach Abschnitt 3 | Weiß |
| 3 | Hinweiskasten Berechtigungsnachweis (RL R13) | in jedem Schlüsselweg | vorhandener Nachweistext der Seite | Weiß, direkt unter dem Kopf |
| 4 | Leistungsumfang („Was ist das“, „Das gehört dazu“) | ja | `what` | Hellgrau |
| 5 | Ablauf als Schrittpillen | wenn die Rubrik `ablauf` hat | `content/rubriken.json` | Weiß |
| 6 | Eckdaten und Preise | nur mit Daten | Einstellungen, Kataloge | im Abschnitt 5 oder eigener Block |
| 7 | Wann sinnvoll, Was wir brauchen, Abgrenzung | wie heute | `when`, `need`, `boundary` | im Wechsel |
| 8 | Funktion (Messhilfe, Schema, Fundstelle) | nur wenn vorhanden | Abschnitt 4 | Weiß |
| 9 | Häufige Fragen | wenn `faq` belegt | Bestand | Weiß |
| 10 | Ratgeber | wenn passende Beiträge existieren | `content/guides.json`, `content/tutorials.json` | Hellgrau |
| 11 | Abschluss | ja | `next` (Bestand) | Weiß mit hellgrauem Kasten |
| 12 | Passend dazu | wenn `related` belegt | Bestand | Weiß |

**Flächenwechsel:** Die Vorlage vergibt den Ton je gerenderter Sektion im Wechsel Weiß `--background` #FFFFFF und Hellgrau `--surface-muted` #F4F6F8. Zwei gleiche Flächen stehen nie nebeneinander. Sektionsabstände nach Dokument 06, Abschnitt 4: 80 px (Standard) bzw. 56 px (eng) am Desktop, 48 bzw. 24 px mobil. Sektionsköpfe nach Dokument 07, Abschnitt 17: ohne Kicker, ohne Nummer, ohne Linie.

### 2.3 Kopf (Muster G24-4, Dokument 05)

**Desktop ab 1024 px:** `.shell` 1280 px, Inhalt 1208 px. Raster `grid-template-columns: 609px 503px`, Spaltenabstand 96 px, `align-items: center`. Brotkrumen 16 px über dem Raster (Dokument 07, Abschnitt 23). Abstand oben 32 px, unten 56 px. Kein Rand, kein `border-b`, keine Fläche.

- **Textspalte (609 px):** H1 48/56 px, 700, Laufweite −0,02 em, `--foreground` #192133 (`--text-seitentitel`). Lead 16 px darunter, 20/32 px, `--foreground-muted` #4F5A6D, höchstens 609 px. Haken-Liste 24 px darunter, höchstens drei Punkte, 17/26 px, Glyphe `haken` 20 px in `--accent` #123780, Zeilenabstand 8 px. Punkte nur aus belegten Seitendaten (Muster G24-6, Dokument 05), zum Beispiel Nachweis, Vorlauf, Werkstatttermin; keine Werbesätze (R4). Aktionszeile 32 px darunter: ein Hauptknopf 48 px `--primary` (Variante B #123780, Variante A #C04606; Dokument 06, Abschnitt 2) und daneben ein Textlink 18/28 px, 500, unterstrichen, Pfeil in `--primary` (Dokument 07, Abschnitt 5). Kein zweiter gleichrangiger Knopf.
- **Bildspalte (503 px):** Kopfbild über den Bildrahmen im Format der Bildstelle (4:3 = 503 × 377 px, 3:2 = 503 × 335 px, 16:9 = 503 × 283 px), `--radius-bild` 12 px, kein Schatten, `object-fit: cover`. KI-Etikett Form a im Bild unten rechts (das Bild wird mit mindestens 240 px Breite und mindestens 160 px Höhe dargestellt, Klärung K-09). `lcp` gesetzt: `loading="eager"`, `fetchPriority="high"`, `sizes="(min-width: 1024px) 503px, 100vw"`.
- **Ohne Bild:** Textspalte 797 px (Dokument 07, Abschnitt 17), rechts Weißraum, kein Ersatzbild.

**Tablet 768 bis 1023 px:** gestapelt wie mobil.

**Mobil (390 px, Inhalt 342 px):** Reihenfolge Brotkrumen, Bild, Text (Muster BKS-13, Dokument 05). Bild 342 px breit im Format der Bildstelle (4:3 = 342 × 257 px, 3:2 = 342 × 228 px, 16:9 = 342 × 192 px), `--radius-bild`. 20 px Abstand zur H1 32/38 px. Lead 18/29 px. Haken wie Desktop. Hauptknopf volle Breite 48 px, Textlink darunter mit 44 px Trefferfläche. Abstand unten 24 px.

### 2.4 Hinweiskasten Berechtigungsnachweis (Rote Linie R13)

Bauteil: Variante `nachweis` von `components/ui/alert.tsx` nach Dokument 07, Abschnitt 21: Grund `--surface-muted`, Balken links 4 px `--accent`, `--radius-feld` 8 px, Innenabstand 16 × 20 px, Glyphe `info` 20 px `--accent`, Titel 17/24 px 700, Text 17/27 px. Breite am Desktop 797 px, mobil 342 px.

- **Ort:** direkt unter dem Kopf, unten 32 px (mobil 24 px) Abstand. Auf Anfrage-, Konfigurator- und Kaufseiten vor der ersten Auswahl (Dokument 10).
- **Inhalt:** der vorhandene Nachweistext der Seite, unverändert. Auf den Autoschlüssel-Leistungsseiten ist das heute ein Eintrag in `need.items` mit dem Titel „Ihr Nachweis beim Termin“ oder „Ihr Nachweis beim Termin oder bei der Abholung“ (Fundstellen in Abschnitt 3.2). Du **verschiebst** diesen Eintrag in die neue Prop `nachweis`; er steht danach nicht mehr doppelt in „Was wir brauchen“.
- **Wo kein Text vorhanden ist,** aber die Rubrik einen Nachweis fordert (`content/rubriken.json`, Feld `nachweis`), gilt F-09-3.
- **Test:** `leistungs-vorlage.test.tsx` prüft für jede Route mit x oder n in Abschnitt 5, dass genau ein Kasten `data-nachweis` an seinem Ort steht (x direkt nach dem Kopf bzw. vor der ersten Auswahl, n im Abschnitt Nachbestellen).

### 2.5 Ablauf als Schrittpillen

- Quelle ist ausschließlich `ablauf` der Rubrik in `content/rubriken.json`. Die Pillen ersetzen die Nummernlisten mit Mono-Ziffern (`service-article.tsx:131-149`) und `RubrikAblauf` (Dokument 07, Abschnitt 10: Pille 36 px, Zahlkreis 28 px `--primary`, Text 14/20 px 600, `<ol>`, Ziffer `aria-hidden`).
- Anordnung: H2 (Bestand), darunter die Pillen mit 24 px Abstand, darunter optional die Erklärung je Schritt als einfache Liste 17/27 px ohne Ziffern. Mobil brechen die Pillen um.
- Hat die Rubrik kein `ablauf` (heute `roller`, `e-scooter`, `seniorenmobile`, `fahrrad`, `customizing`, `schluesseldienst-vor-ort`, `beratung`, `tuer-und-schliesstechnik`, laut Auszug in Dokument 12 und einer Analyse vom 04./05.12.2026 (nicht im Paket), Stand unsicher), entfallen die Pillen. Du erfindest keine Schritte (R4).
- Die „Wann“-Liste (`when.items`) ist kein Ablauf. Sie wird eine Liste mit Glyphe `haken` statt Mono-Ziffern.

### 2.6 Eckdaten und Preise

- Preise und Fristen erscheinen nur über die vorhandenen Felder und Formatierungen, zum Beispiel `formatCents(settings.booking.depositCents)`, `settings.booking.leadDays`, `settings.retentionDays.*`, Preise aus `content/cylinder-catalog.json` und `content/code-lines.json`. Du schreibst keinen Betrag in den Code und änderst keine Rundung (G9).
- Darstellung als `dl` in zwei Spalten (Desktop) bzw. gestapelt: Begriff 15/22 px 600 `--foreground-muted`, Wert 17/27 px 600 `--foreground`, Zahlen mit `font-variant-numeric: tabular-nums`. Plex Sans statt Mono.

### 2.7 Häufige Fragen, Ratgeber, Abschluss

- **FAQ:** Akkordeon nach Dokument 07, Abschnitt 16. H2 bleibt Bestand („Was Kundinnen und Kunden uns dazu fragen“, `service-article.tsx`), die Augenbraue „Häufige Fragen“ entfällt. `FAQPage` nur für sichtbare Fragen (R8). Seiten ohne FAQ-Daten (heute alle Tür- und Sicherheitsleistungen) bekommen keine; du schreibst keine neuen Fragen.
- **Ratgeber:** bis drei Ratgeber-Karten nach Dokument 07, Abschnitt 15 (3 × 387 px, Bild 16:10 = 387 × 242 px; mobil Wischleiste 293 px). Nur Beiträge, die es gibt; Zuordnung je Gruppe in Abschnitt 3.
- **Abschluss auf Leistungsseiten:** Kasten in `.shell`, 1208 px, `--surface-muted`, `--radius-karte` 16 px, Innenabstand 44 × 48 px (mobil 20 px). H2 `next.title`, Lead `next.lead`, Hauptknopf `next.primary`, Textlink `next.secondary` (alles Bestand). Mobil Knopf volle Breite.
- **Abschluss auf Themenweltseiten** (`/autoschluessel`, `/gleichschliessende-zylinder`, `/schliessanlagen`, `/elektronische-zutrittsloesungen`, `/tuer-und-schliesstechnik`, `/sicherheitstechnik`, `/service-und-termin`): Dunkles Band nach Dokument 07, Abschnitt 13, genau einmal je Seite: Hauptknopf „Anrufen“ (`tel:` aus den Einstellungen), Kontur-Knopf zur Terminanfrage, darunter die drei Erreichbarkeitszeilen im Wortlaut. Auf diesen Seiten ohne Bild; die Textspalte nimmt 797 px ein. B02 bleibt der Startseite vorbehalten, damit kein Bild auf vielen Seiten wiederkehrt.
- **Passend dazu:** Textlinks 18/28 px mit Pfeil, ohne Augenbraue (`service-article.tsx:231`).

### 2.8 Barrierefreiheit, SEO, Leistung

- Genau eine H1. Überschriftenfolge lückenlos. Brotkrumen `BreadcrumbList` nur für den sichtbaren Pfad (R8).
- Höchstens ein `fetchPriority="high"` je Seite (das Kopfbild). Alle anderen Bilder `lazy`, `sizes` immer gesetzt.
- Ein generiertes Bild steht nie in `Product.image` oder `Offer.image` (Dokument 05); für `Service` und `Article` gilt Dokument 05 (unsicher, dort nachlesen).
- Alt-Text sachlich, endet bei generierten Bildern mit „(KI-generiert)“ (Dokument 17).

---

## 3. Belegung je Seitengruppe

Kurzzeichen: **Kopf** = Kopfbild nach 2.3; **weitere** = Bilder in Abschnitten; **RL R13** = Hinweiskasten zum Berechtigungsnachweis (Rote Linie R13); **Ablauf** = Rubrik der Schrittpillen; **bleibt / geht** = Zeichnungen nach Abschnitt 4.

### 3.1 Themenwelt `/autoschluessel` (Musterseite)

- **Kopf:** L01 (3:2, Bildstelle `autoschluessel-schluesselarten`); H03 nur nach F-09-1. `SchluesselartenReihe variante="kopf"` (etwa `:344`) geht.
- **Lead und Haken:** Lead Bestand. Die Mono-Fakten im Kopf (Ablauf, Anzahlung aus `settings.booking.depositCents`, Vorlauf aus `leadDays`, Werkstattort) werden Haken bzw. Eckdaten nach 2.6, Werte aus denselben Feldern.
- **Rote Linie R13:** Bestandstext `autoschluessel/page.tsx:230-231` („… Ihren Ausweis und den Fahrzeugschein. Steht das Fahrzeug nicht auf Ihren Namen, brauchen wir zusätzlich eine Vollmacht oder Bestätigung des Halters.“).
- **Ablauf:** Abschnitt `#ablauf` mit Schrittpillen der Rubrik `autoschluessel` (Fahrzeug wählen · Unterlagen hochladen · Kostenlos anfragen · Preis und Anzahlung · Termin buchen), darunter Hauptknopf „Termin anfragen“ und Textlink „Fahrzeug nachschlagen“ (Bestand). Aufbau wie der Ablaufkasten der Startseite (Dokument 08, Abschnitt 7): 1208 px, `--surface-muted`, Radius 16, Innenabstand 44 × 48 px, links 609 px Pillen und Knopf, rechts 503 px Eckdaten.
- **Leistungen:** Die Themengruppen `TOPIC_GROUPS` mit Fach-Icons 40 px werden acht Bildkarten (Dokument 07, Abschnitt 9, Bild 4:3): L08 nachmachen, L09 programmieren, L06 kopieren, L04 Funkschlüssel, L12 Smart Key, L10 Schlüsselbart fräsen, L11 Schlüsselverlust, L14 Fahrzeugöffnung. Desktop 4 × 284 px in zwei Reihen, mobil Wischleiste 293 px. Die Infotipps bleiben: `BART_HINT` mit der Zeichnung `autoschluessel-bart-zeichnung` (bleibt, Funktion), `TRANSPONDER_HINT` mit L02.
- **Aufbau eines Funkschlüssels:** Die Zeichnung `AutoschluesselAufbau` (etwa `:429`) mit Bildunterschrift „Schematische Darstellung, nicht maßstäblich.“ geht. An ihre Stelle tritt L05 (3:2, Bildstelle `autoschluessel-funkschluessel-aufbau`) links 609 px, rechts die nummerierte Liste `AUFBAU_LEISTUNGEN` (Bestand) als `<ol>` in Plex Sans.
- **Schlüsselarten:** Die Begriffsliste wird eine Reihe aus vier Kacheln mit K15 bis K18 (4:3, `--surface-muted`, `--radius-bild` 12 px, Text Bestand darunter); mobil 2er-Raster.
- **Fahrzeuge:** Kacheln F01 bis F06 (Dokument 07, Abschnitt 22). Marken als Textkacheln 52 px ohne Embleme (Rote Linie R12), Link zu `/autoschluessel/marken`.
- **Ratgeber:** R01, R02, R11. **Abschluss:** Dunkles Band.

### 3.2 Die 8 Autoschlüssel-Leistungen

Alle nutzen `LeistungsArtikel` und damit die Vorlage. Das Bild, das heute in „Was ist das“ steht (`service-article.tsx:104-126`), wandert in den Kopf; der Abschnitt wird einspaltig (Text 797 px).

| Route | Kopf | weitere | RL R13 (Bestand, Titel des `need`-Eintrags) | Ratgeber |
|---|---|---|---|---|
| `/autoschluessel/nachmachen` | L08 (`nachmachen/page.tsx:47`) | – | `:126` „Ihr Nachweis beim Termin“ | R01, R10, R11 |
| `/autoschluessel/programmieren` | L09 (`:67`) | L02 im Infokasten (`:32`) | `:138` | R02, R11 |
| `/autoschluessel/kopieren` | L06 (`:60`) | L07 im Infokasten (`:32`) | `:135` „… oder bei der Abholung“ | R02, R10 |
| `/autoschluessel/funkschluessel` | L04 (`:60`) | L05 im Infokasten (`:31`) | `:128` | R02, R18 |
| `/autoschluessel/smart-key` | L12 (`:71`) | L13 im Infokasten (`:33`) | `:158` | R02, R11 |
| `/autoschluessel/schluesselbart-fraesen` | L10 (`:67`) | Zeichnung `autoschluessel-bart-zeichnung` (`:30`, bleibt) | `:149` „… oder bei der Abholung“ | R10 |
| `/autoschluessel/schluesselverlust` | L11 (`:54`) | – | `:129` | R01, R11 |
| `/autoschluessel/fahrzeugoeffnung` | L14 (`:55`) | – | `:116` (Text zu Vollmacht oder Bestätigung des Halters, auch bei Leasing) | R01 |

- **Ablauf:** Rubrik `autoschluessel` (alle acht führen in denselben Anfrageweg).
- **Preise:** nur die heutigen Felder in FAQ und `need.note` (`leadDays`, `deposit`, `retentionDays.keyPhotos`, `retentionDays.vehicleRegistration`), unverändert.
- **Abschluss:** `next` Bestand, auf `nachmachen` zum Beispiel Hauptknopf „Termin anfragen“ zu `/autoschluessel/anfrage`, Textlink „Fahrzeug nachschlagen“ zu `/autoschluessel/marken`.
- **H02:** nicht genutzt, obwohl die Bildliste (Dokument 12, Anhang A) es als Zweitbild für `schluesselbart-fraesen` erlaubt; L10 zeigt dasselbe Motiv (R3).
- **Geht:** Mono-Ziffern (`service-article.tsx:131-149`), Augenbrauen (FAQ, `:231`).

### 3.3 Assistent `/autoschluessel/anfrage`

- Verbindlich für Ablauf, Suche, Klickpfad, Zustände und Texte ist **Dokument 18, Abschnitt 7**; das Aussehen der Auswahl steht in Dokument 07, Abschnitt 22. Hier nur die Einordnung in die Vorlage.
- Arbeitsseite: Kopf ohne Bild (2.3 „Ohne Bild“), H1 Bestand, kein Lead über zwei Zeilen. Danach der Nachweiskasten (Rote Linie R13; Rubrik `autoschluessel`, Nachweistext der Seite; Fahrzeugschein bleibt Pflicht, `assistent.tsx:184`, `:1277`), dann die Schrittpillen des Assistenten aus `FlowShell` (Dokument 10, Abschnitt 6.1).
- **Bilder:** Fahrzeugart F01 bis F06; Schlüsselart K15 bis K18 als Option-Karten (`assistent.tsx:332-333`, `:1202`). Die Karte C04 führt von anderen Seiten hierher.
- **Bleibt:** Beispielbilder an den Upload-Feldern (`components/visual/generators/foto-beispiel.tsx:41`: Fahrzeugschein, Typenschild, Schlüsselspitze, Ersatznachweis, Gewerbeanmeldung) als Funktion, bis E07 geliefert ist.
- `/autoschluessel/fahrzeug-nicht-gefunden` und `/autoschluessel/termin-buchen/[id]`: Arbeitsseiten ohne Kopfbild, gleiche Felder und Kästen.

### 3.4 Markenfinder und Marken-/Modellseiten

- `/autoschluessel/marken`: Kopf L54. Im Abschnitt neben dem Text L03 (Bildstelle `autoschluessel-marken`, `marken/page.tsx:131`). Infokasten Schlüsselarten mit L01 (`autoschluessel-schluesselarten`).
- Markenwahl als Textkacheln 52 px, `--input`-Rand, `--radius-feld` (Dokument 07, Abschnitt 22). **Keine Markenembleme, keine Herstellerlogos** (Rote Linie R12), kein generiertes Markenbild (Dokument 12, Abschnitt 5.2).
- `/autoschluessel/marken/[make]` und `/[make]/[model]`: Kopf ohne Bild bis E08; dasselbe L54 auf allen Seiten brächte keinen Informationsgewinn (R3, F-09-6).
- **Geht:** Kopfzeichnung `marken/[make]/[model]/page.tsx:288`.
- Rote Linie R13: Nachweistext der Seite (eine Fundstelle in `marken/page.tsx`, Zeile unsicher); sonst F-09-3.

### 3.5 Weitere Fahrzeugklassen

| Route | Kopf | Kachel (Abschnitt 3.1) | RL R13 (Rubrik) | Ablauf |
|---|---|---|---|---|
| `/motorradschluessel` | L47 | F02 | `fahrzeugschein` (`rubriken.json:82`) | Rubrik `motorradschluessel` (4 Schritte) |
| `/roller-und-kleinstfahrzeuge` | L48 | F03 | `fahrzeugschein` (`:122`) | keiner |
| `/e-scooter` | L49 | F04 | `ersatznachweis` (`:163`) | keiner |
| `/seniorenmobile` | L50 | F05 | `ersatznachweis` (`:204`) | keiner |
| `/fahrradschluessel` | L51 | F06 | `ersatznachweis` (`:245`) | keiner |

- Heute: Kopf, `RubrikAblaufAbschnitt`, „Chip im Schlüssel“, „Das brauchen wir von Ihnen“ mit `UnterlagenAusRegel` (`motorradschluessel/page.tsx:56`, `:73`, `:88`, `:99`). Der Nachweiskasten (Rote Linie R13) zeigt den Nachweisteil aus `UnterlagenAusRegel` (`components/fahrzeug-anfrage/einstieg`) unverändert; die übrigen Unterlagen bleiben im Abschnitt.
- Die `/anfrage`-Unterseiten der fünf Klassen sind Arbeitsseiten ohne Kopfbild (wie 3.3), Formular `components/fahrzeug-anfrage/formular.tsx` unverändert, Ersatznachweis-Auswahl (`:447-476`) bleibt.
- **Geht:** Nummern „02“, „03“ und Augenbrauen in `SectionHeading` (`motorradschluessel/page.tsx:88`, `:97`).
- Ratgeber: R10, R11.

### 3.6 Gehäuse, Teile, Customizing

- `/autoschluessel/gehaeuse`: Kopf L52. Rote Linie R13: Bestandstext der Seite (zwei Fundstellen zu Fahrzeugschein oder Vollmacht). Ablauf Rubrik `autoschluessel-gehaeuse` (Fahrzeug und Fotos senden · Preis erhalten · Schlüssel einschicken · Rückversand). Ratgeber R18.
- `/autoschluessel/gehaeuse/teile`: Artikelliste der Kategorie `autoschluesselgehaeuse` nach Dokument 10, Abschnitt 4, ohne Kopfbild.
- `/autoschluessel/gehaeuse/anfrage`: Arbeitsseite ohne Kopfbild, Nachweiskasten (Rote Linie R13) vor dem ersten Feld.
- `/autoschluessel/customizing`: Kopf L53 (leere Gehäuseformen, **kein Vorher/Nachher**). Vorher-und-Nachher-Bilder (`getUmbauBeispiele`, `customizing/page.tsx:53`) nur als Echtfoto E06 mit Einwilligung; ohne E06 entfällt die Galerie. Rote Linie R13: Die Seite hat heute keinen Nachweistext, die Rubrik fordert `fahrzeugschein` (`rubriken.json:651`), siehe F-09-3. Ablauf: Die Seite nutzt `RubrikAblaufAbschnitt` (`:125`) mit Rückfall auf den Startinhalt (`:61`); ob dort Schritte stehen, ist unsicher. Pillen nur, wenn Schritte belegt sind.

### 3.7 Code, Vorlage, Einschicken

- `/schluessel-nach-code`: Kopf L16 (16:9, neuer Bildplatz). Die Kopfzeichnung `CodeFundstelleGrafik` (`schluessel-nach-code/page.tsx:206-213`) geht aus dem Kopf; die Code-Fundstelle bleibt als Funktion auf den Produktseiten (`[slug]/page.tsx:313-327`, `CodeFundstelleInteraktiv` `:327`). Ablauf Rubrik `schluessel-nach-code` (Code finden · Bestellen · Fertigung · Versand). Rote Linie R13: Rubrik `sicherungskarte` (`rubriken.json:363`), Text der Seite. Die Liste mit Suche und Filtern sowie die Produkt-, Hersteller- und Kategorieseiten baust du nach Dokument 10, Abschnitte 4 und 5. Ratgeber R05, R12.
- `/schluessel-nach-vorlage`: Kopf L17 (16:9, neuer Bildplatz). L15 im Abschnitt Fahrzeugschlüssel (Bildstelle `vorlage-transponder`, `:426`). Die Zeichnung `SchluesselGrafik` (`:245-252`) geht. Rote Linie R13: Sicherungskarte, Bestandstext `:192-195` und `:492`. Ablauf Rubrik `schluessel-nach-vorlage` (Fotos hochladen · Prüfung und Ergebnis · Auftrag mit dem Zahlungslink · Fertigung und Versand). `/schluessel-nach-vorlage/anfrage` ist Arbeitsseite ohne Kopfbild; die Beispielbilder am Upload bleiben bis E07. Ratgeber R09.
- `/schluessel-einschicken`: Kopf L18 (16:9, neuer Bildplatz). Rote Linie R13: Bestandstext `:59` und `:85-88`. Ablauf Rubrik `schluessel-einschicken` (Begleitschein erstellen · Einschicken · Prüfung und Anfertigung · Rückversand). `/schluessel-einschicken/anmelden` ist Arbeitsseite ohne Kopfbild. Ratgeber R13.

### 3.8 Zylinder: gleichschließend, BKS PZ 88, ABUS Magtec

**`/gleichschliessende-zylinder`** (`gleichschliessende-zylinder/page.tsx`, 818 Zeilen)

- **Kopf:** L19 (16:9). Die Kopf-Bildstelle `gleichschliessend-kopf` mit Generator `zylinder-mass` (`:186-197`) geht aus dem Kopf; die Maßzeichnung steht weiter im Abschnitt Messhilfe. Die Mono-Fakten (`:206-226`) werden Eckdaten nach 2.6. Hauptknopf Bestand „Zylinder zusammenstellen“ zu `/gleichschliessende-zylinder/konfigurator`.
- **Systeme** (`:231`, `:247`): zwei Karten, Bild nur E03 bzw. E04, sonst Textkarte `--surface-muted`, Radius 16.
- **Grundprinzip** (`:265`): Liste mit `GlyphSchluessel` bleibt als Text. Die Zeichnung `gleichschliessend-schema` (drei Türen, ein Schlüssel, etwa `:315`) geht: Sie wiederholt den Satz daneben und ist Dekoration. Den Schnitt `gleichschliessend-stifte` (etwa `:331`, Scrollszene) zeigst du statisch ohne Animation, mit sachlicher Bildunterschrift in Plex Sans; endgültig nach F-09-2.
- **Bauformen** (`:367`): Die Fach-Icons `BAUFORM_ICONS` (`:108`) gehen. An ihre Stelle treten K19, K20, K21 aus `forms[].figure` (dieselben Datensätze wie im Konfigurator, `content/cylinder-catalog.json:38`, `:67`, `:95`), Etikett „KI-generiert · Symbolbild“ (Klärung K-09: im Bild nur bei mindestens 240 px Breite und 160 px Höhe, sonst als Zeile im Kachelfuß, 14 px, echter Text).
- **Messhilfe** (`#messen`, `:505`): `catalog.measuringFigure` (etwa `:578`, `cylinder-catalog.json:15`) bleibt als Funktion, Alert „Maß vor Bestellung prüfen“ bleibt. Davor die Hinweisleiste Messhilfe (Dokument 07, Abschnitt 21) mit Kontur-Knopf zu `/tutorials/profilzylinder-messen` (Dokument 08, Abschnitt 9).
- **Beispiel** (`:584`) und **Optionen** (`:677`): echtes `<table>`, Zeilen ab 40 px (Dokument 04, Abschnitt 10.10), Preise aus dem Katalog unverändert.
- **Nachbestellen** (`:779`): Nachweiskasten (Rote Linie R13) mit dem Bestandstext zur Sicherungskarte.
- Ablauf: Rubrik `sperrschliessung` (Zylinder zusammenstellen · Maße prüfen · Bestellen · Fertigung und Versand). Karte C02 zum Konfigurator (Dokument 10, Abschnitt 6.2). Ratgeber R03, R14, R16. Abschluss: Dunkles Band.
- **Geht:** Nummern „01“ bis „05“ (`:265` ff.), Mono-Bildunterschriften, Mono-H3 in `RubrikAblauf`.

**`/bks-pz-88`, `/bks-pz-88/einzelschliessung`, `/bks-pz-88/sperrschliessung`**

- **Kopf:** E03, sonst ohne Bild. Kopfzeichnung (`bks-pz-88/page.tsx:187-194`) und Generator-Rückfall am Produktbild `bks-pz-88-produkt` (`:275-280`) gehen. Kein generiertes Bild eines Markenprodukts (Festlegung 5, 20).
- Der Hinweis „Ohne Sicherungskarte“ (`:425`) und die FAQ „Bekomme ich eine Sicherungskarte?“ (`:115`) bleiben im Wortlaut; der Hinweis bekommt die Form des Nachweiskastens (Rote Linie R13).
- Konfiguratoren der Unterseiten: Dokument 10, Abschnitt 6.3.

**`/abus-magtec`, `/abus-magtec/einzelschliessung`, `/abus-magtec/gleichschliessend`**

- **Kopf:** E04, sonst ohne Bild. Kopfzeichnung `abus-magtec-kopf` (`abus-magtec/page.tsx:203-210`) geht; Rückfall am Produktbild (`:303-308`) entfällt.
- Abschnitt „Sicherungskarte und Nachbestellung“ (`:471`) bleibt, ohne Nummer „05“ und Augenbraue; Kerntext im Nachweiskasten (Rote Linie R13).
- Konfiguratoren: Dokument 10, Abschnitt 6.4.

### 3.9 Schließanlagen

- **Kopf:** L20 (16:9, Bildstelle `schliessanlagen-kopf`, `schliessanlagen/page.tsx:322`). Der Generator-Rückfall `schliessplan` (`:326`) im Kopf geht.
- **Bleibt als Funktion:** der Schließplan-Planer (`:342-344`, `components/konfigurator/schliessplan-planer.tsx`), der interaktive Schließplan `SchliessplanInteraktiv` (`:37`, Einbindung `:426` laut Analyse vom 04./05.12.2026, nicht im Paket), die Erklärzeichnungen der Systemarten in den Infokästen (`lib/data/bildstellen-liste.ts:70-81`: Schließstellen, Schließplan, Sicherungskarte, Gleichschließung, Z, HS, GHS, erweiterbar), weil der Text sie jeweils erklärt. Neuer Stil nach Dokument 06, Abschnitt 11.
- **Rote Linie R13:** Sicherungskarte, Bestand `:91-101` (Infokasten), `:252`, `:541` (Nachbestellen). Der Kasten steht im Abschnitt Nachbestellen (`:541`).
- Ablauf: Rubrik `schliessanlage` (Türen und Schlüssel planen · Schließplan prüfen · Bestellen oder Angebot · Fertigung). Große Bildkarte C01 zum Konfigurator (Dokument 07, Abschnitt 9, groß). Kachel K08 nur auf der Startseite (Dokument 08). Ratgeber R04, R16, R17. Abschluss: Dunkles Band.
- Konfigurator `/schliessanlagen/konfigurator` und `/schliessplan`: Dokument 10, Abschnitt 6.5.

### 3.10 Zutritt und vier Objektseiten

- `/elektronische-zutrittsloesungen`: **Kopf** L21 (4:3, Bildstelle `zutritt-werkstatt`, heute im Abschnitt Einordnung `:368`; dort entfällt das Bild, damit es nicht doppelt steht). Die Kopfgrafik `ZutrittSignalGrafik` (`:322-323`) geht.
- `zutritt-tuerenuebersicht` (`:626`, Zeichnung 3:2 vor den Fragen) bleibt nur, wenn der Text daneben sie erklärt (prüfen, unsicher); sonst geht sie. `zutritt-transponderverlust` (`components/zutritt/buero-beispiel.tsx:155`, Zeichnung eines Ablaufs) geht; nennt der Bestandstext des Beispiels Schritte, werden sie Schrittpillen (unsicher).
- Objektseiten (Daten `components/zutritt/objekte.ts`, Vorlage `components/zutritt/objekt-seite.tsx`; `ZutrittSignalGrafik` `:73` geht):

| Route | Kopf | weitere |
|---|---|---|
| `/elektronische-zutrittsloesungen/hotels` | L22 (`objekte.ts:99`) | L23 im Abschnitt Planung (`:145`) |
| `/elektronische-zutrittsloesungen/klinik-und-pflege` | L24 (`:207`) | – |
| `/elektronische-zutrittsloesungen/behoerden-und-verwaltung` | L25 | – |
| `/elektronische-zutrittsloesungen/gewerbe-und-betriebe` | L26 | – |

- Rote Linie R13: kein Schlüsselweg im engeren Sinn (Rubrik `elektronische-schliesssysteme`, `nachweis` `keiner`, `rubriken.json:474`); kein Kasten. Ablauf Rubrik `elektronische-schliesssysteme` (Bedarf erfassen · Prüfung und Beratung · Angebot). Karte C03 zum Konfigurator (Dokument 10, Abschnitt 6.6). Ratgeber R08. Abschluss: Dunkles Band (nur Übersicht).

### 3.11 Tür- und Schließtechnik mit 10 Leistungen

- `/tuer-und-schliesstechnik`: **Kopf** L27 (4:3, Bildstelle `tuer-schliesstechnik-kopf`, `tuer-und-schliesstechnik/page.tsx:177`). Generator-Rückfall `tuer-schutz` und `TUER_SCHUTZ_AUSSCHNITT` (`:173-185`) gehen.
- **Übersicht der Leistungen:** zehn Bildkarten mit Bild 4:3 (Dokument 07, Abschnitt 9): Desktop 4 × 284 px (Bild 284 × 213 px), drei Reihen, letzte Reihe linksbündig. Mobil 2er-Raster: Karte 165 px, Bild 165 × 124 px, nur Titel 17/24 px 700, Innenabstand 12 px (Variante `kompakt` von Abschnitt 9; zehn Karten sind für eine Wischleiste zu viele; Dokument 11 bestätigt).
- **Leistungsseiten** `[slug]` (Daten `content/service-pages.json`, Feld `image` je Eintrag):

| Slug (Zeile) | Kopf | Feld `image` |
|---|---|---|
| `profilzylinder-und-spezialzylinder` (`:4`) | L30 | `:14` |
| `einsteckschloesser` (`:39`) | L31 | `:49` |
| `mehrfachverriegelungen` (`:74`) | L32 | `:84` |
| `schutzbeschlaege` (`:109`) | L33 | `:119` |
| `tuerzusatzschloesser` (`:144`) | L34 | `:154` |
| `tuerschliesser` (`:179`) | L35 | `:189` |
| `panik-und-fluchttuertechnik` (`:214`) | L36 | `:224` |
| `reparatur-und-austausch` (`:249`) | L37 | `:259` |
| `technische-beratung` (`:284`) | L38 | `:294` |
| `montage-und-anpassung` (`:319`) | L39 | `:329` |

- Je Seite: Kopf mit `title`, Lead `summary`, Hauptknopf `ctaLabel` „Anfrage starten“ zu `ctaHref` (Bestand). `bullets` als Haken-Liste. Kasten „So läuft es ab“ (`[slug]/page.tsx:110-123`) ohne Mono-Etikett; `process.label` und `hint` als H3 und Satz. Keine Pillen, keine FAQ. „Ebenfalls im Bereich“ (bis vier) als kleine Bildkarten.
- Rote Linie R13: Rubrik `tuer-und-schliesstechnik` `nachweis` `keiner` (`rubriken.json:785`). Für `profilzylinder-und-spezialzylinder` siehe F-09-5.
- Ratgeber: R07 und R06 auf allen zehn; zusätzlich R03 und R14 auf `profilzylinder-und-spezialzylinder`.

### 3.12 Sicherheitstechnik mit 7 Bereichen und Sicherheitscheck

- `/sicherheitstechnik`: **Kopf** L28 (4:3, Bildstelle `sicherheitstechnik-hauseingang`, heute im Abschnitt Ablauf `sicherheitstechnik/page.tsx:201`; dort entfällt es). Sieben Bildkarten 4:3, Desktop 4 + 3, mobil 2er-Raster `kompakt` wie 3.11. Große Bildkarte C06 zum Sicherheitscheck. Ablauf Rubrik `sicherheitstechnik` (Anfrage stellen · Beratung · Angebot). Ratgeber R06, R08. Abschluss: Dunkles Band.

| Slug (Zeile in `service-pages.json`) | Kopf | Feld `image` |
|---|---|---|
| `videoueberwachung` (`:354`) | L40 | `:364` |
| `alarmtechnik` (`:389`) | L41 | `:399` |
| `aussenhautsicherung` (`:424`) | L42 | `:434` |
| `mechanischer-schutz` (`:459`) | L43 | `:469` |
| `smarte-funktionen` (`:494`) | L44 | `:504` |
| `panik-und-alarmtaster` (`:529`) | L45 | `:539` |
| `kombinierte-konzepte` (`:564`) | L46 | `:574` |

- `[slug]`: wie 3.11, Hauptknopf Bestand „Sicherheitscheck starten“ zu `/sicherheitstechnik/sicherheitscheck`. **Geht:** Augenbrauen (`[slug]/page.tsx:99`, `:114`, `:197`, `:232`), Mono-Etikett (`:132`).
- `/sicherheitstechnik/sicherheitscheck`: Arbeitsseite ohne Kopfbild, Schrittpillen aus `FlowShell` (Dokument 10, Abschnitt 6.7). **Bleibt:** Zeichnung `sicherheitscheck-oeffnungen` (`sicherheitscheck.tsx:187`, `page.tsx:83`) als Funktion im Infokasten „leicht erreichbar“.
- Kein Nachweiskasten (Rote Linie R13; kein Schlüsselweg).

### 3.13 Service und Termin, Vor-Ort, Kontakt, Beratung, Partner

- `/service-und-termin`: **Kopf** B04 (16:9). Die Kopfgrafik `AblaufGrafik` (`service-und-termin/page.tsx:157-160`) geht; `PHASEN_SCHRITTE` (Bestand) werden Schrittpillen im ersten Abschnitt. Abschluss: Dunkles Band. `/anfrage` und `/terminstatus`: Arbeitsseiten ohne Kopfbild.
- `/service-und-termin/vor-ort`: **Kopf** L29 (4:3, Bildstelle `vor-ort-montage`, heute neben dem Ablauf `vor-ort/page.tsx:168`; dort entfällt es). Erreichbarkeit nur im Wortlaut. Rote Linie R13: Nachweis im Bestand vorhanden (`vor-ort/page.tsx:179-183`, `Alert` „Nachweis der Verfügungsberechtigung“); der Kasten ist Pflicht und bleibt im Wortlaut erhalten.
- `/service-und-termin/kontakt`: **Kopf** E01 (`kontakt-eingang`, `kontakt/page.tsx:179`), nur Echtfoto; ohne E01 ohne Bild. Anfahrtsskizze (`:190`) bleibt als Funktion. Anschrift, Telefon, Erreichbarkeit unverändert aus den Einstellungen (G9).
- `/beratung`: Kopf ohne Bild (keine ID, F-09-4). Formular unverändert.
- `/partner-werden`: **Kopf** B03 (16:9). Unterseiten `auftraege-erhalten`, `kfz-betriebe`, `kooperation`, `netzwerk-deutschland` (Vorlage `components/partner/gewinnung-seite.tsx`): Kopf ohne Bild (F-09-4); `AblaufGrafik` (`:156-161`) geht und wird Schrittpillen aus denselben Schrittdaten.

### 3.14 Ratgeber, Tutorials, Standorte

- `/ratgeber`: Kopf ohne Bild; Ratgeber-Karten R01 bis R08 (Dokument 07, Abschnitt 15), 3 Spalten.
- `/ratgeber/[slug]`: **Kopf** das Bild des Beitrags (`content/guides.json`, Feld `image`), 16:9 im geteilten Kopf: `autoschluessel-verloren-was-tun` R01, `unterschied-kopie-und-programmierung` R02, `zylinder-richtig-ausmessen` R03, `welche-schliessanlage-passt` R04, `schluesselcode-finden` R05, `einbruchschutz-wo-anfangen` R06, `schluessel-verloren-wohnung` R07, `mechanisch-oder-elektronisch` R08. Kopfzeichnung und Profillinie (`ratgeber/[slug]/page.tsx:128`) gehen. Fließtext 18/29 px, Spalte 720 px.
- `/tutorials`: Kopf ohne Bild; Karten R09 bis R18. `/tutorials/[slug]`: Kopf mit dem Vorschaubild (neues Feld in `content/tutorials.json`, additiv, Dokument 12, Abschnitt 5.2): `schluessel-richtig-fotografieren` R09, `autoschluessel-richtig-fotografieren` R10, `angaben-im-fahrzeugschein` R11, `so-funktioniert-schluessel-nach-code` R12, `schluessel-richtig-einschicken` R13, `profilzylinder-messen` R14, `not-und-gefahrenfunktion` R15, `was-bedeutet-gleichschliessend` R16, `hs-und-ghs` R17, `gehaeuseumbau` R18. Zeichnungen im Tutorial (Maß A/B, Schemata) bleiben, wo der Text sie erklärt.
- `/standorte`: Kopf ohne Bild. Die Kopfzeichnung `standorte-kopf` (`standorte/page.tsx:58`) geht; kein generiertes Bild (Karte später, G-42).
- `/standorte/[city]`: Kopf ohne Bild; `EinsatzradiusZeichnung` (`:146`) bleibt bis zur Karte. Keine Ortsfotos, die einen Laden andeuten (R9). Inhalt und Anzahl der Ortsseiten bleiben (R2 prüft Dokument 20).

### 3.15 Rechtliches

`/rechtliches/agb`, `/datenschutz`, `/impressum`, `/versand-und-zahlung`, `/widerruf`, `/widerruf/erklaeren`, `/cookie-einstellungen`: **nur Gestaltung.** Kopf ohne Bild, ohne Haken und ohne Knopf. Fließtext 17/27 px in einer Spalte 720 px, Zwischenüberschriften H2 28/32 px bzw. H3 20/26 px, Tabellen als `<table>` mit Zeilen ab 40 px. Inhalt, Reihenfolge, Pflichtangaben, Formular „Vertrag widerrufen“ und Cookie-Schalter bleiben in Text und Verhalten unverändert (G9, Rote Linie R10). Kein FAQ, kein Band, keine Ratgeber.

### 3.16 404 und Fehler

- `not-found.tsx`, `[...unbekannt]/page.tsx`, `error.tsx` über `components/layout/fehler-ansicht.tsx`: **Kopf** B05 (16:9) im geteilten Kopf. `StiftzuhaltungGrafik` und Profillinie (`fehler-ansicht.tsx:46`, `:54`) gehen.
- Text Bestand: Kicker „Fehler 404“ (trägt Information, darum als Zeile 14/20 px 600 `--accent` in normaler Schreibung, keine Versalien mit Laufweite, Klärung K-11), H1 „Diese Seite gibt es nicht.“ (`not-found.tsx:12-14`). Darunter Suchfeld (Dokument 07, Abschnitt 4, falls F-07-3 Ja) und drei Textlinks zu Startseite, Autoschlüssel, Shop.
- `error.tsx`: ohne Bild, damit sie ohne Bildimport sicher lädt.

### 3.17 Bestell- und Auftragsseiten

`/bestellung/[id]`, `/auftrag-bestaetigen/[id]`: Arbeitsseiten ohne Bild; Gestaltung in Dokument 10, Abschnitt 7.3.

---

## 4. Zeichnungen: bleibt als Funktion, geht als Dekoration

| Zeichnung | Fundstelle | Urteil | Ersatz |
|---|---|---|---|
| `SchluesselartenReihe` im Kopf | `autoschluessel/page.tsx` etwa `:344` | geht | L01 im Kopf |
| `AutoschluesselAufbau` | `autoschluessel/page.tsx` etwa `:429` | geht | L05 mit nummerierter Liste |
| `SchluesselartenReihe` im Assistenten | `autoschluessel/anfrage/assistent.tsx:1202` | bleibt als Auswahl, Bilder K15 bis K18 | Option-Karten |
| `autoschluessel-bart-zeichnung` | `schluesselbart-fraesen/page.tsx:30`, `lib/data/bildstellen-liste.ts:38` | bleibt (erklärt Einschnitte und Tiefen) | neuer Stil |
| Upload-Beispiele | `components/visual/generators/foto-beispiel.tsx:41` | bleibt bis E07 | später E07 |
| `CodeFundstelleGrafik` im Kopf | `schluessel-nach-code/page.tsx:206-213` | geht | L16 |
| `CodeFundstelleInteraktiv` | `schluessel-nach-code/[slug]/page.tsx:327` | bleibt | neuer Stil |
| `SchluesselGrafik` | `schluessel-nach-vorlage/page.tsx:245-252` | geht | L17 im Kopf |
| Maß A/B im Kopf, Generator-Rückfall am Produktbild | `gleichschliessende-zylinder/page.tsx:186-197`, `bks-pz-88/page.tsx:187-194`, `:280`, `abus-magtec/page.tsx:203-210`, `:308` | geht | L19 bzw. E03/E04 oder kein Bild |
| `measuringFigure` | `gleichschliessende-zylinder/page.tsx` etwa `:578` | bleibt (Messhilfe) | neuer Stil |
| `gleichschliessend-schema` | etwa `:315` | geht | Text |
| `gleichschliessend-stifte` | etwa `:331` | statisch, F-09-2 | – |
| `BAUFORM_ICONS` | `:108`, `:367` | geht | K19 bis K21 |
| Schließplan im Kopf | `schliessanlagen/page.tsx:318-326` | geht | L20 |
| Schließplan-Planer, `SchliessplanInteraktiv`, Infokasten-Schemata | `:342-344`, `:426`, `bildstellen-liste.ts:70-81` | bleibt | neuer Stil |
| `ZutrittSignalGrafik` | `elektronische-zutrittsloesungen/page.tsx:322-323`, `components/zutritt/objekt-seite.tsx:73` | geht | L21 bis L26 |
| `zutritt-transponderverlust` | `components/zutritt/buero-beispiel.tsx:155` | geht | Schrittpillen |
| `zutritt-tuerenuebersicht` | `elektronische-zutrittsloesungen/page.tsx:626` | bleibt nur mit Bezug im Text (unsicher) | – |
| `tuer-schutz` im Kopf | `tuer-und-schliesstechnik/page.tsx:173-185` | geht | L27 |
| `sicherheitscheck-oeffnungen` | `sicherheitscheck/sicherheitscheck.tsx:187` | bleibt | neuer Stil |
| `AblaufGrafik` | `service-und-termin/page.tsx:157-160`, `components/partner/gewinnung-seite.tsx:156-161` | geht | Schrittpillen |
| Kopfzeichnungen Standorte, Ratgeber, Modellseite | `standorte/page.tsx:58`, `ratgeber/[slug]/page.tsx:128`, `autoschluessel/marken/[make]/[model]/page.tsx:288` | geht | kein Bild bzw. R01 bis R08 |
| `EinsatzradiusZeichnung`, `kontakt-anfahrt` | `standorte/[city]/page.tsx:146`, `service-und-termin/kontakt/page.tsx:190` | bleibt bis Karte mit Rechten (G-42) | – |
| `StiftzuhaltungGrafik`, Profillinie | `components/layout/fehler-ansicht.tsx:46`, `:54` | geht | B05 |
| Fach-Icon, Augenbraue, Profillinie im Kopf | `components/layout/page-header.tsx:69-77`, `:85`, `:88`, `:90` | geht | Kopf nach 2.3 |
| Bildrückfall | `components/ui/image-placeholder.tsx:63-94`, `kopf-bildstelle.tsx` | geht | Bildrahmen |

Vor dem Abbau listest du mit `grep -rn "visual/generators/" src` jede Einbindung und ordnest sie hier oder in Dokument 06, Abschnitte 10 und 11, zu. Gelöscht wird erst ohne Fundstelle; der Test wird ein Negativtest (Dokument 06, Abschnitt 14).

---

## 5. Alle Routen mit Kopfbild

Spalte **RL R13** (Rote Linie R13): x = Hinweiskasten Pflicht (Ort nach 2.4), n = Kasten im Abschnitt Nachbestellen (Sicherungskarte), – = keiner. Spalte Kopf: „–“ = ohne Bild. „Dok 10“ = Gestaltung in Dokument 10.

| Route | Kopf | RL R13 | Vorlage |
|---|---|---|---|
| `/` | H01, H02 oder H03 (D-HERO) | – | Dok 08 |
| `/autoschluessel` | L01 (F-09-1) | x | Themenwelt |
| `/autoschluessel/nachmachen` · `/programmieren` · `/kopieren` · `/funkschluessel` · `/smart-key` · `/schluesselbart-fraesen` · `/schluesselverlust` · `/fahrzeugoeffnung` | L08 · L09 · L06 · L04 · L12 · L10 · L11 · L14 | x | Leistung |
| `/autoschluessel/marken` · `/marken/[make]` · `/marken/[make]/[model]` | L54 · – · – (E08) | x | Leistung |
| `/autoschluessel/gehaeuse` · `/autoschluessel/customizing` | L52 · L53 | x | Leistung |
| `/motorradschluessel` · `/roller-und-kleinstfahrzeuge` · `/e-scooter` · `/seniorenmobile` · `/fahrradschluessel` | L47 · L48 · L49 · L50 · L51 | x | Leistung |
| `/schluessel-nach-code` · `/schluessel-nach-vorlage` · `/schluessel-einschicken` | L16 · L17 · L18 | x | Leistung |
| Arbeitsseiten mit Schlüsselweg: `/autoschluessel/anfrage`, `/autoschluessel/fahrzeug-nicht-gefunden`, `/autoschluessel/termin-buchen/[id]`, `/autoschluessel/gehaeuse/anfrage`, die fünf `…/anfrage` der Fahrzeugklassen, `/schluessel-nach-vorlage/anfrage`, `/schluessel-einschicken/anmelden` | – | x | Arbeitsseite |
| `/autoschluessel/gehaeuse/teile`, `/schluessel-nach-code/[slug]`, `/schluessel-nach-code/hersteller/[hersteller]`, `/schluessel-nach-code/kategorie/[kategorie]` | – | x | Dok 10 |
| `/gleichschliessende-zylinder` · `/schliessanlagen` | L19 · L20 | n | Themenwelt |
| `/bks-pz-88` · `/abus-magtec` | E03 oder – · E04 oder – | n | Leistung |
| `/gleichschliessende-zylinder/konfigurator`, `/bks-pz-88/einzelschliessung`, `/bks-pz-88/sperrschliessung`, `/abus-magtec/einzelschliessung`, `/abus-magtec/gleichschliessend`, `/schliessanlagen/konfigurator/schliessplan` | – | – | Dok 10 |
| `/schliessanlagen/konfigurator` | – | x (Schritt Unterlagen) | Dok 10 |
| `/elektronische-zutrittsloesungen` | L21 | – | Themenwelt |
| `/elektronische-zutrittsloesungen/hotels` · `/klinik-und-pflege` · `/behoerden-und-verwaltung` · `/gewerbe-und-betriebe` | L22 · L24 · L25 · L26 | – | Leistung |
| `/elektronische-zutrittsloesungen/konfigurator` | – | – | Dok 10 |
| `/tuer-und-schliesstechnik` · `/tuer-und-schliesstechnik/[slug]` (10) | L27 · L30 bis L39 | F-09-5 | Themenwelt · Leistung |
| `/sicherheitstechnik` · `/sicherheitstechnik/[slug]` (7) | L28 · L40 bis L46 | – | Themenwelt · Leistung |
| `/sicherheitstechnik/sicherheitscheck`, `/service-und-termin/anfrage`, `/service-und-termin/terminstatus`, `/beratung` | – (F-09-4 für `/beratung`) | – | Arbeitsseite |
| `/service-und-termin` · `/service-und-termin/vor-ort` · `/service-und-termin/kontakt` | B04 · L29 · E01 oder – | vor-ort: Bestandstext `vor-ort/page.tsx:179-183`, Kasten Pflicht | Themenwelt · Leistung |
| `/partner-werden` · vier Unterseiten | B03 · – | – | Leistung |
| `/ratgeber` · `/ratgeber/[slug]` (8) | – · R01 bis R08 | – | Liste · Beitrag |
| `/tutorials` · `/tutorials/[slug]` (10) | – · R09 bis R18 | – | Liste · Beitrag |
| `/standorte` · `/standorte/[city]` | – · – | – | Leistung |
| `/shop`, `/artikel`, `/artikel/kategorie/[slug]`, `/artikel/[slug]`, `/warenkorb`, `/kasse`, `/bestellung/[id]`, `/auftrag-bestaetigen/[id]` | – | – | Dok 10 |
| `/rechtliches/agb`, `/datenschutz`, `/impressum`, `/versand-und-zahlung`, `/widerruf`, `/widerruf/erklaeren`, `/cookie-einstellungen` | – | – | Rechtliches |
| `/[...unbekannt]`, 404 | B05 | – | Fehler |

Das sind alle 93 Routen aus `src/app/(site)`.

---

## 6. Umsetzung in Schritten

1. **Voraussetzungen:** Bildrahmen, KI-Etikett, Schrittpillen, Hinweiskasten `nachweis`, Akkordeon, Sektionskopf (Dokument 07) gebaut; die Bilder der Musterseiten (Abschnitt 3.1, 3.2) liegen freigegeben in `src/bilder/` (Dokument 17). Fehlt ein Bild, bleibt der Kopf ohne Bild.
2. **Kopf:** `page-header.tsx` nach 2.3; `page-header.test.tsx` fachlich anpassen (Dokument 06, Abschnitt 14).
3. **Vorlage:** `leistungs-vorlage.tsx` nach 2.2 bis 2.7; neuer Test `leistungs-vorlage.test.tsx`: Reihenfolge der Abschnitte, eine H1, kein FachIcon, keine Augenbraue, kein `sm24-nummer`, höchstens ein dunkles Band, höchstens ein `fetchPriority="high"`, Nachweiskasten (Rote Linie R13) auf allen Routen mit x oder n in der Spalte RL R13 (Abschnitt 5).
4. **Musterseiten:** `/autoschluessel` und `/autoschluessel/nachmachen`. CHROME prüft auf 390 und 1440 px; **H-6** Freigabe durch den Inhaber.
5. **Nach H-6, in dieser Reihenfolge:** übrige Autoschlüssel-Leistungen und Assistent; Fahrzeugklassen; Gehäuse und Customizing; Code, Vorlage, Einschicken; Zylinder und Schließanlagen; Zutritt; Tür; Sicherheit; Service, Kontakt, Partner, Beratung; Ratgeber, Tutorials, Standorte; Rechtliches; 404.
6. **Abbau:** erst wenn `grep` keine Fundstelle mehr zeigt (Abschnitt 4). Danach Props `eyebrow`, `bereich`, `rubrik`, `visual` aus `PageHeader` entfernen.
7. **Prüfkette je Gruppe:** `npm run typecheck`, `npm run lint`, `npm run test:unit` über die Datenweiche; `seitenstruktur.test.ts`, `schriftstufen.test.ts`, `area-theme.test.ts` bleiben grün und werden nur fachlich angepasst (G8). Danach Sichtprüfung durch CHROME nach Dokument 20.

---

## 7. Offene Fragen an den Inhaber

- **F-09-1:** Soll der Kopf von `/autoschluessel` das helle Szenenbild L01 (drei Schlüsselarten) zeigen oder, falls Sie ein anderes Startseitenbild wählen, das dunkle Bild H03 (Stillleben in der blauen Stunde) als Ausschnitt? **Empfehlung:** L01, weil alle Leistungsseiten dann dieselbe helle Bildfamilie und denselben Kopf haben. **Folge ohne Antwort:** L01; H03 bleibt Alternative für die Startseite.
- **F-09-2:** Die Schnittzeichnung „Schlüssel richtet die Stifte aus“ auf `/gleichschliessende-zylinder` erklärt, warum ein Schlüssel alle Zylinder schließt. Behalten (ruhig, ohne Bewegung) oder streichen? **Empfehlung:** behalten, weil der Text daneben sie erklärt und sie keine Dekoration ist. **Folge ohne Antwort:** bleibt als ruhige Zeichnung ohne Scrollbewegung.
- **F-09-3:** Auf `/autoschluessel/customizing` (und überall, wo eine Seite heute keinen eigenen Nachweistext hat, die Rubrik aber einen Nachweis fordert) fehlt der Satz zum Berechtigungsnachweis. Freigabe für diesen Text? Entwurf, Freigabe Inhaber: „Für Arbeiten an einem Fahrzeugschlüssel zeigen Sie uns Ihren Ausweis und den Fahrzeugschein. Steht das Fahrzeug nicht auf Ihren Namen, brauchen wir zusätzlich eine Vollmacht des Halters.“ **Empfehlung:** freigeben; er folgt dem Wortlaut der übrigen Autoschlüssel-Seiten. **Folge ohne Antwort:** Der Kasten zeigt die vorhandene Kurzfassung der Rubrik „Fahrzeugschein auf den Besteller oder Vollmacht“ (`lib/rubriken.ts:57`).
- **F-09-4:** Für `/beratung`, die vier Partner-Unterseiten, die Übersichten `/ratgeber`, `/tutorials`, `/standorte` und für `/service-und-termin/kontakt` ohne Eingangsfoto gibt es kein Kopfbild. So lassen oder neue Motive in Auftrag geben (zum Beispiel B02 auch für `/beratung`)? **Empfehlung:** so lassen; ein ruhiger Kopf ohne Bild ist ehrlicher als ein Bild ohne Aussage. **Folge ohne Antwort:** Kopf ohne Bild.
- **F-09-5:** Soll die Tür-Leistung „Profilzylinder und Spezialzylinder“ den Hinweis auf die Sicherungskarte zeigen (Nachschlüssel und Nachbestellung nur mit Karte), obwohl die Rubrik Tür- und Schließtechnik heute „kein Nachweis“ führt? **Empfehlung:** ja, mit dem Bestandstext von `/gleichschliessende-zylinder` (Nachbestellen). **Folge ohne Antwort:** kein Kasten auf dieser Seite.
- **F-09-6:** Marken- und Modellseiten bleiben ohne Kopfbild, bis Sie echte Werkstattfotos je Marke liefern (E08). Einverstanden? **Empfehlung:** ja; ein generiertes Bild mit Fahrzeugmarke ist ausgeschlossen (Rote Linie R12), und dasselbe Bild auf allen Seiten sagt nichts. **Folge ohne Antwort:** ohne Kopfbild.
- **F-09-7:** Die Fahrzeugklasse Motorrad hat zwei Bilder (L47 Zündschloss, F02 Motorrad freigestellt); die Bildliste (Dokument 12, Anhang A) nennt beide für den Kopf. Gilt L47 im Kopf und F02 nur als Kachel? **Empfehlung:** ja, damit alle Köpfe Szenenbilder sind. **Folge ohne Antwort:** L47 im Kopf, F02 als Kachel.

---

## 8. Prüfliste

- [ ] Musterseiten zuerst, H-6 vor allen weiteren Seiten.
- [ ] Jede Leistungsseite nutzt Kopf (2.3) und Vorlage (2.2), auch Tür und Sicherheit.
- [ ] Kein Fach-Icon, keine Augenbraue, keine Abschnittsnummer, keine Profillinie, keine Mono-Beschriftung außer Codes und Maßen.
- [ ] Kopfbild je Route wie in Abschnitt 5; keine erfundene Bild-ID; fehlendes Bild ergibt Kopf ohne Bild.
- [ ] Jedes generierte Bild mit KI-Etikett (im Bild ab 240 × 160 px Darstellung, sonst Zeile „KI-generiert“ im Kachelfuß, Klärung K-09), Alt-Text endet mit „(KI-generiert)“; K19 bis K21 mit „KI-generiert · Symbolbild“.
- [ ] BKS PZ 88 und ABUS Magtec nur mit Echtfoto E03/E04, sonst ohne Bild; kein Generator-Rückfall.
- [ ] Nachweiskasten (Rote Linie R13) auf jeder Route mit x oder n (Abschnitt 5), Text unverändert, nicht doppelt.
- [ ] Schrittpillen nur aus `rubriken.json`; keine erfundenen Schritte.
- [ ] Preise, Fristen, Anzahlung, Vorlauf nur über vorhandene Felder; keine Zahl im Code.
- [ ] Erreichbarkeit nur im Wortlaut der Einstellungen; Dunkles Band höchstens einmal je Seite.
- [ ] Funktionszeichnungen (Abschnitt 4) im neuen Stil; Dekorationen entfernt, Negativtests vorhanden.
- [ ] Rechtliches: nur Typografie; Text und Widerrufsformular unverändert.
- [ ] Höchstens ein `fetchPriority="high"` je Seite; `sizes` an jedem Bild.
- [ ] Typecheck, Lint, Unit-Tests grün; keine Prüfung gelockert (G8).
- [ ] Mobil 390 px: Bild oben, Text darunter, Knopf volle Breite, Trefferflächen ab 44 px.
- [ ] Offene Fragen F-09-1 bis F-09-7 an Dokument 20 übergeben.
