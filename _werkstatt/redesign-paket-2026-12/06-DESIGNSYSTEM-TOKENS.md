# 06 · Designsystem und Tokens

| Feld | Inhalt |
|---|---|
| Zweck | Endgültige Werte für Farbe, Schrift, Abstände, Raster, Radien, Schatten, Umbruchpunkte und Bewegung; was entfällt, was bleibt; Code-Ausschnitte; fachliche Anpassung der Tests |
| Leser | CODE (Umsetzung), Inhaber (Farbentscheidung D-FARBE, Abschnitte 2 und 15) |
| Abhängigkeiten | 01, 02, 03, 04, 05, 12, 13; nachgelagert 07, 08, 09, 10, 11, 17, 20 |
| Stand | 05.12.2026 |

---

## 0. So liest du dieses Dokument

- Alle Werte sind verbindlich, außer sie sind als „unsicher“ markiert oder an eine Entscheidung (D-…) gebunden.
- Farben stehen wie im Bestand als OKLCH-Tripel „L C H“ (`src/app/(site)/globals.css:90-199`), dazu gerundetes Hex. Tailwind liest sie als `oklch(var(--x) / <alpha-value>)` (`tailwind.config.ts:29-105`).
- Kontraste nach WCAG 2.x: Text mindestens 4,5:1; große Schrift (ab 24 px, oder ab 18,66 px fett) 3:1; Ränder von Bedienelementen und Grafik 3:1.
- Fehlt dir ein Wert, erfindest du keinen (S2). Du meldest `[CODE] 06-<Abschnitt> · Wert fehlt: …`.
- G9 gilt: Wortmarke (Form, Größe), Preise, Rechtstexte, Firmendaten, Zahl-, Konto- und Einwilligungsverhalten bleiben. G8 gilt: Tests werden nie gelockert.

## 1. Grundsätze

1. **Eine Handlungsfarbe.** `--primary` färbt nur Hauptknopf, Pfeil der Aufgaben-Kachel und Zahlkreis der Schrittpillen. Die „24“ bekommt ein eigenes Token `--wortmarke-24`.
2. **Markenblau für Orientierung.** `--accent` wird SM24-Markenblau #123780 (heute Petrol, `globals.css:123`; nur 1 Fundstelle `text-accent`, 5 `accent-soft`). Es färbt Links, Kicker, Auswahl, Haken, Balken der Hinweiskästen.
3. **Hell als Normalfall.** Dunkle Flächen nur für Hero, Topbar, Beratungsband und erste Menüspalte (A-078, Dokument 03, Abschnitt 2.4).
4. **Additiv.** Bestehende Token-Namen bleiben. Neu: `--radius-karte`, `--radius-knopf`, `--radius-feld`, `--radius-bild`, `--schatten-karte`, `--shell-max-shop`, `--wortmarke-24`, `--text-wortmarke`, `--text-seitentitel`, `--space-section-unten`, `--kopf-kompakt`.
5. **Keine Fremdpaletten.** Kein Tailwind-Standardton (etwa `orange-700` #C2410C, `orange-600` #EA580C), kein Lila oder Indigo, keine Verläufe, kein Glas (S2, S3).
6. **Ohne Antwort auf D-FARBE gilt Variante B.** A ist vollständig vorbereitet und an einer Stelle schaltbar (Abschnitt 12.3), sobald CODE jede Verwendung von `primary` eingeordnet hat: Links und Markierungen auf `--accent`, nur Handlungen auf `--primary` (Abschnitt 13, Schritt 2; Dokument 04, Abschnitt 13; Klärung K-25, Dokument 20).

## 2. Farbe

### 2.1 Rollen

| Token | erlaubt | nie |
|---|---|---|
| `--background`, `--surface`, `--card` | Seite, Karten, Kopf, Felder | – |
| `--surface-muted` | Sektionsgrund hell, Kategorie-Kachel, Hinweis- und Optionskasten | Rahmenersatz |
| `--surface-sunken` | Fuß | Grund für Orange als normalen Text (A) |
| `--surface-ink` | Hero-Grund, Topbar, Beratungsband, Menüspalte 1, Text des KI-Etiketts | große Flächen auf Inhaltsseiten |
| `--foreground-muted`, `--foreground-subtle` | Unterzeilen, Kartentext, Hilfetext, Metadaten | Preise, Pflichtangaben |
| `--border` | Kartenrand, Trennlinie | Rand von Bedienelementen |
| `--border-strong`, `--input` | Felder, Kontur-Knopf, Auswahlkacheln | Dekoration |
| `--ring` | jeder Fokus | Dekoration |
| `--primary` | Hauptknopf, Kachelpfeil, Zahlkreis, Sprunglink, Kaufleiste | Links, Fließtext, Kicker, Flächen größer als ein Knopf |
| `--accent` | Links, Kicker, Auswahl, Haken, Balken, Hervorhebung | – |
| `--wortmarke-24` | „24“ in Kopf und Fuß | alles andere |
| `--success`, `--warning`, `--danger`, `--info` | Status, Meldungen, Fehltext | Marke, Dekoration |
| `--area` | Linien der Funktionszeichnungen (Maß A/B, Schließplan, Code-Fundstelle) | Text unter 18,66 px fett |

### 2.2 Gemeinsamer Satz (beide Varianten, hell)

Unverändert bleiben: `--surface` und `--card`, `--popover` (1 0 0, #FFFFFF), `--surface-ink` (0.2581 0.041 265.9, #1A2338), `--plakette`, `--foreground`, `--secondary-foreground`, `--card-foreground`, `--popover-foreground` (0.2497 0.0366 266, #192133), `--foreground-muted` und `--muted-foreground`, `--info` (0.4654 0.0347 262.8, #4F5A6D), `--ring` (0.58 0.19 262, #3672E9), `--accent-foreground` (Weiß), `--success` / `-soft` (#246F4C / #E9F5EE), `--warning` / `-soft` (#894F08 / #FBF0E6), `--danger`, `--destructive` / `--danger-soft` (#A72B2B / #FBEFED), `--shadow-color` (#1C2740), `--area` (0.52 0.17 262, #2E62C9).

| Token | oklch neu | Hex neu | heute | Grund |
|---|---|---|---|---|
| `--background` | 1 0 0 | #FFFFFF | #FAFBFD | Weiß wie sicher24 |
| `--surface-muted`, `--info-soft` | 0.972 0.003 255 | #F4F6F8 | #F2F6FB | fast farblos (F-06-3) |
| `--surface-sunken` | 0.945 0.005 255 | #EBEDF0 | 0.9377 0.0123 255 | fast farblos |
| `--secondary`, `--muted` | 0.955 0.006 255 | #EDF0F4 | 0.9487 0.0137 255 | fast farblos |
| `--foreground-subtle` | 0.515 0.03 260 | #5E6879 | 0.5408 0.0295 259.9 | alter Wert hätte auf dem neuen `--surface-sunken` nur 4,29:1, neu 4,79:1 |
| `--foreground-inverse` | 1 0 0 | #FFFFFF | #FAFBFD | Weiß |
| `--border` | 0.922 0.006 255 | #E3E5E9 | 0.9091 0.0162 255 | nur Trennlinie |
| `--border-strong`, `--input` | 0.62 0.02 258 | #7F8792 | #B7C3D1 (1,79:1), #CBD5E2 (1,49:1) | **Befund behoben:** Feldränder heute unter 3:1, neu 3,64:1 |
| `--accent` | 0.36 0.13 262 | #123780 | 0.485 0.069 209.4 (Petrol) | Markenblau |
| `--accent-soft` | 0.96 0.018 262 | #EBF2FE | 0.96 0.013 209.4 | Tönung Markenblau |

### 2.3 Variante B „Nur Blau“ (Standard)

| Token | oklch | Hex | Begründung |
|---|---|---|---|
| `--primary` | 0.36 0.13 262 | #123780 | Live-Stand; Weiß darauf 11,12:1 |
| `--primary-hover` | 0.29 0.11 262 | #092661 | Live-Stand; 14,36:1 |
| `--primary-soft` | 0.96 0.018 262 | #EBF2FE | Live-Stand |
| `--primary-foreground` | 1 0 0 | #FFFFFF | – |
| `--wortmarke-24` | 0.52 0.17 262 | #2E62C9 | heute schon die „24“ im Kopf (`text-area`); 2,83:1 gegen die Tinte. #123780 hätte nur 1,44:1 und verschmölze mit „SCHLÜSSELMACHER“ |

In B sind `--primary` und `--accent` gleich. Die Umstellung der Links auf `--accent` (Abschnitt 13, Schritt 2) ist daher in B unsichtbar und macht A zu einer Ein-Zeilen-Änderung.

### 2.4 Variante A „Blau + Orange“

| Token | oklch | Hex | Begründung |
|---|---|---|---|
| `--primary`, `--wortmarke-24` | 0.555 0.168 41 | #C04606 | früheres SM24-Markenorange (FA-04; Rechenprobe in `src/lib/visual/area-theme.test.ts:124`); kein Tailwind-Wert; Weiß darauf 5,12:1 |
| `--primary-hover` | 0.49 0.15 41 | #A33901 | Weiß darauf 6,70:1 |
| `--primary-soft` | 0.965 0.017 52 | #FDF1E9 | Orange darauf 4,61:1 |
| `--primary-foreground` | 1 0 0 | #FFFFFF | – |

Orange steht nur auf Hauptknopf, Kachelpfeil, Zahlkreis und „24“; nie auf Links, Fließtext, Kicker, Fokus, Status oder Feldrändern. Als Text oder Glyphe unter 18,66 px fett nur auf `--background`, `--surface`, `--surface-muted`: Auf `--surface-sunken` erreicht #C04606 nur 4,36:1. Die „24“ im Fuß (`site-footer.tsx:78`, `text-title font-bold`, mindestens 19 px fett) ist große Schrift und besteht dort gegen 3:1. Orange gegen Markenblau: 2,17:1 und deutlicher Helligkeitsabstand; Bedeutung trägt nie die Farbe allein.

### 2.5 Dunkle Fläche `.flaeche-dunkel`

Ersetzt `.buehne` und `.buehne-licht` (`globals.css:208-312`). Sie belegt jedes helle Token neu, ohne Verlauf und Licht (S3).

| Token | oklch | Hex |
|---|---|---|
| `--background` | 0.2581 0.041 265.9 | #1A2338 |
| `--surface`, `--card`, `--popover` | 0.29 0.045 265 | #202B42 |
| `--surface-muted`, `--muted`, `--info-soft` | 0.31 0.045 265 | #253047 |
| `--secondary` | 0.32 0.045 265 | #28324A |
| `--surface-sunken`, `--surface-ink` | 0.22 0.035 265 | #131A2B |
| `--foreground` und hellgrundige `*-foreground` | 0.985 0.004 255 | #F8FAFD |
| `--foreground-muted`, `--muted-foreground`, `--info` | 0.85 0.02 255 | #C5CFDB |
| `--foreground-subtle` | 0.79 0.025 255 | #B0BCCB |
| `--foreground-inverse`, `--primary-foreground`, `--accent-foreground`, `--area-foreground`, `--destructive-foreground` | 0.2581 0.041 265.9 | #1A2338 |
| `--border` | 0.38 0.04 264 | #384258 |
| `--border-strong`, `--input` | 0.7 0.04 258 | #8FA0B8 |
| `--ring` | 0.8 0.1 245 | #86C5FA |
| `--accent`, `--wortmarke-24` (B) | 0.84 0.07 250 | #A8CFF7 |
| `--accent-soft`, `--primary-soft` (B), `--area-soft` | 0.34 0.06 262 | #273857 |
| B `--primary`, `--area-strong` | 0.86 0.07 250 | #AFD5FE |
| B `--primary-hover` | 0.93 0.03 250 | #D9EAFC |
| `--success` / `-soft` | 0.82 0.12 159.8 / 0.3 0.05 159.8 | #78DCA9 / #143525 |
| `--warning` / `-soft` | 0.84 0.1 62.2 / 0.3 0.05 62.2 | #FABC86 / #402811 |
| `--danger`, `--destructive` / `--danger-soft` | 0.8 0.11 25.4 / 0.3 0.06 25.4 | #FDA299 / #47211E |
| `--area` / `--area-muted` | 0.8 0.09 245 / 0.38 0.06 262 | #8CC4F4 / #314262 |
| `--shadow-color` | 0.1 0.03 264 | #01030C |

**Variante A auf dunklem Grund.** #C04606 hebt sich von dunklen Karten nur mit 2,58 bis 2,77:1 ab, und helleres Orange mit weißer Schrift fällt unter 4,5:1. Deshalb wird die Handlungsfarbe auf Dunkel wie in B hell und trägt dunkle Schrift:

| Token (A, dunkel) | oklch | Hex |
|---|---|---|
| `--primary`, `--wortmarke-24` | 0.72 0.15 50 | #EE8545 |
| `--primary-hover` | 0.8 0.11 55 | #F5AB77 |
| `--primary-soft` | 0.34 0.06 41 | #522D1F |
| `--primary-foreground` | 0.2581 0.041 265.9 | #1A2338 |

Folge: Der Hauptknopf im Hero ist in A hellorange, in B hellblau, beide mit dunkler Schrift (F-06-5).

### 2.6 Kontrasttabelle

| Paar | Kontrast | Soll | Ergebnis |
|---|---|---|---|
| foreground auf background / muted / sunken | 16,05 / 14,80 / 13,67 | 4,5 | erfüllt |
| foreground-muted auf background / muted / sunken | 6,97 / 6,43 / 5,93 | 4,5 | erfüllt |
| foreground-subtle auf background / muted / sunken | 5,63 / 5,19 / 4,79 | 4,5 | erfüllt |
| accent auf background / muted / sunken / accent-soft | 11,12 / 10,25 / 9,47 / 9,90 | 4,5 | erfüllt |
| success auf soft / background | 5,46 / 6,10 | 4,5 | erfüllt |
| warning auf soft / background | 5,86 / 6,60 | 4,5 | erfüllt |
| danger auf soft / background | 6,17 / 6,96 | 4,5 | erfüllt |
| ring auf background / muted / sunken | 4,42 / 4,07 / 3,76 | 3 | erfüllt |
| input, border-strong auf background / muted / sunken | 3,64 / 3,36 / 3,10 | 3 | erfüllt |
| area (Grafik) auf background / muted / sunken | 5,67 / 5,23 / 4,82 | 3 | erfüllt |
| border auf background | 1,26 | keine Pflicht | nur Trennlinie |
| Weiß auf surface-ink | 15,67 | 4,5 | erfüllt |
| B Weiß auf primary / primary-hover | 11,12 / 14,36 | 4,5 | erfüllt |
| B wortmarke-24 auf Weiß / gegen foreground | 5,67 / 2,83 | 4,5 / 2,5 | erfüllt |
| B primary gegen foreground (Vergleich) | 1,44 | 2,5 | verfehlt, daher eigenes Token |
| A Weiß auf primary / primary-hover | 5,12 / 6,70 | 4,5 | erfüllt |
| A primary als Text auf background / muted | 5,12 / 4,72 | 4,5 | erfüllt |
| A primary als Text auf sunken | 4,36 | 4,5 | verfehlt, daher Regel 2.4 |
| A primary auf primary-soft | 4,61 | 4,5 | erfüllt |
| A wortmarke-24 gegen foreground | 3,14 | 2,5 | erfüllt |
| dunkel foreground auf Grund / Karte / muted | 15,01 / 13,57 / 12,65 | 4,5 | erfüllt |
| dunkel foreground-muted auf Grund / Karte / muted | 9,92 / 8,97 / 8,36 | 4,5 | erfüllt |
| dunkel foreground-subtle auf Grund / Karte / muted | 8,12 / 7,33 / 6,84 | 4,5 | erfüllt |
| dunkel accent auf Grund / Karte / muted | 9,64 / 8,71 / 8,12 | 4,5 | erfüllt |
| dunkel border-strong / ring auf Grund | 5,87 / 8,47 | 3 | erfüllt |
| dunkel B Tinte auf primary / hover | 10,29 / 12,78 | 4,5 | erfüllt |
| dunkel B primary gegen Grund / Karte / muted / sunken | 10,29 / 9,30 / 8,67 / 11,39 | 3 | erfüllt |
| dunkel A Tinte auf primary / hover | 6,02 / 8,16 | 4,5 | erfüllt |
| dunkel A primary gegen Grund / Karte / muted / sunken | 6,02 / 5,44 / 5,07 / 6,66 | 3 | erfüllt |
| dunkel A primary auf primary-soft | 4,62 | 4,5 | erfüllt |
| dunkel danger / success / warning auf Grund | 8,03 / 9,42 / 9,41 | 4,5 | erfüllt |

Alle Werte liegen im sRGB-Raum; keiner schlägt bei `istLilaOderIndigo` an. Die Orange-Prüfung (`C > 0,06` bei `H 20 bis 80`) schlägt nur an bei A `--primary`, A `--primary-hover`, A `--wortmarke-24` und den Status `--warning`, `--danger`, `--destructive` (wie heute).

### 2.7 Rechenweg

Gerechnet wurde mit derselben Umrechnung wie in `src/lib/visual/area-theme.ts` (`oklchZuHex`, `imSrgb`, `contrastRatio`), nachgebaut in einem Skript außerhalb des Repos. Kern: relative Luminanz `0.2126 R + 0.7152 G + 0.0722 B` aus linearem sRGB, Kontrast `(hell + 0.05) / (dunkel + 0.05)`. Du rechnest nicht von Hand: Die Tests aus Abschnitt 14 lesen die Werte aus `globals.css` und prüfen jedes Paar dieser Tabelle.

### 2.8 Hero-Foto und weiße Schrift

Der Hero hat keine Überlagerung (S3). Weiß erreicht 4,5:1 nur auf Bildpunkten mit relativer Luminanz bis 0,183. Schon ein mittleres Grau #777777 ergibt mit Weiß nur 4,48:1. Die Textzone ist am Desktop die linke 55 %, mobil die obere 65 % des Bildes (Klärung K-04, Dokument 20). Geprüft wird sie nach MS-1 in Dokument 17; dort stehen die verbindlichen Schwellen, dieses Dokument nennt keine eigenen (Klärung K-05, Dokument 20). Ein zu helles Bild wird neu erzeugt, nicht abgedunkelt.

## 3. Typografie

IBM Plex Sans, variabel 100 bis 700, lokal (`src/fonts/schriften.ts`, `--font-sans`). Gewichte: 400 Text, 500 Links und Beschriftungen, 600 Knöpfe und Kicker, 700 Überschriften. Plex hat kein 800; den kräftigen Eindruck von sicher24 holst du über Größe, 700 und negative Laufweite (Festlegung 1).

| Rolle | Desktop | Mobil (390 px) | Gewicht | Laufweite | Token |
|---|---|---|---|---|---|
| H1 Hero | 64 / 66 px | 38 / 40 px | 700 | −0,025 em | `--text-display` (neu belegt) |
| H1 Seite | 48 / 56 px | 32 / 38 px | 700 | −0,02 em | `--text-seitentitel` (neu) |
| H2 Sektion | 38 / 44 px | 28 / 32 px | 700 | −0,02 em | `--text-headline` (neu belegt) |
| H3 Karte | 20 / 26 px | 18 / 24 px | 700 | −0,01 em | `--text-title` (neu belegt) |
| Lead, Unterzeile | 20 / 32 px | 18 / 29 px | 400 | 0 | `--text-lead` (bleibt), Zeilenhöhe 1,6 |
| Text | 18 / 29 px | 17 / 27 px | 400 | 0 | `--text-body` (bleibt) |
| Klein, Hilfetext | 15 / 22 px | 15 / 22 px | 400 | 0 | `--text-small` (bleibt) |
| Beschriftung, Kicker, Etikett, Topbar | 14 / 20 px | 14 / 20 px | 500 bzw. 600 | 0 (0,08 em nur bei Kickern in Versalien nach F-06-2) | `--text-caption` (bleibt) |
| Eingabe | 17 / 25 px | 17 / 25 px | 400 | 0 | `--text-eingabe` (bleibt) |

Weitere Rollen: Knopf 17 / 24 px, 600 (`text-body`). Suchfeld im Kopf 18 px Desktop, 17 px mobil. Sektionslink „Alle … →“ 18 / 28 px, 500, unterstrichen. Kartenaktion „Weiterlesen →“ 18 / 28 px, 600, Text `--accent`. Mobil sinken beide auf 17 px.

Fließende Werte zwischen 390 und 1440 px Fensterbreite (Konvention des Bestands):

```css
--text-display:     clamp(2.375rem, 1.771rem + 2.476vw, 4rem);     /* 38 → 64 px */
--text-seitentitel: clamp(2rem, 1.629rem + 1.524vw, 3rem);         /* 32 → 48 px */
--text-headline:    clamp(1.75rem, 1.518rem + 0.952vw, 2.375rem);  /* 28 → 38 px */
--text-title:       clamp(1.125rem, 1.079rem + 0.19vw, 1.25rem);   /* 18 → 20 px */
```

Bei 1280 px Fenster ergibt das 60 px im Hero; 64 px ab 1440 px (sicher24 wurde bei 1433 px gemessen).

**Regeln.**
- Mindestschrift 14 px (`src/app/(site)/schriftstufen.test.ts`). Eingabefelder mindestens 16 px gegen den Zoom unter iOS; der Bestand nimmt 17 px (`globals.css:384-396`), das bleibt.
- **Kicker (Themenzeile):** Plex Sans, 14 / 20 px, 600, normale Schreibung, ohne Laufweite, `--accent`. Nie Mono, keine Bemaßungsmarke, keine Versalien mit Laufweite. Sektionsköpfe stehen ohne Kicker; einen Kicker gibt es nur, wo er Information trägt (Themenzeile einer Ratgeber-Karte, Art einer Konfigurator-Karte). So gilt es ohne Antwort auf F-06-2 (Klärung K-11, Dokument 20). Die Fassung in Versalien mit Laufweite 0,08 em baut CODE nur, wenn der Inhaber sie in F-06-2 ausdrücklich wählt; Dokument 03 und 05 schlagen normale Schreibung vor.
- **Mono** nur für Schlüsselcodes, Artikelnummern, Maße in Feldern, technische Kennungen. Telefonnummern, Preise, Zähler, Daten in Plex Sans mit `tabular-nums`.
- H1 und H2 mit `text-wrap: balance`. Lange Komposita mit `&shy;` an der Fuge („Schließ&shy;anlagen“), kein `hyphens: auto`.
- **Wortmarke:** Form und Größe bleiben (G9). Weil `--text-title` neu belegt wird, bekommt die Wortmarke das Token `--text-wortmarke` mit dem heutigen Wert `clamp(1.1875rem, 1.12rem + 0.3vw, 1.375rem)`. In Kopf und Fuß wird `md:text-title` bzw. `text-title` an der Wortmarke zu `md:text-wortmarke` bzw. `text-wortmarke`; `text-title-sm` bleibt.
- Fließtext höchstens 68 Zeichen breit (`max-w-measure`). Unterstreichung 1 px mit 3 px Abstand, im Hover 2 px.

## 4. Abstände und Raster

| Merkmal | Desktop | Mobil | Token, Klasse |
|---|---|---|---|
| Sektion oben | 80 px | 48 px | `--space-section`: `clamp(3rem, 2.257rem + 3.048vw, 5rem)` |
| Sektion unten | 56 px | 24 px | `--space-section-unten`: `clamp(1.5rem, 0.757rem + 3.048vw, 3.5rem)` |
| Sektionskopf zu Inhalt | 32 px | 32 px | `mb-8` |
| Kicker zu H2 / H2 zu Unterzeile | 8 / 12 px | 8 / 12 px | `mt-2` / `mt-3` |
| Karte innen | 22 px | 20 px | `p-[22px] max-md:p-5` |
| Teilungsfläche innen | 44 / 48 px | 20 px | `md:px-12 md:py-11 p-5` |
| Container | 1280 px, Rand 36 px, Inhalt 1208 px | Rand 24 px, Inhalt 342 px | `.shell` |
| Shop-Listen | 1440 px | wie oben | `.shell-shop` |
| Spalten- und Reihenabstand | 24 px | 12 px im 2er-Raster, sonst 24 px | `gap-6 max-md:gap-3` |
| Wischleiste | – | Karte 293 px, Abstand 24 px | Dokument 07, Abschnitt 18 |

Spalten bei 1208 px: 6 × 181,33 · 4 × 284 · 3 × 386,67 · 2 × 592; Teilungen 503 / 705 und 465 / 695 px. `--space-section-tight` bleibt für Kasse und Konfigurator. `--space-gutter` bleibt, neue Komponenten nutzen den Rand aus `.shell`.

## 5. Radien

| Token | Wert | Einsatz |
|---|---|---|
| `--radius-karte` | 16 px | Aufgaben-Kachel, Bild-, Konfigurator-, Ratgeber-, Produktkarte, Kasten Hausverwaltung, Optionskasten |
| `--radius-bild` | 12 px | freistehende Bilder, Bildfläche der Produktkarte, Kategorie- und Fahrzeugklassen-Kachel |
| `--radius-knopf` | 10 px | Knöpfe, Symbolknöpfe, Widerrufsknopf |
| `--radius-feld` | 8 px | Felder, Suchfeld, Hinweiskasten, KI-Etikett, Auswahlkacheln |
| `rounded-full` | voll | Schrittpillen, Zahlkreise, Plus-Kreis, Warenkorbzähler |
| `--radius` | 10 px (bleibt) | Bestand bis zur Migration |

Bilder in Karten haben keinen eigenen Radius; die Karte schneidet (`overflow: hidden`).

**S5-Abwägung.** Kein Radius auf mehr als 40 % der Flächen. Überschlag Startseite (Dokument 08): 6 Aufgaben-Kacheln, 12 Kategorie-Kacheln, 5 Konfigurator-Karten, Messhilfe, Kasten Hausverwaltung, 4 Ratgeber-Karten, 1 Bild, rund 10 Knöpfe, 1 Suchfeld, rund 10 runde Formen, rund 11 Bänder ohne Radius. Mit 16 px auch für Kategorie-Kacheln läge `--radius-karte` bei etwa 47 %. Deshalb tragen Kategorie- und Fahrzeugklassen-Kacheln 12 px (Bildkacheln ohne Text-Innenleben); dann etwa 27 %. Dokument 03 (Abschnitt 2.6) gibt die Messung von sicher24 wieder (16 px für alle Kacheln) und verweist für SM24 hierher: Karten 16 px, Kategorie- und Fahrzeugklassen-Kacheln 12 px (Klärung K-12, Dokument 20). Du zählst je Ansicht im Slop-Scan und trägst das Ergebnis ins Slop-Audit ein.

## 6. Schatten und Ebenen

| Token | Wert | Einsatz |
|---|---|---|
| `--schatten-karte` | `0 12px 32px -16px oklch(var(--shadow-color) / 0.3)` | nur Aufgaben-Kachel (sicher24: `rgba(20,23,26,.30)`; Farbe hier aus Token) |
| `shadow-overlay` | Bestand | Flyout, Suchvorschläge, Dialoge |
| `shadow-raised` | Bestand, nicht in neuen Komponenten | – |
| `--leuchten`, `--leuchten-druck`, `shadow-leuchten` | entfallen | – |

Alle anderen Karten ohne Schatten und ohne Rand; sie heben sich über die Fläche ab. Kein Hover-Schatten. Ebenen bleiben: `sticky` 30 (Kauf- und Aktionsleiste), `header` 40, `overlay` 50, `drawer` 60, `skip` 70.

## 7. Umbruchpunkte

Tailwind-Standard wie heute: 640, 768, 1024, 1280, 1536 px. Unter 768 px die drei mobilen Muster (Dokument 03, Abschnitt 3; Dokument 11) und der mobile Kopf. Von 768 bis 1023 px 3 statt 6 Kacheln, 2 statt 4 Karten, Teilungen gestapelt, Kopfsymbole ohne Beschriftung. Ab 1024 px Desktop-Raster. Prüfbreiten: 390, 768, 1024, 1280, 1440 px.

## 8. Bewegung

| Token | Wert | Einsatz |
|---|---|---|
| `--dauer-instant` | 120 ms (bleibt) | Farbwechsel bei Hover und Fokus |
| `--dauer-quick` | 200 ms (heute 180) | Pfeil rückt 4 px, Akkordeon, mobiler Kopf |
| `--dauer-base` | 300 ms (heute 280) | Flyout, mobiles Menü |
| `--dauer-enter`, `--dauer-scene`, `--kurve-draw` | entfallen, sobald ohne Fundstelle | – |
| `--kurve-standard` | `cubic-bezier(0.2, 0, 0, 1)` (bleibt) | alles |

Kein Einblenden beim Scrollen, kein Vergrößern bei Hover (`scale-kachel` entfällt; `scale-druck` 0.98 nur beim Knopfdruck), keine Parallaxe, kein automatisches Weiterlaufen. Das Bewegungssystem bleibt (`html[data-bewegung]`, Varianten `bewegt:`, `ruhig:`, `zeiger:`); ohne JavaScript gilt „ruhig“. Im ruhigen Modus und bei `prefers-reduced-motion` geschehen Zustandswechsel sofort.

## 9. Bildformate und KI-Etikett

Neue Seitenverhältnisse, additiv: `8/3` (Hero Desktop 2560 × 960), `16/10` (Karten 1600 × 1000), `15/26` (Hero mobil, Anzeigebasis 750 × 1300, Master 1170 × 2028; Schlüssel nach dem Verhältnis wie die vorhandenen, Klärung K-32). `21/9` gibt es schon (`tailwind.config.ts:115`, `ImageSlot.ratio`) und bleibt.

KI-Etikett: Grund `--plakette` (bleibt auch auf Dunkel weiß), Text `--surface-ink`, 14 / 20 px, 500, Innenabstand 4 × 8 px, Radius `--radius-feld`, 100 % deckend, 8 px vom Bildrand. Kontrast 15,67:1. Kein `opacity`, kein `backdrop-filter` (Festlegung 5). Einzelheiten: Dokument 07, Abschnitt 19.

## 10. Was entfällt

Du löschst eine Komponente erst, wenn keine Fundstelle mehr übrig ist, und ersetzt ihren Test durch einen Negativtest (Abschnitt 14).

| Element | Fundstelle | Ersatz |
|---|---|---|
| Hub mit 15 Icon-Kacheln und Code-Motiv | `src/components/hub/*`, Einbindung `src/app/(site)/page.tsx:164-169`, `.hub-tinte` `globals.css:529-536` | Hero mit Aufgaben-Kacheln, Suche, Menü; erst nach Eintrag D-HUB |
| Eingangsinszenierung, Fräsbahn | `src/components/visual/inszenierung/*`, `fraesbahn-bewegung.tsx`, `globals.css:688-718`, `START_KLASSE` `src/lib/bewegung.ts:24` | nichts |
| Bühne mit Lichtverlauf | `.buehne`, `.buehne-licht` (25 Fundstellen in 8 Dateien), `card.tsx` Variante `ink`, `section.tsx` Ton `ink` | `.flaeche-dunkel` |
| Profillinie | `src/components/visual/profillinie.tsx`, 21 Einbindungen in 9 Dateien (`site-footer.tsx`, `page-header.tsx`, `section.tsx`, `ratgeber/[slug]/page.tsx`, `src/lib/og/bereichsbild.tsx` u. a.) | nichts |
| Mono-Augenbraue mit Bemaßungsmarke | `.eyebrow` `globals.css:420-432` (288 Fundstellen in 90 Dateien), `tracking-label` (193 in 78) | Kicker nach Abschnitt 3 oder nichts |
| Abschnittsnummern | `.sm24-zaehlung`, `.sm24-nummer` `globals.css:434-443`, `SectionHeading` Prop `nummer` | nichts |
| Fach-Icon im Seitenkopf | `page-header.tsx` (112 bzw. 40 px) | Kopfbild L-Familie oder kein Bild |
| Fach-Icons im Menü | `site-header.tsx` (BereichIcon 48), `rubrikIcons` `layout.tsx:78-81` | Textmenü |
| Lichthof bei Hover | `--leuchten*`, `shadow-leuchten`, `scale-kachel` | Randwechsel |
| Dekorativer Bildrückfall | `image-placeholder.tsx`, `kopf-bildstelle.tsx` (Rückfall auf FachIcon) | Bildrahmen, Dokument 07, Abschnitt 20 |
| Fuß als Schriftfeld | `site-footer.tsx` (Mono-Feldtitel, Haarlinien, Profillinie) | ruhiger Fuß, Inhalt unverändert (G9) |
| Verläufe, Glas, Bewertungsboxen | jedes `linear-gradient`/`radial-gradient` in `globals.css` (auch in `.eyebrow::before`) | nichts |

## 11. Was als Funktion bleibt

| Teil | Fundstelle | neu |
|---|---|---|
| Maß A/B | `src/components/visual/generators/zylinder-mass.tsx` | Linien `--area`, Beschriftung Plex Sans 14 px, Maße Mono |
| Schließplan-Planer | `generators/schliessplan.tsx` | Tabellenkopf `--surface-muted` |
| Code-Fundstelle | `generators/code-fundstelle.tsx` | Zeichnung neben dem Feld |
| Schemata, Messanleitung | `generators/stiftzuhaltung.tsx`, `autoschluessel-aufbau.tsx`, `profilschnitt.tsx` | nur, wo der Text sie erklärt |
| Orientierungsrechner, Bewegungsschalter | Bestand, Fuß | unverändert |
| Glyphen | `src/components/visual/glyphen/` | 16 bis 24 px, funktional |
| Sprunglink, Fokusfalle, `min-h-touch` | `layout.tsx`, `site-header.tsx` | unverändert |
| Formulare, Kasse, Warenkorb | `src/components/ui/*`, Kasse | Aussehen nach 07, Verhalten gleich |
| Mobile Aktionsleiste | `mobile-action-bar.tsx` | nach D-LEISTE (07, Abschnitt 25) |

Welcher Generator heute an welcher Stelle hängt, ist nicht vollständig geprüft (unsicher). Du listest vor dem Abbau mit `grep -rn "visual/generators/" src` jede Einbindung und ordnest sie hier oder in Abschnitt 10 zu.

## 12. Code

### 12.1 `src/app/(site)/globals.css`

Im `:root` änderst oder ergänzt du nur diese Zeilen; alles andere bleibt.

```css
@layer base {
  :root {
    --background: 1 0 0;
    --surface-muted: 0.972 0.003 255;
    --surface-sunken: 0.945 0.005 255;
    --foreground-subtle: 0.515 0.03 260;
    --foreground-inverse: 1 0 0;
    --border: 0.922 0.006 255;
    --border-strong: 0.62 0.02 258;
    --input: 0.62 0.02 258;
    --secondary: 0.955 0.006 255;
    --muted: 0.955 0.006 255;
    --info-soft: 0.972 0.003 255;
    --accent: 0.36 0.13 262;
    --accent-soft: 0.96 0.018 262;
    /* primary, primary-hover, primary-soft: Variante B wie Bestand */
    --wortmarke-24: 0.52 0.17 262;
    --radius-karte: 1rem;
    --radius-knopf: 0.625rem;
    --radius-feld: 0.5rem;
    --radius-bild: 0.75rem;
    --schatten-karte: 0 12px 32px -16px oklch(var(--shadow-color) / 0.3);
    --shell-max: 1280px;
    --shell-max-shop: 1440px;
    --kopf-kompakt: 4rem;
    --text-display: clamp(2.375rem, 1.771rem + 2.476vw, 4rem);
    --text-seitentitel: clamp(2rem, 1.629rem + 1.524vw, 3rem);
    --text-headline: clamp(1.75rem, 1.518rem + 0.952vw, 2.375rem);
    --text-title: clamp(1.125rem, 1.079rem + 0.19vw, 1.25rem);
    --text-wortmarke: clamp(1.1875rem, 1.12rem + 0.3vw, 1.375rem); /* = heutiges title */
    --space-section: clamp(3rem, 2.257rem + 3.048vw, 5rem);
    --space-section-unten: clamp(1.5rem, 0.757rem + 3.048vw, 3.5rem);
    --dauer-quick: 200ms;
    --dauer-base: 300ms;
  }
  /* D-FARBE Variante A */
  :root[data-farbe='a'] {
    --primary: 0.555 0.168 41;
    --primary-hover: 0.49 0.15 41;
    --primary-soft: 0.965 0.017 52;
    --wortmarke-24: 0.555 0.168 41;
  }
  html { scroll-padding-top: calc(var(--kopf-kompakt) + 1rem); }
  @media (min-width: 768px) { html { scroll-padding-top: 1rem; } }
}

@layer components {
  .shell { @apply mx-auto w-full px-6 lg:px-9; max-width: var(--shell-max); }
  .shell-shop, .shell-wide { @apply mx-auto w-full px-6 lg:px-9; max-width: var(--shell-max-shop); }
  .section { padding-top: var(--space-section); padding-bottom: var(--space-section-unten); }
  /* .eyebrow bleibt Alias, bis alle Sektionsköpfe umgebaut sind */
  /* Kicker in normaler Schreibung (Klärung K-11); Versalien mit 0.08em nur nach F-06-2 */
  .kicker, .eyebrow {
    @apply font-sans text-caption font-semibold leading-5 text-accent;
  }
  .flaeche-dunkel {
    /* alle Werte aus Tabelle 2.5, Token für Token; Auszug: */
    --background: 0.2581 0.041 265.9;
    --surface: 0.29 0.045 265;
    --foreground: 0.985 0.004 255;
    --accent: 0.84 0.07 250;
    --primary: 0.86 0.07 250;
    --primary-hover: 0.93 0.03 250;
    --primary-foreground: 0.2581 0.041 265.9;
    --wortmarke-24: 0.84 0.07 250;
    /* … übrige Zeilen aus 2.5 … */
    background-color: oklch(var(--background));
    color: oklch(var(--foreground));
  }
  :root[data-farbe='a'] .flaeche-dunkel {
    --primary: 0.72 0.15 50;
    --primary-hover: 0.8 0.11 55;
    --primary-soft: 0.34 0.06 41;
    --wortmarke-24: 0.72 0.15 50;
  }
}
```

`.flaeche-dunkel` schreibst du vollständig aus (alle Zeilen aus 2.5); der Test prüft, dass jedes helle Token neu belegt ist. `--leuchten` und `--leuchten-druck` entfallen. `--header-height` bleibt, bis `pt-header`, `top-header` und `spacing.header` ohne Fundstelle sind.

`[data-area]` setzt `--area*` über das Tailwind-Plugin (`areaCssVariables`). Steht `data-area` innerhalb von `.flaeche-dunkel`, gewinnen die hellen Bereichswerte. Setze auf dunklen Flächen kein `data-area`, oder gib dem Plugin-Selektor die Form `[data-area]:not(.flaeche-dunkel *)`.

### 12.2 `tailwind.config.ts` (additiv in `theme.extend`)

```ts
colors: { 'wortmarke-24': 'oklch(var(--wortmarke-24) / <alpha-value>)' },
borderRadius: {
  karte: 'var(--radius-karte)', knopf: 'var(--radius-knopf)',
  feld: 'var(--radius-feld)', bild: 'var(--radius-bild)',
},
boxShadow: { karte: 'var(--schatten-karte)' },
maxWidth: { 'shell-shop': 'var(--shell-max-shop)' },
aspectRatio: { '8/3': '8 / 3', '16/10': '16 / 10', '15/26': '15 / 26' },
fontSize: {
  title: ['var(--text-title)', { lineHeight: '1.3', letterSpacing: '-0.01em' }],
  headline: ['var(--text-headline)', { lineHeight: '1.15', letterSpacing: '-0.02em' }],
  seitentitel: ['var(--text-seitentitel)', { lineHeight: '1.17', letterSpacing: '-0.02em' }],
  display: ['var(--text-display)', { lineHeight: '1.04', letterSpacing: '-0.025em' }],
  wortmarke: ['var(--text-wortmarke)', { lineHeight: '1.3' }],
},
// letterSpacing kicker '0.08em' nur, wenn F-06-2 Versalien wählt (Klärung K-11)
spacing: { 'section-unten': 'var(--space-section-unten)', 'kopf-kompakt': 'var(--kopf-kompakt)' },
```

Bestehende Schlüssel bleiben daneben stehen. `lead` bekommt Zeilenhöhe 1,6 (heute 1,55). `boxShadow.leuchten*`, `scale.kachel` und `letterSpacing.label*` entfernst du, sobald sie ohne Fundstelle sind.

### 12.3 `src/lib/visual/area-theme.ts`

Einzige Schaltstelle für D-FARBE. CSS und Tests lesen dieselben Konstanten.

```ts
/** D-FARBE. 'B' gilt, bis der Inhaber Variante A freigibt (Dokument 06, F-06-1). */
export const FARBVARIANTE: 'A' | 'B' = 'B';

export const HANDLUNGSFARBE = {
  B: {
    hell: { primary: '0.36 0.13 262', hover: '0.29 0.11 262', soft: '0.96 0.018 262' },
    dunkel: { primary: '0.86 0.07 250', hover: '0.93 0.03 250', soft: '0.34 0.06 262' },
  },
  A: {
    hell: { primary: '0.555 0.168 41', hover: '0.49 0.15 41', soft: '0.965 0.017 52' },
    dunkel: { primary: '0.72 0.15 50', hover: '0.8 0.11 55', soft: '0.34 0.06 41' },
  },
} as const;

/** Farbe der „24“; Form und Größe der Wortmarke bleiben (G9). */
export const WORTMARKE_24 = {
  B: { hell: '0.52 0.17 262', dunkel: '0.84 0.07 250' },
  A: { hell: '0.555 0.168 41', dunkel: '0.72 0.15 50' },
} as const;
```

`MARKENBLAU`, `MARKEN_HOVER`, `MARKEN_RING`, `AREA_THEMES` bleiben.

### 12.4 `src/app/(site)/layout.tsx`

```tsx
import { FARBVARIANTE } from '@/lib/visual/area-theme';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff', // = --background in beiden Varianten
};

<html lang="de" className={`${schriftKlassen} h-full`}
  data-farbe={FARBVARIANTE === 'A' ? 'a' : undefined} suppressHydrationWarning>
```

`<main id="inhalt" className="flex-1 pt-header">` wird `className="flex-1"`, weil der Kopf nicht mehr fixiert ist (Dokument 07, Abschnitt 2). Der Sprunglink bleibt `focus:bg-primary` (in A 5,12:1).

### 12.5 `inlineCss`

`next.config.ts:101` setzt `experimental.inlineCss: true`: Das ganze globale CSS steht in jedem HTML-Dokument. Folgen:
- Der Abbau von `.buehne` (rund 100 Zeilen), Eingangsinszenierung und `.hub-tinte` spart mehr, als `.flaeche-dunkel` (rund 50 Zeilen) und der A-Block kosten.
- Komponentenstile gehören als Tailwind-Klassen an die Komponente. Neue globale Klassen sind nur `.kicker`, `.flaeche-dunkel`, `.shell-shop`.
- Du misst die Größe des eingebetteten `<style>` der Startseite vor und nach dem Umbau (`next build`) und meldest beide Werte. Ziel: nicht größer.

## 13. Migration in Schritten

Jeder Schritt baut allein grün; in B bricht nichts sichtbar.

1. **Tokens:** Abschnitt 12 und die Tests aus 14 gleichzeitig.
2. **Rollen trennen (in B unsichtbar):** Links und Auswahl von `primary` auf `accent`: `text-primary` (403 Fundstellen in 127 Dateien außerhalb der Tests), `border-primary` (19 in 13), `primary-soft` (15 in 9), `decoration-primary`, `ring-primary`. `bg-primary` (31 in 19) einzeln: Knopffläche bleibt, Auswahlfläche wird `accent`. Danach steht `primary` nur in `button.tsx`, Aufgaben-Kachel, Schrittpillen, Sprunglink, Kaufleiste. Die Wortmarke nutzt `text-wortmarke-24`.
3. **Kicker:** `.eyebrow` als Alias umstellen; beim Umbau jedes Sektionskopfs Kicker streichen oder `.kicker` setzen.
4. **Mono:** `font-mono` (528 in 130) auf Codes, Artikelnummern, Maße, Kennungen beschränken; `tracking-label` (193 in 78) entfernen.
5. **Bühne:** `.buehne` durch `.flaeche-dunkel` ersetzen.
6. **Abbau** nach Abschnitt 10, je mit Negativtest.
7. **Radien** beim Umbau jeder Komponente; `rounded-lg` (153) und `rounded-md` (25) bleiben bis dahin.
8. **Feste Farbkopien:** OG-Bilder (`src/lib/og/bereichsbild.tsx`), E-Mail- und PDF-Vorlagen können Hex-Werte fest enthalten (nicht geprüft, unsicher). Suche `grep -rniE "#(123780|092661|2e62c9|fafbfd|c04606)" src` und gleiche ab. Nur Farben ändern, Inhalte nie (G9).

## 14. Tests fachlich anpassen (nicht lockern)

Jede Änderung ist gleich streng oder strenger; Begründung im Commit: „fachlich: Dokument 06, Abschnitt 14“.

**`src/lib/visual/area-theme.test.ts`**
- Z. 93 „kein Orange mehr in der Marke“ wird: In B ist kein Token außer `--warning`, `--danger`, `--destructive` orange. In A sind genau `--primary`, `--primary-hover`, `--wortmarke-24` (hell und dunkel) orange; `--accent`, `--ring`, `--info`, `--info-soft`, `--border*`, `--input` nie. Der Test liest `:root` und `:root[data-farbe='a']` und prüft beide, unabhängig von `FARBVARIANTE`.
- Z. 195 und 207 bleiben für B. Neu: A-Werte gleich `HANDLUNGSFARBE.A`.
- Z. 97 („24“) liest `--wortmarke-24`: gegen Tinte mindestens 2,5:1, auf Weiß mindestens 4,5:1, beide Varianten.
- Z. 246 prüft `tracking-tight text-wortmarke-24 md:text-wortmarke">24<` statt `text-area md:text-title`. Neu: `--text-wortmarke` gleicht dem heutigen Wert von `--text-title` (Größe der Wortmarke unverändert). Z. 240 (Fuß `bg-surface-sunken`) bleibt. Z. 239 (`intent-hub.tsx`) wechselt auf die Datei der Aufgaben-Kacheln.
- Z. 159-177 um jedes Paar aus 2.6 erweitert, für A und B. Neu: `--input`, `--border-strong` mindestens 3:1 auf allen hellen Flächen.
- Neu: kein Farbwert in `globals.css` und `tailwind.config.ts` gleicht einem Tailwind-Standardton (Abgleich nach Umrechnung gegen die Palette).
- Bühnen-Block Z. 270-386 wird „dunkle Fläche“: dieselben Prüfungen für `.flaeche-dunkel` und den A-Block. „Lichter eisblau, Verlauf nur aus Tokens“ entfällt mit den Lichtern; Ersatz: `globals.css` enthält kein `linear-gradient` und kein `radial-gradient` (strenger).
- Z. 185 (OKLCH-Tripel, sRGB, kein Lila) gilt auch für A-Block und `--wortmarke-24`.

**Neu: `src/lib/visual/farbrollen.test.ts`**
- `primary`-Klassen (`text-`, `bg-`, `border-`, `ring-`, `decoration-`, `fill-`, `stroke-`) nur in der Erlaubnisliste aus 13, Schritt 2.
- `font-mono` nur in einer Erlaubnisliste von Dateien mit Kommentar `/* mono: … */` je Fundstelle. Die Liste wird nur kürzer.

**`src/components/hub/hub.test.tsx`** entfällt erst nach Eintrag D-HUB. Ersatz: Test der Aufgaben-Kacheln (sechs Kacheln, Ziele aus Dokument 12, Bild-IDs A01 bis A06, ganze Kachel ein Link mit Namen, mindestens 44 × 44 px, Alt-Text, KI-Hinweis bei `kiGeneriert`, mobil 2er-Raster ohne Wischleiste). Zusätzlich: Jedes frühere Hub-Ziel ist über Menü, Suche oder Kachel erreichbar.

**`profillinie.test.tsx`, `inszenierung/eingang.test.tsx`** entfallen mit der Komponente. Ersatz je ein Negativtest: keine Einbindung mehr, Pfad existiert nicht, `START_KLASSE` wird nicht gesetzt.

**`src/components/layout/page-header.test.tsx`:** statt `width="112"`/`"40"` Kopfbild über den Bildrahmen oder kein Bild; kein Fach-Icon, keine Profillinie; `loading="eager"` und `fetchPriority="high"` nur, wenn der Kopf das LCP-Bild trägt.

**`src/app/(site)/schriftstufen.test.ts`** bleibt; neue Stufen werden automatisch erfasst. Ergänzung: `.kicker` nutzt `text-caption`.

## 15. Offene Fragen an den Inhaber

| ID | Frage | Empfehlung | Folge ohne Antwort |
|---|---|---|---|
| F-06-1 | D-FARBE: Variante A „Blau + Orange“ (Hauptknöpfe, Kachelpfeile, Zahlkreise und „24“ in Ihrem früheren Orange #C04606) oder B „Nur Blau“ (wie heute)? | A, wenn eine klare Handlungsfarbe wie bei sicher24 gewünscht ist; die Farbe stammt aus Ihrer Marke. B für eine ruhige, einfarbige Seite | B gilt; A bleibt vorbereitet |
| F-06-2 | Kicker über Überschriften: Versalien mit Laufweite, normale Schreibung (Vorschlag Dokument 03 und 05) oder weglassen? | Sektionsköpfe ohne; auf Karten nur mit Information, in Versalien | keine Kicker in Sektionsköpfen; auf Karten nur eine Themenzeile in normaler Schreibung, 14 px / 600, Farbe `--accent`; keine Versalien mit Laufweite (Klärung K-11, Dokument 20) |
| F-06-3 | Helle Grautöne fast farblos (#F4F6F8 statt heute bläulich #F2F6FB)? Bezug F-04-2 | ja, klarer, näher an Pfeiffer & May | fast farblos |
| F-06-4 | In B bekommt die „24“ in Kopf und Fuß die hellere Blaustufe #2E62C9 (heute im Fuß #123780)? | ja, sonst verschwimmt sie mit dem Schriftzug | #2E62C9 |
| F-06-5 | Hauptknopf auf dunklem Grund (Hero, Beratung) als heller Ton mit dunkler Schrift? | ja, nur so hebt er sich vom dunklen Foto ab | heller Ton |

## 16. Prüfliste

- [ ] `:root` nach 2.2 und 2.3; A-Block mit genau vier Zeilen; `.flaeche-dunkel` vollständig nach 2.5, kein `.buehne` mehr.
- [ ] Kein Verlauf in `globals.css`; kein Tailwind-Standardton, kein Lila.
- [ ] Alle Paare aus 2.6 im Test und erfüllt; `--input` mindestens 3:1.
- [ ] `FARBVARIANTE = 'B'`; Probe mit `'A'` lokal geprüft, nicht ausgeliefert; `themeColor` `#ffffff`.
- [ ] Schriftstufen nach 3; nichts unter 14 px; Eingaben 17 px; Kicker nie Mono; `font-mono` nur in der Erlaubnisliste.
- [ ] `.shell` 1280 px mit 36 / 24 px Rand; `.shell-shop` 1440 px; Sektionen 80 / 56 und 48 / 24 px gemessen.
- [ ] Radien nur aus den Tokens und `rounded-full`; S5-Zählung im Slop-Audit, kein Wert über 40 %.
- [ ] `--schatten-karte` nur an der Aufgaben-Kachel; kein Lichthof, kein Scroll-Einblenden, kein Hover-Vergrößern.
- [ ] Wortmarke in Form und Größe unverändert (`--text-wortmarke`), nur die Farbe der „24“ über `--wortmarke-24`.
- [ ] `primary` nur in der Erlaubnisliste; Links in `accent`.
- [ ] Abschnitt 10 ohne Fundstelle, Negativtests grün; Abschnitt 11 vorhanden.
- [ ] Eingebettetes CSS nicht größer als vorher; feste Farbkopien geprüft und gemeldet.
- [ ] Alle Tests grün, keiner gelockert, jede Änderung mit Verweis auf Abschnitt 14.
