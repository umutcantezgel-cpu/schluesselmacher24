# 04 · Referenz Pfeiffer & May: Design-Identität und Übertrag auf SM24

**Zweck:** Dieses Dokument hält die Design-Identität von Pfeiffer & May (P&M) mit allen verfügbaren Werten fest und überträgt sie auf SCHLÜSSELMACHER24 (SM24). Von P&M kommt die Systematik: welche Rolle jede Farbe hat, wie sich die Flächen verteilen, wie Radius und Schrift gestuft sind, wie die Bausteine aufgebaut sind und wie Zustände und leere Listen aussehen. SM24 übernimmt diese Systematik mit eigenen Werten, nicht die Werte selbst. Außerdem zeigt das Dokument, wie P&M und sicher24 zusammenspielen, und stellt die Farbvarianten A und B neutral nebeneinander.
**Leser:** CODE (setzt Tokens, Bausteine und Tests um) und Inhaber (entscheidet die Farbe und die offenen Fragen am Ende). CHROME liest es nur zum Verständnis, denn P&M lässt sich nicht nachmessen (Abschnitt 0).
**Abhängigkeiten:**
- 02: Regeln, Haltepunkte H-2 und H-6
- 03: Bauplan nach sicher24
- 05: BKS, Burg-Wächter, KI-Kennzeichnung
- 06: endgültige Tokens
- 07: Komponenten
- 08: Startseite
- 09: Leistungsseiten
- 10: Shop, Konfigurator, Kasse
- 11: Mobil
- 12: Sortiment und Bildmatrix
- 13: Bildsprache
- 17: Bildprüfung
- 20: Umsetzung und Abnahme

**Stand:** 05.12.2026.
**Grundlage:**
- Referenzanalyse Pfeiffer & May, BKS, Burg-Wächter und Gräfe24 vom 05.12.2026, Teile zu Identität, Token-Vorschlägen und Synthese (Analyse vom 04./05.12.2026, nicht im Paket).
- P&M-Analysepaket, erfasst am 04.12.2026 (nicht im Paket): README, `02-design-identitaet.md`, `05-komponenten-bibliothek.md`, `07-ux-analyse.md`, `08-umsetzungsleitfaden.md`, `tokens/tokens.css`, Bildausschnitte der Bausteine.
- SM24-Bestand, nur gelesen:
  - `src/app/(site)/globals.css`
  - `tailwind.config.ts`
  - `src/lib/visual/area-theme.ts`
  - `src/lib/visual/area-theme.test.ts`
  - `src/components/forms/controls.tsx`
  - `src/components/ui/button.tsx`
  - `src/components/ui/badge.tsx`

Das Dokument bettet keine Aufnahme ein. Dateinamen stehen nur als Beleg; die Ausschnitte („Beleg: …“) liegen im P&M-Analysepaket, das nicht zum Paket gehört.

---

## 0. Lesehinweise

- **Kennzeichnung der Werte:**

  | Kennzeichen | Bedeutung |
  |---|---|
  | **Paket** | Wert aus dem P&M-Analysepaket. Laut Paket stammt er aus CSS-Variablen und `getComputedStyle()` der Live-Seite, erfasst am 04.12.2026 (`02-design-identitaet.md`, Kopf). |
  | **Rechnung** | eigene Kontrastrechnung nach WCAG 2.x |
  | **Bestand** | SM24 heute, mit Datei und Zeile |
  | **Vorschlag** | Ableitung für SM24; den endgültigen Wert setzt Dokument 06 |
  | **unsicher** | nicht belegt, vor Verwendung prüfen |

- **Keine Nachmessung:** P&M ist ein Kundenportal für Fachbetriebe und liegt hinter einer Anmeldung. Ich habe die Werte nicht live nachgemessen (Referenzanalyse vom 05.12.2026, Abschnitt Quellen, nicht im Paket), und CHROME misst P&M auch nicht nach. Wo ein Wert für SM24 zählt, beschreibt dieses Dokument die Rolle, nicht die Zahl zum Übernehmen.
- **Rote Linie R11 gilt streng:**
  - Kein Hexwert aus einer P&M-Spalte steht später im SM24-Code.
  - Kein P&M-Logo, kein Name, kein Text, keine Grafik.
  - Messen und beschreiben ist erlaubt, kopieren nicht. Die Prüfliste enthält dafür einen Suchlauf.
- **Tailwind-Standardwerte:** Fast alle neutralen P&M-Werte, die Statusfarben und alle drei Schatten sind Standardwerte von shadcn/ui bzw. Tailwind (Paket 02 §2.3 „shadcn Zinc“, §2.4 „green-700“, „red-700“; Schattenwerte identisch mit `shadow-xs`, `shadow-sm`, `shadow-lg`). S2 verbietet Tailwind-Standardpaletten, S5 Standardschatten (`AUFTRAG.md` §12). Auch deshalb übernimmt SM24 nur die Rollen.
- **Die Token-Vorschläge der Referenzanalyse vom 05.12.2026 (nicht im Paket) sind kein Ersatz:** Auch sie schlägt dort Standardwerte vor: #FAFAFA, #F4F4F5, #E4E4E7, #71717A, #52525B, #18181B, #15803D, #C2410C, #FFF7ED. Sie verstoßen gegen S2 und gehen nicht in Dokument 06 ein. Dasselbe gilt für Poppins (S1), Lucide (S4) und die Schatten xs/sm/lg (S5).

## 1. Kurzbefund

Das Paket fasst P&M als „Sachliches Werkzeug mit Markenblau“ zusammen: ein neutrales Grau-System, darauf genau eine kräftige Markenfarbe (Blau), eine klare Handlungsfarbe (fast Schwarz) und Ampelfarben nur für Zustände. Dekoration gibt es nur in Werbebannern und saisonal (Paket 02 §1).

Für SM24 sind sieben Grundsätze verwertbar:

1. **Rollen statt Farben.** Eine Markenfarbe, eine Handlungsfarbe, Statusfarben nur für Zustände. Bunt ist nur, was etwas bedeutet.
2. **80 / 15 / 5.** Rund 80 % der Fläche sind Weiß und Grau, 15 % Markenblau, 5 % Status und Handlungsfarbe (Paket 02 §2.5, gezählt).
3. **Tiefe über Rahmen.** Karten und Felder grenzen sich mit einer feinen Linie ab; Schatten sind kaum zu sehen.
4. **Zustand immer dreifach:** Symbol, Farbe und Text, nie Farbe allein.
5. **Atomare Bausteine.** Jede Produktangabe ist ein eigener Baustein. Karte, Zeile, Kaufbox und Liste setzen dieselben Teile neu zusammen (Paket 05 §1).
6. **Zähler im Label.** „Alle anzeigen (20)“ sagt vorher, was kommt.
7. **Höfliche Zustände.** Leere Listen und Fehler bekommen einen kurzen, freundlichen Satz in Sie-Form.

SM24 übernimmt nicht:
- die Werte selbst (Blau, Zink-Grau, Schwarz, Schatten);
- die Schriften Poppins und Montserrat (S1, Festlegung 1);
- die Lucide-Symbole (S4);
- die Dekoration: Verläufe, Stempel, Funkeln, Schneefall;
- die Funktionen für Fachbetriebe;
- das dunkle Fußband.

**Das Zusammenspiel in einem Satz:** Layout und Aufgeräumtheit von sicher24 (Dokument 03), Identität und Systematik von P&M (dieses Dokument), genau eine Handlungsfarbe (Variante A oder B, Abschnitt 17).

## 2. Farben

### 2.1 Markenblau (Paket)

| Rolle bei P&M | Token im Paket | Hex (Paket) | Einsatz bei P&M | Rechnung |
|---|---|---|---|---|
| Marke 1 | `pum-1` | #1E5BB9 | Links, Eyebrows, Newsletter-Knopf, Status „Sofortdienst“ und Info, Akzentlinien | auf Weiß 6,46:1; auf #F4F4F5 5,87:1; auf #D6E2F5 4,94:1 |
| Marke 2 | `pum-2` | #163993 | Hover, Varianten | nicht gerechnet |
| Marke 3 | `pum-3` | #1A3D78 | dunkle Rahmen und Flächen | nicht gerechnet |
| Marke 4 | `pum-4` | #1F2D5C | Nachtblau, dunkelste Stufe | nicht gerechnet |
| Kachelfläche | `navigation-card-bg` | #1A3F7A | große Bereichskacheln, Logo | Weiß darauf 10,31:1 |
| Kachel-Hover, Ring | `navigation-card-border-hover` | #1E61B8 | Hover-Rahmen und Fokusring der Kacheln | auf Weiß 6,07:1 |
| Ladebalken | `top-loader` | #1D5FC9 | Balken beim Seitenwechsel | nicht gerechnet |

Zu `pum-1` hat P&M Transparenzstufen angelegt: /5, /10, /12, /15, /20, /30, /50 (Paket 02 §2.1).

**Für SM24:**
- Die Struktur übernehmen: eine Markenfarbe in wenigen festen Stufen (Text, Grafik, Fläche hell, Fläche stärker).
- Das P&M-Blau nicht übernehmen (Rote Linie R11). SM24 hat ein eigenes Markenblau in vier Stufen (Bestand, `src/lib/visual/area-theme.ts:56-66`):
  - #2E62C9 Grafik
  - #123780 Text und Aktion
  - #EBF2FE helle Fläche
  - #CDDFFE stärkere Fläche
- Keine Transparenzstufen auf Text- oder Kartenflächen. Feste Tönungs-Tokens lassen sich im Test auf Kontrast prüfen, Mischungen mit Deckkraft nicht.

Ziel: Dokument 06.

### 2.2 Hellblau-Familie (Paket)

| Token im Paket | Hex | Einsatz bei P&M |
|---|---|---|
| `lightblue-soft` | #D6E2F5 | Band hinter Unterkategorie-Kacheln, Brotkrumenleiste |
| `lightblue-1` | #CFDCF2 | aktive Umschalter, Sekundärknopf „Alle anzeigen (20)“ (Schrift #18181B: 12,80:1) |
| `lightblue-2` | #B4CAE9 | aktive Einträge in der Seitenleiste |
| Infobox | ≈ #F5F8FD, Rand `pum-1/20` | Newsletter-Kasten |

**Für SM24:** Hellblau ist bei P&M die Farbe für „aktiv“ und „ausgewählt“. Diese Rolle übernimmt SM24:
- helle Tönung #EBF2FE (heute `--primary-soft`, `globals.css:115`); #123780 darauf 9,91:1;
- stärkere Tönung #CDDFFE (`MARKENBLAU.muted`, `area-theme.ts:65`); #123780 darauf 8,27:1.

Ein hellblaues Band hinter Kacheln entfällt. Bei sicher24 liegen die Kategoriekacheln auf Weiß bzw. Hellgrau (Dokument 03).

### 2.3 Neutrale Basis (Paket)

| Token im Paket | Hex | Einsatz bei P&M |
|---|---|---|
| `background`, `card`, `popover` | #FFFFFF | Seite und Karten |
| `foreground` | #09090B | Standardtext (19,9:1 auf Weiß) |
| `primary` | #18181B | Kaufknöpfe, Konto, „Drucken“, aktive Seitenzahl, Tooltips (Weiß darauf 17,72:1) |
| `primary-foreground` | #FAFAFA | Schrift auf `primary` |
| `secondary`, `muted`, `accent` | #F4F4F5 | Zebra-Zeilen, Hover, inaktive Reiter |
| `muted-foreground` | #71717A | Sekundärtext, Listenpreis |
| `border`, `input` | #E4E4E7 | alle Rahmen, 162 Elemente auf der Startseite |
| `surface` | #FAFAFA | Seitenleisten |
| Produktbeschreibung | #1E2939 | etwas weicher als der Standardtext |
| Fuß | Verlauf #3C444F → #414D5D | dunkles Band mit weißer Schrift (9,85:1) |

**Für SM24:**
- **Prinzip übernehmen:** Das Blau wirkt bei P&M so klar, weil die Neutralen kaum Farbe haben.
- **Werte nicht übernehmen:** Zink ist eine Tailwind-Standardpalette (S2).
- SM24 hat eigene Neutrale im Stahlblau-Ton. Die Regel steht in `globals.css:75-76`: „Neutrale Stufen im Stahlblau (H 255 bis 266, Buntheit unter 0,05)“. Die Tests rechnen mit festen Konstanten für diese Flächen (`area-theme.test.ts:27-30`).
- Ob die Neutralen noch farbloser werden sollen, fragt F-04-2.

### 2.4 Status- und Bedeutungsfarben (Paket)

| Bedeutung bei P&M | Hex | Beispiel bei P&M | Rechnung |
|---|---|---|---|
| verfügbar, Lagerware | #008236 | „7 Stück sofort verfügbar“ | 4,95:1 auf Weiß |
| Sofortdienst, Info | #1E5BB9 | „Sofortdienst“ | 6,46:1 |
| knapp | #F54900 | „1 Stück sofort verfügbar“ | **3,60:1**, als Text zu schwach |
| Beschaffung, nicht im Sortiment | #C10007 auf #FFE7E7 | „Beschaffungsware“ | 5,45:1 auf der Fläche, 6,42:1 auf Weiß |
| destruktiv | #B20000 | „Warenkorb löschen“ | nicht gerechnet |
| PDF-Datei | #B81E1E | PDF-Symbol in der Medienliste | nicht gerechnet |
| kuratiert | ≈ #B9785C | Kupfer-Funkeln | 3,56:1 |
| Serien-Badge | Verlauf #F5D6A3 → #F8E0B8, Schrift #4A3520 | „TopSelect“ | 8,25:1 |

**Für SM24:** Ampelfarben nur für Zustände, immer mit Symbol und Text. Die Werte stehen im Bestand:

| Token | Hex | Kontrast |
|---|---|---|
| `--success` | #246F4C | 5,43:1 auf `--success-soft` #E9F5EE |
| `--warning` | #894F08 | 6,59:1 auf Weiß, 5,87:1 auf `--warning-soft` #FBF0E6 |
| `--danger` | #A72B2B | 6,18:1 auf `--danger-soft` #FBEFED |

Belege: `globals.css:128-133`, Test `area-theme.test.ts:171-173`.

Nicht übernommen werden:
- Kupfer-Funkeln und Serien-Verlauf: Designelement bzw. Verlauf (S3);
- die eigene PDF-Rotfarbe: eine Farbe außerhalb der Tokens (S2).

`--info` ist bei SM24 bewusst neutral, ohne zweiten Farbakzent (Bestand `globals.css:135-136`). Das bleibt.

### 2.5 Farbverhältnis 80 / 15 / 5 (Paket, gezählt)

- **Text:** 746 × Standardtext, 151 × Weiß auf Blau, 107 × gedämpft, 32 × Grün, 21 × Markenblau.
- **Flächen:** 61 × Weiß, 41 × Markenblau, 9 × Zink-100, 5 × Kachelblau.
- **Faustregel des Pakets:** 80 % Weiß und Grau, 15 % Blau, 5 % Status und Schwarz.

**Lesart:** Das Blau steckt fast ganz in kleinen Flächen (Knöpfe, Pillen, Badges) und in Text. Große blaue Flächen sind nur die fünf Bereichskacheln. Genau diese Kacheln entfallen bei SM24, weil der Inhaber keinen Hub mit Kacheln will (D-HUB).

**Für SM24, Vorschlag für die Prüfkette in Dokument 20:**
1. Je ein Ganzseiten-Bildschirmfoto der Startseite in 1440 px und in 390 px.
2. Bilder ausmaskieren (Hero, Kacheln, Karten).
3. Jeden übrigen Bildpunkt dem nächstliegenden Token zuordnen.

Sollwerte:

| Gruppe | Sollwert |
|---|---|
| helle Neutrale | mindestens 75 % |
| Markenblau (Text, Linien, Tönungen) | höchstens 15 % |
| Handlungsfarbe | höchstens 5 % |
| dunkle Fläche `--surface-ink` | eigene Gruppe, höchstens ein Band je Seite außer Topbar und Menü (Dokument 03) |

Die Schwellen sind ein Vorschlag (unsicher, nicht an SM24 erprobt).

### 2.6 Kontrollrechnung (WCAG 2.x)

| Paar bei P&M | Rechnung | Ergebnis | Folge für SM24 |
|---|---|---|---|
| #71717A auf Weiß | 4,83:1 | besteht knapp | — |
| #71717A auf #F4F4F5 | **4,40:1** | fällt für Fließtext durch | `--foreground-muted` #4F5A6D: 6,96:1 auf Weiß, 6,42:1 auf `--surface-muted` #F2F6FB (Test `area-theme.test.ts:160-162`) |
| #F54900 auf Weiß | **3,60:1** | fällt für Text durch | `--warning` #894F08 mit 6,59:1; Abschnitt 15 |
| #E4E4E7 als Feldrand | **1,27:1** | WCAG 1.4.11 (≥ 3:1) nicht erfüllt | SM24 hat dasselbe Problem: `--input` #CBD5E2 mit 1,48:1, genutzt als Feldrand (`src/components/forms/controls.tsx:13`) |
| #008236 auf Weiß | 4,95:1 | besteht | — |
| #C10007 auf #FFE7E7 | 5,45:1 | besteht | — |
| Weiß auf #1A3F7A | 10,31:1 | besteht | — |
| Weiß auf #3C444F | 9,85:1 | besteht | — |

### 2.7 Dunkle Darstellung (Paket, zur Kenntnis)

P&M hat eine dunkle Darstellung vorbereitet, aber auf „hell“ gesetzt (Paket 02 §10):
- Grund #0B121D, Karte #111827, Text #C6CBD2;
- Handlungsfarbe Blau #3C83F6 statt Schwarz;
- Rahmen #253146.

**Für SM24:** Dieser Umbau bringt keine dunkle Darstellung. Die vorhandene Bühne (`.buehne`, `globals.css:228` ff.) bleibt ungenutzt, wie seit A-078. Für sie ist nichts zu tun.

## 3. Typografie

### 3.1 P&M (Paket)

| Rolle | Schrift | Schnitte | Einsatz |
|---|---|---|---|
| Oberfläche und Fließtext | Poppins | 400, 500, 600, 700 | 95 % aller Texte |
| Banner-Titel, Badges | Montserrat | 600, 700 | Banner, „Topseller“, einzelne H1 |
| Sonderschrift | axiforma | 500 | vereinzelt |
| deklariert, ungenutzt | FK Grotesk Neue | — | Altlast |

| Stufe | Größe / Zeile | Gewicht | Laufweite | Einsatz |
|---|---|---|---|---|
| 11 px | 11 / 16,5 | 500 | normal | Umschalter im Kopf |
| xs | 12 / 16 | 400 bis 700 | +0,3 px bei Versalien | Bezeichnung, Lagerkennzeichen, Eyebrow „NEWSLETTER“ |
| sm | 14 / 20 | 400 bis 500 | normal | Knöpfe, Felder, Pillen |
| base | 16 / 24 | 400 bis 700 | normal | Fließtext, Akkordeon-Titel (700) |
| lg | 18 / 28 | 600 | −0,72 px | Banner-Titel |
| xl | 20 / 28 | 600 | −0,5 px | Titel der Bereichskacheln |
| 2xl | 24 / 32 | 700 | −0,6 px | Karten- und Seitentitel |

**Muster:**
- Überschriften immer eng gesetzt (−0,025 em) und 600 oder 700.
- Preise fett und rechtsbündig, der Listenpreis kleiner und grau darunter.
- Zähler in Klammern im Label.

Das Paket nennt drei Schriftfamilien selbst eine Schwäche (Paket 07, Nr. 4) und rät zu einer Familie.

### 3.2 Für SM24

- **Schrift:** IBM Plex Sans bleibt (Festlegung 1, A-003; Bestand `tailwind.config.ts:23-27`).
  - Poppins, Montserrat und axiforma nein (S1).
  - Plex Mono nur noch für Codes und Maße in Eingabefeldern, nie als Beschriftung zur Zierde.
  - Damit erfüllt SM24 schon den Rat des Pakets: eine Familie.
- **Übernehmen:**
  - Überschriften in 600 oder 700, eng gesetzt mit −0,02 em bis −0,025 em (Festlegung 1);
  - Kartentitel 600;
  - Preise fett;
  - Zähler im Label, wenn die Zahl aus Daten kommt.
- **Nicht übernehmen:**
  - Größen unter 14 px (`src/app/(site)/schriftstufen.test.ts`, FA-26-01);
  - Eyebrows in Versalien;
  - zweite Schrift für Badges;
  - grauer Listenpreis neben dem Preis. SM24 zeigt keine Streichpreise (R9); Werte und Pflichtzusätze bleiben unverändert (G9).
- **Wortmarke:** Sie bleibt unverändert in Schrift, Form und Größe (G9, MA-12). Den Ersatz für die Wortmarke regelt `globals.css:61-63`. Die Farbe der „24“ ist eine eigene Frage (F-04-1).

**Zuordnung der Stufen** (Bestand `globals.css:173-181`; die Größen für Hero und H2 schlägt Dokument 03 vor, endgültig setzt sie Dokument 06):

| P&M-Stufe | SM24-Token | Bestandswert | Einsatz bei SM24 |
|---|---|---|---|
| 11 und 12 px | `--text-caption` | 14 px | Beschriftung, Badge, KI-Hinweis, Verfügbarkeit |
| 14 px (Knöpfe, Felder) | `--text-body` (Knopf, `button.tsx:43`), `--text-eingabe` | 17 bis 18 px, 17 px | Knöpfe, Eingaben (17 px verhindert Zoom auf iOS) |
| 16 px (Fließtext) | `--text-body` | 17 bis 18 px | Fließtext, mobil ≥ 17 px (`AUFTRAG.md` §12) |
| 18 px (Banner-Titel) | `--text-lead` | 18 bis 20 px | Einleitung |
| 20 px (Kacheltitel) | `--text-title` | 19 bis 22 px | Kachel- und Kartentitel |
| 24 px (Seitentitel) | `--text-headline` | 26 bis 36 px | H2 |
| keine | `--text-display` | 34 bis 60 px | H1; Dokument 03 schlägt 64 px am Desktop und 38 px mobil vor |

## 4. Radien

### 4.1 P&M (Paket)

| Stufe | Wert | Einsatz | Häufigkeit auf der Startseite |
|---|---|---|---|
| md | 6 px | Knöpfe, Felder, Umschalter | 28 × |
| lg (`--radius`) | 8 px | Symbolkästen, Listeneinträge, Dialoge | 99 × |
| xl | 12 px | Produkt- und Sektionskarte | 38 × |
| 2xl | 16 px | Bereichskacheln | 5 × |
| voll | 9999 px | Pillen, Farbfelder, runde Pfeilknöpfe | 50 × |
| Badge-Ecke | `0 8px` | „Topseller“ sitzt bündig in der Kartenecke | — |

**Lehre:** Der Radius wächst mit der Fläche, und ein Badge in der Ecke folgt der Kartenecke statt einer eigenen Rundung.

### 4.2 Für SM24

Die Leiter steht fest (Festlegung 3). Die Werte kommen von sicher24 (Dokument 03), das Prinzip der Stufung von P&M.

| SM24-Token (neu, additiv) | Wert | Einsatz | Gegenstück P&M | Grund der Abweichung |
|---|---|---|---|---|
| `--radius-karte` | 16 px | Karten, Kacheln, Kästen mit Inhalt, Dialoge | Karten 12, Bereichskacheln 16 | sicher24 nutzt 16 für alle Karten |
| `--radius-knopf` | 10 px | Knöpfe, Textknöpfe mit Rahmen | 6 | sicher24 nutzt 10; heute `rounded-md` = 6 px (`tailwind.config.ts:108`, `button.tsx:17`) |
| `--radius-feld` | 8 px | Felder, Auswahl, Mengenwähler, Hinweiskasten, Symbolfläche | Felder 6, Kästen 8 | Felder etwas weicher als bei P&M, klar unter den Knöpfen |
| `--radius-bild` | 12 px | Bilder in Karten (eingerückt), Abschnittsbilder | Karten 12 | Bildecke folgt der Karte, mit 8 px Einzug (Dokument 03) |
| voll | 9999 px | Schritt-Pillen, Zählerkreise | voll | gleich |
| kein Radius | 0 | Bänder, Kopf, Fuß, Topbar, Hero-Fläche, Tabellenzeilen | gleich | Flächen über die ganze Breite sind eckig |

Bündig in der Kartenecke sitzen bei SM24:
- Badges oben;
- der Hinweis „KI-generiert“ unten.

Beide sind nur an der inneren Ecke gerundet (Dokument 05).

S5 verlangt: Keine Stufe darf auf mehr als 40 % der Flächen einer Ansicht liegen. CODE zählt das im Slop-Audit. Was mit dem alten `--radius` (10 px, `globals.css:149`) und den abgeleiteten `lg`, `md` und `sm` (`tailwind.config.ts:106-109`) geschieht, entscheidet Dokument 06. Vorschlag: Die alten Namen bleiben als Verweise auf die neuen Tokens, bis keine Datei sie mehr nutzt.

## 5. Schatten und Tiefe

### 5.1 P&M (Paket)

| Stufe | Wert | Einsatz |
|---|---|---|
| xs | `0 1px 2px rgba(0,0,0,.05)` | Kopf, Felder, Produktkarten |
| sm | `0 1px 3px rgba(0,0,0,.1), 0 1px 2px -1px rgba(0,0,0,.1)` | Sektionskarten, Bereichskacheln |
| lg | `0 10px 15px -3px rgba(0,0,0,.1), 0 4px 6px -4px rgba(0,0,0,.1)` | Karussellkarten, Ausklapper |
| Fokus | `ring-2` in Ringfarbe, `outline-ring/50` | alle Bedienelemente |

Laut Paket entsteht die Tiefe vor allem über Rahmen (#E4E4E7), nicht über Schatten. Die drei Werte sind wörtlich die Tailwind-Standardschatten.

### 5.2 Für SM24

Das Prinzip „Tiefe über Rahmen“ übernimmt SM24, die Werte nicht (S5):

| Zustand | SM24 | Quelle |
|---|---|---|
| Karte ohne Bild, in Ruhe | Rahmen 1 px `--border` #DAE2EC, kein Schatten | P&M-Prinzip |
| Bildkachel, Aufgaben-Kachel | `--schatten-karte`: Geometrie `0 12px 32px -16px` wie bei sicher24, Farbe aus `--shadow-color` (`globals.css:157`); die Deckkraft setzt Dokument 06 | Dokument 03 |
| Hover auf Karte oder Kachel | Rahmen wechselt auf `--accent`, Schatten bleibt, kein Vergrößern | Dokument 03, S5 |
| Ausklapper, Menü, Dialog | vorhandenes `shadow-overlay` (`tailwind.config.ts:174`) | Bestand |
| `shadow-raised` | geht in `--schatten-karte` auf (Vorschlag) | `tailwind.config.ts:173` |
| Lichthof „Leuchten“ bei Hover und Druck | entfällt (Vorschlag, F-04-6) | `globals.css:159-162`, `tailwind.config.ts:175-178`; genutzt in `src/components/hub/hub.test.tsx` |

Den Fokusring setzt SM24 nicht halb durchsichtig wie P&M (`outline-ring/50`), sondern deckend. Grund und Werte stehen in Abschnitt 15.

## 6. Raster und Layout

| Merkmal | P&M (Paket) | SM24 | Grund |
|---|---|---|---|
| Rastereinheit | 4 px | 4 px, übernehmen | passt zu den Bestandsabständen |
| Inhaltsbreite | 1440 px, Rand 12 px | Inhalt 1280 px (`--shell-max`, heute 1240 px, `globals.css:167`); Shop-Listen bis 1440 px (`--shell-max-shop`) | Festlegung 13: sicher24 für Inhalt, P&M für Listen |
| Seitenrand | 12 px | nach Dokument 03 (sicher24 gemessen) | 12 px ist für Daumen zu knapp |
| Abstand zwischen Abschnitten | durchgehend 20 px | 80 / 56 px, mobil 48 / 24 px (Dokument 03) | P&M ist ein dichtes Werkzeug; SM24 soll ruhig wirken wie sicher24 |
| Abstand zwischen Karten | 20 px | 24 px, mobil 12 px (Dokument 03) | sicher24 |
| Innenabstand Karte | 12 px | 16 bis 24 px (Dokument 07) | mehr Luft für 17-px-Text |
| Kopf | fixiert, 61 px, `shadow-xs` | Desktop nicht fixiert, mobil weggleitend und kompakt zurück (Dokument 03, 11) | sicher24 |
| Produktraster | 5 / 2 / 1 Spalten bei 1943 px | 4 / 2 / 1 bis 1440 px (Dokument 03, 10) | größere Bilder, weniger Artikel |
| Produktseite | 25 / 55 / 20 % (Medien, Text, Kaufbox) | zwei Spalten (Dokument 03, 10) | die schmale Kaufbox taugt nicht für Laien |
| Umbruchpunkte | Tailwind 640 / 768 / 1024 / 1280 / 1536 | nach Dokument 06 | Bestand und sicher24 |

## 7. Symbole

**P&M (Paket):**
- Lucide-Umrisse mit 1,5 bis 2 px Strich und runden Enden.
- Größen: 16 px in Knöpfen, 20 bis 24 px im Kopf.
- Zustandssymbole stehen immer links vor dem Text.
- Eigene Korb-Familie: Korb, Korb mit Plus, mehrere Körbe, Korb mit Herz.
- Symbole der Bereichskacheln in einem weißen 44-px-Kasten.
- Kupfer-Funkeln für Kuratiertes.

**Für SM24:**
- **Lucide nein:** S4, und ein Test verbietet es (`src/components/autoschluessel/bestaetigung.test.tsx:74-77`, „nutzt keine lucide-Icons mehr“).
- **Eigene Glyphenfamilie** unter `src/components/visual/glyphen/`. Ihre Strichstärke `--icon-strich` 1,75 px (`globals.css:154`) liegt im Bereich von P&M.
- **Übernehmen:**
  - Größen 16, 20 und 24 px;
  - Zustandssymbol links vor dem Text;
  - jedes Symbol entweder mit sichtbarem Text oder mit zugänglichem Namen; Schmucksymbole `aria-hidden`.
- **Nicht übernehmen:**
  - Symbolkästen auf Kacheln;
  - Funkeln;
  - neue Korb-Varianten.

Für „In den Warenkorb“ reicht `warenkorb` mit Text. Die dekorativen Fach-Symbole in `src/components/visual/icons/` entfallen in Menü und Kacheln (Dokument 03).

| Rolle bei P&M | Glyphe bei SM24 (vorhanden) |
|---|---|
| Lupe | `suche` |
| Warenkorb, In den Warenkorb | `warenkorb` (mit Text) |
| Telefon | `telefon` |
| „Weiter →“, Zurück | `pfeil-rechts`, `pfeil-links` |
| Akkordeon, Untermenü | `winkel-unten`, `winkel-rechts` |
| Mengenwähler | `minus`, `plus` |
| Schließen | `kreuz` |
| Filter | `filter` |
| Standort | `ort` |
| verfügbar | `haken-kreis` |
| Vorlauf, Fertigung | `uhr` |
| Hinweis, Nachweis | `info`, bei echter Warnung `warnung` |
| nicht verfügbar | `verbot` |
| Erklärung (?-Ausklapper) | `hilfe` |
| PDF, Dokument | `dokument` |
| Termin | `kalender` |
| ja / nein in Tabellen | `haken`, `kreuz` (mit Text) |
| Bild fehlt | `bild-fehlt` |

Einen LKW oder Würfel wie bei P&M gibt es nicht. Ob eine neue Glyphe nötig ist, entscheidet Dokument 07. Vorschlag: nein, die vorhandenen reichen.

## 8. Bildsprache

| Bildtyp | P&M (Paket) | SM24 | Bild-IDs | Ziel |
|---|---|---|---|---|
| Produkt in der Karte | freigestellt auf Weiß, klein (80 bis 100 px), Platzhalter „Kein Bild vorhanden“ | abwandeln: nur echte Herstellerbilder mit Rechten oder eigene Fotos, freigestellt auf Weiß, mindestens 160 px Kantenlänge (Referenzanalyse vom 05.12.2026, nicht im Paket); Platzhalter aus dem Bestand (`src/components/ui/image-placeholder.tsx`, Glyphe `bild-fehlt`) | E03, E04 | 10 |
| Unterkategorie-Kachel | 150 × 75 px, weiß, Unterkante 3 px dunkel (#18181B), auf hellblauem Band | weglassen; SM24 nimmt die Kategoriekachel von sicher24 mit Freisteller auf hellgrauer Fläche | K01 bis K12, K14 | 03, 08, 10 |
| Ratgeberkarte | echte Fotos, 16:10 oben, darunter blaue Kategorie-Pille in Versalien (10 px) und Datum | übernehmen mit Abwandlung: 16:10 oben, Themenzeile 14 px in normaler Schreibung aus `topic`, Datum nur aus `updatedAt` (beide Felder in `content/guides.json`), keine Pille | R01 bis R04 | 08, 09 |
| Werbebanner | Karussell, diagonale Schnitte mit Grauverlauf, Stempel „KLICK MICH“ | weglassen (S3, Designelement) | keine | — |
| Saisoneffekt | Schneefall-Punkte im Dezember | weglassen | keine | — |
| Kennzeichnung KI-Bild | keine | SM24 kennzeichnet jedes generierte Bild (Festlegung 12) | alle generierten | 05, 17 |

Stil, Licht und Format der generierten Bilder stehen in Dokument 13. P&M gibt dafür nichts vor, weil seine Bilder Fotos oder Herstellerbilder sind.

## 9. Bewegung

| Merkmal | P&M (Paket) | SM24 |
|---|---|---|
| Dauern | 200 ms (schnell), 300 ms (Grundstufe) | vorhandene `--dauer-quick` 180 ms und `--dauer-base` 280 ms (`globals.css:190-191`); 20 ms Unterschied sieht niemand, also keine neuen Werte |
| Kurve | `cubic-bezier(0,0,0.2,1)` | vorhandene `--kurve-standard` `cubic-bezier(0.2, 0, 0, 1)` (`globals.css:195`), ebenfalls abbremsend |
| „Weiter →“ | Abstand zum Pfeil wächst von 6 auf 10 px in 200 ms | übernehmen als Verschiebung um 4 px, wie in Dokument 03 für die Aufgaben-Kachel |
| Kachel-Hover | Rahmen wird blau (300 ms), Symbolkasten hebt sich um 2 px | Rahmen wechselt auf `--accent`; nichts hebt sich, nichts wird größer (S5) |
| Seitenwechsel | Ladebalken in Markenblau | nein, neue Funktion ohne Bedarf |
| Warenkorb | Schublade von rechts | nein; der Warenkorb bleibt eine Seite (Festlegung 10) |
| Banner | automatisches Weiterschalten | nein |
| Saison | Schneefall | nein |

Weitere Regeln:
- Dieselbe Einblendung höchstens auf einem Drittel der Abschnitte (S8).
- `prefers-reduced-motion` schaltet jede Bewegung ab.
- Der Bewegungsschalter im Fuß bleibt (Dokument 03).
- Ob die übrigen Bestandsdauern (`--dauer-instant`, `-slow`, `-enter`, `-scene`) und -kurven (`-enter`, `-exit`, `-draw`, `globals.css:189-198`) entfallen, entscheidet Dokument 06.
- `--kurve-draw` diente den Zeichen-Animationen, die mit den Designelementen wegfallen.

## 10. Komponenten: Spezifikation und Übertrag

Alle P&M-Werte stammen aus dem Paket (`05-komponenten-bibliothek.md`, Abschnitte 2.1 bis 2.24). Die Ausschnitte heißen wie im Paket. Je Baustein folgt die Zeile „Für SM24“.

### 10.1 Bereichskachel (`NavigationCard`)
**P&M:**
- Grund #1A3F7A, weiße Schrift, Radius 16, Rahmen, `shadow-sm`; Höhe ≈ 292 px, Innenabstand 16 bis 20 px.
- Weißer 44-px-Symbolkasten.
- Titel 20/600 eng gesetzt, Text 14 px oder Pillen.
- Fuß „Weiter →“ mit `mt-auto`, 14/500.
- Hover: Rahmen #1E61B8 und Ring.
- Raster: 1 / 2 / n Spalten, Abstand 20 px.
- Beleg: `navigation-cards-bereiche.png`.

**Für SM24: weglassen als blaue Kachel**, weil Icon-Kacheln als Einstieg genau der Hub sind, den der Inhaber nicht mehr will (D-HUB). Übernehmen:
- die ganze Kachel klickbar;
- Aktionszeile am Kartenfuß mit `mt-auto`;
- Pfeilbewegung.

Ersatz ist die Aufgaben-Kachel mit Bild (Dokument 03). Ziel: 07, 08.

### 10.2 Produktkarte (`ProductCard`)
**P&M:**
- ≈ 300 × 350 px, Weiß, Rahmen #E4E4E7, Radius 12, `shadow-xs`.
- Serien-Badge oben links, „Topseller“ oben rechts mit Ecke `0 8px`.
- Bild ≈ 80 × 80.
- Kurzname 16/600 als unterstrichener Link, zwei Symbolknöpfe (Merkliste, Favorit).
- „Hersteller • Werksnummer“ 12 px; Bezeichnung 12/16 in #1E2939, höchstens drei Zeilen.
- Verfügbarkeit in zwei Zeilen mit Symbol, Trennlinie.
- Preiszeile: Einheit links, Netto 16/700 rechts, Listenpreis 12 px grau.
- Kaufzeile: Mengenwähler 36 px und schwarzer Korbknopf.
- Nicht verfügbar: rote Box statt Kaufzeile.
- Beleg: `produktkarte-grid.png`, `produktkarte-nicht-im-sortiment.png`.

**Für SM24: abwandeln.**
- Karte mit Rand `--border`, Radius `--radius-karte`; Bildfläche 8 px eingerückt mit `--radius-bild` (Dokument 03).
- Bild 1:1, nur echt (Abschnitt 8).
- Titel 17/600 (`--text-title-sm`), höchstens zwei Zeilen.
- Hersteller und Artikelnummer 14 px in `--foreground-muted`.
- Verfügbarkeitszeile nach 10.5, dann Trennlinie.
- Preis mit Pflichtzusätzen unverändert (G9), nur Typografie: fett, `--foreground`.
- Ein Knopf in `--primary`, 48 px hoch.
- Kein Mengenwähler in der Karte, keine Merkliste und kein Favorit (SM24 hat kein Kundenkonto; keine Route `/konto` gefunden, unsicher).
- Badges nur sachlich (10.4).
- Nicht lieferbar: Kasten nach 10.5 statt Knopf.

Ziel: 07, 10.

### 10.3 Produktzeile (Liste)
**P&M:**
- Volle Breite, ≈ 85 px hoch, Zebra Weiß / #FAFAFA.
- Bild 48 px, Kurzname, Hersteller, Bezeichnung, Verfügbarkeit, schwarzer Korbknopf 36 px, Preis rechts.
- Beleg: `produktzeile-listenansicht.png`.

**Für SM24: abwandeln, nur wo der Bestand schon Listen hat**: Codesuche (`src/app/(site)/schluessel-nach-code/shop-liste.tsx`), Artikelliste (`src/app/(site)/artikel/artikel-liste.tsx`).
- Zeile mindestens 72 px, Zebra mit `--surface-muted`.
- Bild 64 px.
- Aktion 48 px.
- Mobil stapeln (Dokument 03, Muster 3).
- Keine neue Listenansicht und kein Umschalter, wo es heute keinen gibt (Festlegung 10).

Ziel: 07, 10.

### 10.4 Badges
**P&M:**
- Serie mit Pfirsich-Verlauf und Funkeln (12/500).
- Topseller grau mit Montserrat 12/500, Ecke `0 8px`.
- „AS“ hellblau 11 px.
- Kategorie-Pille des Ratgebers: blau, Versalien, 10 px, fett.

**Für SM24: abwandeln.**
- Nur sachliche Badges, 14/500, Innenabstand 4 / 8 px, bündig in der Kartenecke, ohne Symbol.
- Zwei Tönungen:
  - neutral: `--surface-muted` mit `--foreground`;
  - Marke: helle Blautönung mit `--accent`.
- Badge `accent` umstellen: Der vorhandene Baustein `src/components/ui/badge.tsx:9` nutzt heute `bg-accent-soft text-accent`, also Teal. Er wird mit der Neubelegung von `--accent` blau.
- Kein „Topseller“, kein „beliebt“, kein Kürzel ohne Erklärung (P&M-Schwäche Nr. 9), keine Streichpreise.
- Wortlaut-Entwürfe aus der Referenzanalyse vom 05.12.2026 (nicht im Paket; Entwurf, Freigabe Inhaber): „Direkt bestellbar“, „Auf Anfrage“, „Nachweis erforderlich“ (F-04-4).

Der Berechtigungsnachweis steht unabhängig davon als Hinweiskasten in jedem Schlüsselweg (Rote Linie R13, Dokument 03). Ziel: 07, 10.

### 10.5 Verfügbarkeit (Lagerkennzeichen)
**P&M:**
- Immer Symbol, Farbe und Text, `role="status"`.
- Zustände: vorrätig (#008236), knapp (#F54900), Sofortdienst (#1E5BB9), Beschaffung (#C10007), nicht im Sortiment (rote Box #C10007 auf #FFE7E7).
- Auf der Produktseite zusätzlich ein ?-Ausklapper mit Erklärung.
- Beleg: `produktkarte-beschaffungsware.png`.

**Für SM24: übernehmen.** Inhalte kommen nur aus Datenfeldern, nichts wird geschätzt. Vorschlag für die Zuordnung (Zustandsnamen und Wortlaut: F-04-3):

| Zustand (aus Daten) | Glyphe | Farbe | Text |
|---|---|---|---|
| sofort lieferbar | `haken-kreis` | `--success` | Text aus dem Datensatz |
| Fertigung oder Vorlauf | `uhr` | `--foreground-muted` | Text aus dem Datensatz (die Referenzanalyse vom 05.12.2026, nicht im Paket, nennt als Beispiel „Vorlauf ca. 7 Tage“; Fundstelle im Bestand unsicher) |
| Prüfung oder Nachweis nötig | `info` | `--accent` | Text aus dem Datensatz |
| nicht verfügbar | `verbot` | `--danger` auf `--danger-soft`, Radius `--radius-feld` | Text aus dem Datensatz |

Die Erklärung hinter `hilfe` öffnet sich auf Klick und Tastatur, nicht beim Überfahren. Ziel: 07, 10.

### 10.6 Sektionskarte
**P&M:**
- Radius 12, Rahmen, `shadow-sm`, Weiß.
- Kopf mindestens 60 px, Titel 16 bis 18 / 600 bis 700 links.
- Rechts „Alle anzeigen (20)“ als hellblauer Knopf, 32 px hoch.

**Für SM24: abwandeln.**
- Den Kopf baut SM24 wie sicher24: H2, Unterzeile, rechts ein Textlink „Alle … →“; mobil steht der Link unter dem Inhalt (Dokument 03).
- Der Zähler in Klammern bleibt, aber nur aus Daten. Beispiel „Alle Ratgeber (8)“: Die Zahl wird aus `content/guides.json` gezählt, sie steht nicht fest im Text.
- Kein 32-px-Knopf, weil Ziele mindestens 44 px brauchen.

Ziel: 07, 08.

### 10.7 Kopf
**P&M:** fixiert, 61 px, Logo, Standortknopf, Baustellenknopf, Suchgruppe mit Umschalter „Suche | Schnellerfassung“, fünf quadratische Symbolknöpfe (36 px) ohne Text und ohne `aria-label`, schwarzer Kontoknopf. Beleg: `header-desktop.png`.

**Für SM24: weglassen.** Den Kopf baut SM24 nach sicher24 (Dokument 03, 11). Aus der P&M-Schwäche lernen: Jedes Symbol hat eine sichtbare Beschriftung (14 px) und einen zugänglichen Namen. Tooltips sind dann unnötig. Ziel: 07, 11.

### 10.8 Mengenwähler
**P&M:** drei Teile, je 36 px hoch: Minus, Zahlfeld (128 px), Plus. Abstand 8 px, danach der schwarze Korbknopf. Aktives Feld mit blauem Ring.

**Für SM24: abwandeln.**
- Minus und Plus je 44 × 44 px (Glyphen `minus`, `plus`).
- Zahlfeld 17 px, Rand `--input`, Radius `--radius-feld`.
- Grenzen und Logik bleiben wie im Bestand (Festlegung 10).

Ziel: 07, 10.

### 10.9 Kaufbox
**P&M:** ≈ 240 px breit; Zurück, Preis, Mengenwähler mit Korb, Einheit, Verfügbarkeitskasten, Einkaufsliste, Favorit, Ersatzteile. Beleg: `pdp-buybox.png`.

**Für SM24: abwandeln.** Reihenfolge:
1. Preis mit Pflichtzusätzen (Werte unverändert, G9)
2. Optionen bzw. Mengenwähler
3. ein Kaufknopf in `--primary`, 48 px hoch
4. Verfügbarkeit nach 10.5
5. Hinweiskasten Berechtigungsnachweis, wo der Weg ihn verlangt (Rote Linie R13)

Keine Einkaufsliste, kein Favorit. Mobil eine feste Kaufleiste mit einer Hauptaktion (Dokument 03, D-LEISTE). Ziel: 10, 11.

### 10.10 Eigenschaften-Tabelle
**P&M:**
- Zwei Spalten, Zeilen 19 px hoch, Zebra #F4F4F5 / Weiß.
- Beschriftung fett 12 bis 13 px.
- Ja / nein mit grünem Haken bzw. rotem Kreuz.
- Beleg: `pdp-kopf-eigenschaften.png`.

**Für SM24: übernehmen mit Abwandlung.**
- Zeile mindestens 40 px.
- Beschriftung 14/600 `--foreground-muted`, Wert 17 px `--foreground`.
- Zebra mit `--surface-muted`.
- Ja / nein immer mit Glyphe und Wort.
- Echte `<table>` mit `<th scope="row">`.

Ziel: 07, 10.

### 10.11 Unterkategorie-Kacheln
**P&M:** hellblaues Band mit leichtem Verlauf; Kachel 150 × 75 px, Radius 8, Unterkante 3 px dunkel; darunter Brotkrumen mit Trenner „/“. Beleg: `unterkategorie-kacheln-breadcrumb.png`.

**Für SM24: weglassen**, weil der Verlauf gegen S3 verstößt und die Kante ein Zierelement ist. Kategorien zeigt SM24 nach sicher24 (Dokument 03). Die Brotkrumen bleiben aus dem Bestand und bekommen nur das neue Aussehen: 14 px, Trenner als Glyphe `winkel-rechts` `aria-hidden`. Ziel: 07, 10.

### 10.12 Werkzeugleiste der Liste
**P&M:** links die Trefferzahl; rechts Schalter „Nur Lagerware“, Sortierung (36 px) und Umschalter Raster / Liste. Mobil läuft die Leiste über (Schwäche Nr. 1). Beleg: `plp-toolbar.png`.

**Für SM24: abwandeln, nur mit vorhandenen Funktionen.**
- Trefferzahl links (`role="status"`).
- Vorhandene Filter und Sortierung rechts, 44 px hoch.
- Mobil als Leiste unten, die sich nach oben öffnet, ohne waagerechtes Scrollen.
- Neue Filter oder Sortierungen entstehen nicht (Festlegung 10).

Ziel: 10, 11.

### 10.13 Seitenzahlen
**P&M:** „Zurück“ grau, Zahlen, aktive Seite als schwarzes Quadrat, „Nächste Seite“ schwarz. Beleg: `pagination.png`.

**Für SM24: abwandeln.**
- Aktive Seite mit Rahmen 2 px `--accent`, Schrift `--accent`, `aria-current="page"`.
- Ziele 44 × 44 px.
- „Weiter“ als Sekundärknopf.
- Die Handlungsfarbe bleibt Knöpfen mit Hauptaktion vorbehalten.

Ziel: 07.

### 10.14 Kopf eines Karussells
**P&M:** Titel 20/600 mit grauem Zähler, zwei schwarze Pfeilknöpfe (36 px) und ein hellblauer Knopf „Alle Produkte anzeigen“.

**Für SM24: weglassen.** Kein Karussell am Desktop; mobil gibt es die Wischleiste mit Anschnitt (Dokument 03, Muster 2). Ziel: 03, 11.

### 10.15 Dialoge
**P&M:** Radius 8, Titel 18/600, Beschreibung 14 px grau, Schließen oben rechts, schwarze Hauptaktion unten rechts.

**Für SM24: abwandeln.**
- Radius `--radius-karte`, Titel 20/600, Text 17 px.
- Schließen als `kreuz` 44 × 44 px mit Namen.
- Hauptaktion `--primary` unten rechts, mobil über die volle Breite unten.
- Fokusfalle, Escape und Rückgabe des Fokus wie im Bestand.

Ziel: 07.

### 10.16 Warenkorb-Schublade
**P&M:** Seitenblatt rechts, ≈ 60 % breit. Beleg: `warenkorb-drawer.png`.

**Für SM24: weglassen.** Warenkorb und Kasse bleiben in der Funktion gleich (Festlegung 10). Ziel: 10.

### 10.17 Leerzustand
**P&M:** Karte mit weichem Rahmen, Symbol 32 px, Titel 14/600, Text 12 px grau, mittig. Beleg: `leerzustand-karte.png`.

**Für SM24: übernehmen mit Abwandlung.**
- Glyphe 32 px in `--foreground-muted`.
- Titel 17/600, Text 17 px, linksbündig.
- Genau eine Aktion.
- Wortlaut nach Abschnitt 11.

Ziel: 07.

### 10.18 Akkordeon
**P&M:** umrandete Gruppe, Auslöser 56 px hoch, 16/700, rotes ⓘ links, Pfeil rechts, Trenner 1 px. Beleg: `accordion-wichtige-infos.png`.

**Für SM24: übernehmen mit Abwandlung.**
- Auslöser mindestens 56 px, 17/700, ganze Zeile als Schalter mit `aria-expanded`.
- Glyphe `winkel-unten` rechts, kein rotes Symbol links.
- Nach sicher24 auch das `plus` (Dokument 03, FAQ). Eine Form je Ansicht, Entscheidung Dokument 07.

Ziel: 07, 08.

### 10.19 Filter-Seitenleiste und Kategorie-Seitenleiste
**P&M:**
- Filterkarte mit Gruppen als Akkordeon.
- Farbfelder als runde Kreise.
- Häkchenlisten mit eigenem Scrollbereich.
- Kategorieleiste mit 36-px-Zeilen, Zebra und Trefferzahlen.
- Beleg: `filter-sidebar-farbe.png`, `kategorie-sidebar.png`.

**Für SM24:**
- Filter abwandeln, nur wo vorhanden: Gruppen als Akkordeon nach 10.18, Häkchen 24 px mit 44-px-Trefferfläche, kein eigener Scrollbereich in der Seite.
- Kategorieleiste weglassen; das Menü übernimmt sie (Dokument 03).

Ziel: 10.

### 10.20 Medienliste, Fuß, schwebende Elemente
**Medienliste:**
- P&M: 32-px-Zeilen, PDF mit rotem Symbol.
- SM24: abwandeln für vorhandene Downloads. Zeile 48 px, Glyphe `dokument`, Dateityp und Größe als Text, keine eigene PDF-Farbe.

**Fuß:**
- P&M: eine Zeile auf dunklem Verlauf mit Trennern „/“. Für ein Portal hinter einer Anmeldung reicht das (Paket 05 §2.23).
- SM24: weglassen. Der Fuß ist hell (A-078; heute `bg-surface-sunken`, `area-theme.test.ts:240`), mit allen Pflichtangaben unverändert (G9) und nach Dokument 03.

**Schwebende Elemente:**
- P&M: Chat-Kreis 48 px und Knopf „Feedback geben“ unten rechts.
- SM24: weglassen. Nichts überdeckt Inhalt (Dokument 03).

Ziel: 07.

## 11. Tonalität

**P&M (Paket 02 §11):**
- Sie-Form, sachlich und freundlich.
- Handlungsorientierte Beschriftungen: „Weiter“, „Alle anzeigen (20)“.
- Zähler in Klammern.
- Knappe Leerzustände: „Es wurden keine Belege gefunden“.
- Fehlertexte mit Beruhigung.
- Fachsprache wird nicht vereinfacht, weil die Leser Fachleute sind.

**Für SM24:**
- **Übernehmen:**
  - Sie-Form;
  - Beschriftung als Handlung („Zur Messanleitung“, nicht „Mehr“);
  - Zähler nur aus Daten;
  - kurze, höfliche Leer- und Fehlerzustände.
- **Abwandeln:** SM24 schreibt für Laien (KERN 2.0, `globals.css:169-172`). Fachbegriffe wie „Sicherungskarte“ oder „Profilzylinder“ bekommen beim ersten Auftreten eine kurze Erklärung.
- **Keine Gedankenstriche** in Kundentexten (S9). Der Fehlertext bei P&M benutzt einen; SM24 nicht.
- **Bestehende Texte bleiben** (Festlegung 10, D-TEXTE). Neue Wortlaute braucht es nur für neue Zustände.

Entwürfe (Entwurf, Freigabe Inhaber):

| Zustand | Entwurf |
|---|---|
| Leere Trefferliste der Suche (nur wenn F-03-5 freigegeben ist) | Titel „Keine Treffer“, Text „Zu diesem Begriff haben wir nichts gefunden. Prüfen Sie die Schreibweise oder öffnen Sie das Menü.“ |
| Zähler im Abschnittslink | „Alle Ratgeber (8)“, Zahl aus den Daten |
| Bild lädt nicht | kein Text im Bild; Alt-Text bleibt, Platzhalter aus dem Bestand |

## 12. Schwächen von P&M und was SM24 besser macht

Nach Paket 07 §2 und der eigenen Rechnung:

| Nr. | Schwäche bei P&M | SM24 macht es so |
|---|---|---|
| 1 | Werkzeugleiste läuft mobil über, Umschalter abgeschnitten | 390 px ohne waagerechten Überlauf; Filter als Leiste unten (10.12) |
| 2 | Symbolknöpfe ohne Text und ohne `aria-label` | sichtbare Beschriftung 14 px und zugänglicher Name (10.7) |
| 4 | drei Schriftfamilien | eine Familie: IBM Plex Sans (3.2) |
| 7 | Schrift 11 und 12 px | nichts unter 14 px (Test `schriftstufen.test.ts`) |
| 9 | Kürzel-Badges ohne Erklärung | nur ausgeschriebene, sachliche Badges (10.4) |
| 10 | Listenpreis hellgrau und klein | keine Streichpreise; Pflichtzusätze lesbar ≥ 4,5:1 |
| 11 | Karussell mit angeschnittenen Bannern | kein Karussell am Desktop |
| 8 | Werbebanner oben | kein Werbebanner |
| — | gedämpfter Text auf Grau 4,40:1 | `--foreground-muted` 6,42:1 auf `--surface-muted` |
| — | Feldrand 1,27:1 | `--input` ≥ 3:1 (Abschnitt 15) |
| — | Ziele 36 px | 44 px, Hauptaktionen und Kacheln 48 px (`AUFTRAG.md` §12) |
| — | Chat-Kreis und Feedbackknopf überdecken Inhalt | nichts schwebt über dem Inhalt |

## 13. Rollentabelle: P&M-Rolle → SM24-Token

**Grundgedanke:** P&M trennt Marke (Blau) und Handlung (Schwarz).
- **Variante A** trennt genauso: Marke Blau, Handlung Orange.
- **Variante B** legt beides in dasselbe Blau und unterscheidet über die Form: Fläche für Knöpfe, Unterstreichung für Links.

Beide Varianten haben genau eine Handlungsfarbe. Alle Hexwerte der SM24-Spalten sind Bestand. Wo „Dokument 06“ steht, gibt es noch keinen Wert.

| Rolle bei P&M | P&M (Paket) | SM24-Token | Variante A „Blau + Orange“ | Variante B „Nur Blau“ | Bemerkung |
|---|---|---|---|---|---|
| Seitenfläche | #FFFFFF | `--background` | Bestand #FAFBFD oder Weiß, Dokument 06 | gleich | — |
| Karte, Feldgrund | #FFFFFF | `--surface` | #FFFFFF (`globals.css:93`) | gleich | — |
| Fläche gedämpft | #F4F4F5, #FAFAFA | `--surface-muted` | #F2F6FB | gleich | Stahlblau statt Zink (F-04-2) |
| zweite Flächenstufe, Fuß | #F4F4F5 | `--surface-sunken` | #E5EBF3 | gleich | Fuß hell, Test `area-theme.test.ts:240` |
| dunkle Fläche | Verlauf #3C444F → #414D5D, Kachel #1A3F7A | `--surface-ink` | #1A2338 | gleich | kein Verlauf; Topbar, Menüspalte, Beratungsband (Dokument 03, F-03-2) |
| Text | #09090B | `--foreground` | #192133 (16,07:1 auf Weiß) | gleich | auch für Produktbeschreibung, kein Zwischenton |
| Text gedämpft | #71717A | `--foreground-muted` | #4F5A6D | gleich | 6,42:1 auf `--surface-muted` |
| Linie, nicht bedienbar | #E4E4E7 | `--border` | #DAE2EC | gleich | nur Trennung |
| Rahmen von Bedienelementen | #E4E4E7 | `--input` | neuer Wert ≥ 3:1, Dokument 06 | gleich | heute #CBD5E2, 1,48:1 |
| Handlung | #18181B | `--primary` | eigenes dunkles Orange, Dokument 06 | #123780 | die eine Handlungsfarbe |
| Handlung bei Hover | nicht benannt | `--primary-hover` | dunkleres Orange, Dokument 06 | #092661 | Weiß darauf ≥ 4,5:1 bzw. 14,37:1 |
| Schrift auf Handlung | #FAFAFA | `--primary-foreground` | Weiß, ≥ 4,5:1 | Weiß, 11,15:1 | — |
| Marke als Text (Links, Kicker, aktive Markierung) | `pum-1` #1E5BB9 | `--accent` (neu belegt; heute Teal #256A74, `globals.css:123`) | #123780 | #123780 | in B gleich `--primary` |
| Marke als Grafik (Linien, Hover-Rand, „24“) | `pum-1`, #1E61B8 | Grafikstufe `MARKENBLAU.accent` | #2E62C9 (5,67:1 auf Weiß) | gleich | `area-theme.ts:59-61` |
| Hellblau, aktiv und ausgewählt | #D6E2F5, #CFDCF2 | `--accent-soft` (neu belegt) | #EBF2FE | #EBF2FE | heute als `--primary-soft` |
| Hellblau stark | #B4CAE9 | `MARKENBLAU.muted` | #CDDFFE | gleich | #123780 darauf 8,27:1 |
| Tönung zur Handlungsfarbe | — | `--primary-soft` | helle Orangetönung, Dokument 06 | #EBF2FE | in A prüft CODE jede Verwendung (13 Stellen in 8 Dateien) |
| Fokusring | #1E61B8, halb deckend | `--ring` | #3672E9 | gleich | ≥ 3:1, Test `area-theme.test.ts:179-183` |
| verfügbar | #008236 | `--success` | #246F4C | gleich | — |
| knapp, Warnung | #F54900 | `--warning` | #894F08 | gleich | in A deutlich anders als die Handlungsfarbe (Abschnitt 17) |
| Fehler, nicht verfügbar | #C10007 auf #FFE7E7 | `--danger` auf `--danger-soft` | #A72B2B auf #FBEFED | gleich | — |
| destruktiv | #B20000 | `--destructive` | wie `--danger` (`globals.css:145`) | gleich | — |
| Info, Sofortdienst | #1E5BB9 | `--info` | neutral #4F5A6D (`globals.css:135`) | gleich | bleibt neutral |
| kuratiert, Serie, Ladebalken | Kupfer, Pfirsich-Verlauf, #1D5FC9 | keins | entfällt | entfällt | S3, Designelement |

**Wichtig für Variante A:** `text-primary` kommt im Bestand 402 Mal vor, `bg-primary` 36 Mal, `border-primary` 18 Mal (Zählung über `src/**/*.tsx`). In Variante B ändert sich daran nichts. In Variante A würde jeder Link und jede Hervorhebung orange. CODE muss deshalb:
1. jede Verwendung von `text-primary` und `border-primary` einordnen;
2. Links, Kicker und Markierungen auf `--accent` umstellen;
3. nur Handlungen (Knöpfe, Pfeile zur Hauptaktion, Zähler der Hauptaktion) auf `--primary` lassen.

Dieser Schritt ist auch für Variante B sinnvoll, weil er die Rollen sauber trennt. Dann ist der spätere Wechsel nur noch ein Tokenwert.

## 14. Was SM24 von P&M nimmt und was nicht

| Merkmal | Entscheidung | Grund |
|---|---|---|
| Rollen: eine Marke, eine Handlung, Status nur für Zustände | nimmt | Kern der P&M-Identität |
| Verhältnis 80 / 15 / 5 | nimmt | gezählt, überprüfbar (2.5) |
| P&M-Blau #1E5BB9 und Stufen | nimmt nicht | RL R11; SM24 hat eigenes Blau #123780 mit eigenen Stufen |
| Zink-Neutrale | nimmt nicht | S2; SM24 bleibt bei Stahlblau (F-04-2) |
| schwarze Handlungsfarbe | nimmt nicht | Rolle ja, Farbe nein: Variante A Orange, Variante B Blau |
| Poppins, Montserrat, axiforma | nimmt nicht | S1, Festlegung 1; IBM Plex Sans bleibt |
| enge Überschriften 600 / 700 | nimmt | ruhiger, fester Eindruck |
| Schrift 11 / 12 px | nimmt nicht | Mindestschrift 14 px |
| gestufte Radien | nimmt das Prinzip | Werte von sicher24 (4.2) |
| Schatten xs / sm / lg | nimmt nicht | S5 Standardschatten; Prinzip „Tiefe über Rahmen“ ja |
| 4-px-Raster | nimmt | passt zum Bestand |
| Abstand 20 px überall | nimmt nicht | sicher24-Abstände (Dokument 03) |
| Lucide | nimmt nicht | S4 und Test; eigene Glyphen |
| Zustand als Symbol, Farbe und Text | nimmt | Barrierefreiheit |
| atomare Bausteine | nimmt | Dokument 07 baut so |
| Zähler im Label | nimmt | nur aus Daten |
| Freisteller auf Weiß für Artikel | nimmt | nur echte Bilder |
| Ratgeberbild 16:10 | nimmt | R01 bis R04 |
| Unterkategorie-Band mit Verlauf und dunkler Kante | nimmt nicht | S3, Zierelement |
| Verläufe (Fuß, Banner, Serie) | nimmt nicht | S3 |
| dunkles Fußband | nimmt nicht | A-078, Fuß hell |
| Bereichskacheln mit Symbolkasten | nimmt nicht | D-HUB |
| Funkeln, Stempel, Schneefall | nimmt nicht | Designelemente |
| Funktionen für Fachbetriebe (Baustelle, Schnellerfassung, Preismodus, Merklisten) | nimmt nicht | SM24 verkauft an Endkunden; nur das Aussehen ändert sich |
| Sie-Form, höfliche Leerzustände | nimmt | ohne Gedankenstriche |

## 15. Barrierefreiheits-Korrekturen

Drei P&M-Werte liegen unter WCAG. Dazu kommen Lehren aus den P&M-Schwächen:

1. **Gedämpfter Text auf Grau:**
   - P&M: #71717A auf #F4F4F5 = 4,40:1.
   - SM24: `--foreground-muted` #4F5A6D erreicht 6,96:1 auf Weiß, 6,42:1 auf `--surface-muted` und 5,81:1 auf `--surface-sunken` (Rechnung). Der Test prüft das schon (`area-theme.test.ts:160-162`).
2. **Warnorange als Text:**
   - P&M: #F54900 auf Weiß = 3,60:1.
   - SM24: `--warning` #894F08 mit 6,59:1, immer mit Glyphe `warnung` oder `uhr` und Text.
   - Ein hellerer Orangeton dient nie als Text.
3. **Rahmen von Bedienelementen:**
   - P&M: #E4E4E7 = 1,27:1.
   - SM24 hat heute ebenfalls zu wenig: `--input` #CBD5E2 = 1,48:1, und `--border-strong` #B7C3D1 beim Überfahren = 1,79:1 (`src/components/forms/controls.tsx:13`).
   - **Korrektur:** Dokument 06 setzt `--input` so, dass er auf `--background`, `--surface` und `--surface-muted` mindestens 3:1 erreicht.
   - CODE ergänzt dafür einen Test in `area-theme.test.ts`. Ein neuer Test verschärft die Prüfung, er lockert nichts (G8).
4. **Fokus:**
   - P&M: Ring 2 px in halb deckender Farbe.
   - SM24: Ring 2 px deckend in `--ring` #3672E9 mit 2 px Abstand. Er erreicht 4,43:1 auf Weiß, 4,08:1 auf `--surface-muted` und 3,53:1 auf `--surface-ink` (Rechnung), also überall ≥ 3:1.
5. **Markenblau auf Dunkel:** #123780 auf `--surface-ink` hat nur 1,40:1 und #2E62C9 nur 2,76:1. Auf dunklen Flächen stehen Links, Kicker und aktive Markierungen deshalb in einem hellen Blauton aus Dokument 06, nie in `--accent`.
6. **Mindestschrift:** nichts unter 14 px, auch nicht für Badge, KI-Hinweis, Verfügbarkeit oder Brotkrumen.
7. **Ziele:** mindestens 44 × 44 px; Hauptaktionen und Kacheln 48 px (P&M: 36 px).
8. **Namen:** Jeder Symbolknopf hat einen zugänglichen Namen. Zustände stehen in `role="status"`, Auf- und Zuklappen in `aria-expanded`.
9. **Handlungsfarbe in Variante A:**
   - Weiß auf `--primary` und auf `--primary-hover` mindestens 4,5:1.
   - Wo Orange als Text erscheint (Pfeil mit Wort), ebenfalls 4,5:1 auf der jeweiligen Fläche.
   - Orange als reine Grafik mindestens 3:1.

## 16. Zusammenspiel: sicher24 und P&M, wer gewinnt wo

| Thema | sicher24 (Dokument 03) | P&M | SM24 nimmt | Grund |
|---|---|---|---|---|
| Seitenaufbau, Abschnittsfolge | Hero, Aufgaben-Kacheln, Bänder | Arbeitsfläche mit Kacheln | sicher24 | aufgeräumt, vor allem mobil |
| Inhaltsbreite | 1280 px | 1440 px | 1280, Listen 1440 | Festlegung 13 |
| Abstände | 80 / 56, mobil 48 / 24 | 20 | sicher24 | Ruhe |
| Kartenabstand | 24, mobil 12 | 20 | sicher24 | — |
| Schriftgrößen | große Überschriften | kleine Stufen | sicher24 | Wirkung im ersten Bildschirm |
| Schriftgewicht, Laufweite | 700, eng | 600 / 700, −0,025 em | beide gleichwertig, Festlegung 1 | — |
| Schriftfamilie | eigene | Poppins | keine von beiden: IBM Plex Sans | S1, A-003 |
| Farbverhältnis | viel Weiß, Rot sparsam | 80 / 15 / 5 | P&M | messbar |
| Handlungsfarbe | Rot | Schwarz | Rolle von beiden, Farbe nach D-FARBE | eine Handlungsfarbe |
| Markenfarbe | Rot zugleich Marke | Blau getrennt von Handlung | P&M-Prinzip mit SM24-Blau | Identität |
| Radien | Karten 16, Knöpfe 10 | gestuft 6 / 8 / 12 / 16 | Werte von sicher24, Stufung von P&M | Festlegung 3 |
| Schatten | weicher Kachelschatten | kaum Schatten, Rahmen | Kachelschatten nur an Bildkacheln, sonst Rahmen | S5 |
| Zustände, Verfügbarkeit | schwach | Symbol, Farbe, Text | P&M | Barrierefreiheit |
| Bausteinaufbau | nicht sichtbar | atomar | P&M | Dokument 07 |
| Bilder | Illustration, Freisteller, Szenen | Freisteller, Ratgeberfotos | sicher24 und BKS / Burg-Wächter (Dokument 05, 13) | Bildwunsch des Inhabers |
| Mobil | drei Muster | Lücken | sicher24 | Dokument 11 |
| Kopf | Burger, Suche, drei Symbole | dichte Werkzeugleiste | sicher24 | — |
| Fuß | hell | dunkles Band | hell | A-078 |
| Bewegung | leise | leise, 200 / 300 ms | Bestand ≈ P&M | keine neuen Werte |

## 17. Farbvarianten A und B (neutral dargestellt)

Beide Varianten halten die Regel „genau eine Handlungsfarbe“ ein. Beide behalten das SM24-Markenblau für Marke, Navigation und Links. Den Unterschied machen nur Handlungsknöpfe, Handlungspfeile und Akzent-Bild A02. Die Werte setzt Dokument 06. Vorher ordnet CODE jede Verwendung von `primary` ein: Links und Markierungen auf `--accent`, nur Handlungen auf `--primary` (Abschnitt 13, Abschnitt 18 Schritt 2, Dokument 06). Erst danach baut CODE beide Sätze umschaltbar an einer Stelle (Festlegung 11; Klärung K-25, Dokument 20).

| Merkmal | Variante A „Blau + Orange“ | Variante B „Nur Blau“ |
|---|---|---|
| Herkunft | Wunsch des Inhabers vom 28.11. (MA-65: „Orange als wichtige Markenfarbe“, „keine austauschbare blaue Standardvorlage“); FA vom 11.11. (MA-61) | Live-Stand seit A-074, A-078 und A-079; Empfehlung der Referenzanalyse vom 05.12.2026 (nicht im Paket) |
| Handlungsknöpfe, Pfeile der Hauptaktion | eigenes dunkles Orange | #123780 |
| Links, Kicker, aktive Markierung | #123780 | #123780 |
| Rollentrennung wie P&M | ja, über die Farbe | über die Form (Fläche oder Unterstreichung) |
| Wirkung | wärmer, Handlung springt stärker ins Auge; näher an sicher24 mit Rot | ruhiger, geschlossener; näher an P&M |
| „24“ der Wortmarke | heute Grafikblau #2E62C9; Orange nur nach F-04-1 | Grafikblau #2E62C9 |
| Bild A02 | Kunststoffkopf in Orange (Akzentsatz ORANGE) | Kunststoffkopf in Blau (Akzentsatz BLAU) |
| Risiko | Orange der Handlung und `--warning` liegen nah beieinander | Knöpfe und Links gleich gefärbt; Rollen nur über die Form |
| Folgen im Code | `--primary`, `--primary-hover`, `--primary-soft` neu; `text-primary` einordnen (Abschnitt 13); Tests fachlich ändern (Abschnitt 18) | `--accent` neu belegen, sonst keine Farbänderung |
| ohne Antwort des Inhabers | — | gilt (Festlegung 11) |

**Vorgaben an das Orange in Variante A** (Rahmen für Dokument 06, kein Wert):
- Eigener Wert. Kein Tailwind-Standardorange, also nicht #C2410C, #EA580C oder #F97316 (S2). Nicht P&M #F54900 (Rote Linie R11).
- Weiß darauf mindestens 4,5:1, auch im Hover. Als Grafik auf `--background` mindestens 3:1.
- Rechnung zur Orientierung (unsicher, Dokument 06 rechnet exakt): Bei einem Farbton von 42° bis 50° in OKLCH muss die Helligkeit bei etwa 0,56 oder darunter liegen, damit Weiß 4,5:1 erreicht. Dabei an der sRGB-Grenze bleiben (Test `area-theme.test.ts:185-193`).
- Klar unterscheidbar von `--warning` #894F08 (Farbton 62°, Helligkeit 0,485).
  - Der Test erkennt beide als Orange: `istOrange`, Buntheit > 0,06 bei Farbton 20° bis 80° (`area-theme.test.ts:33-36`).
  - Deshalb erscheint `--warning` nie als gefüllte Fläche, sondern als Text mit Glyphe auf `--warning-soft`.
  - Die Handlungsfarbe erscheint nur als gefüllter Knopf oder Pfeil, nie als Hinweistext.
- Die Bereichsfarben bleiben blau. Der Test „kein Orange mehr in der Marke“ (`area-theme.test.ts:93-95`) gilt damit in beiden Varianten weiter.

**Was der Inhaber an H-2 sieht:**
- A02 in beiden Akzenten aus der Musterrunde;
- zwei Vorschaubilder der Startseite, je eines pro Variante, in 1440 px und 390 px (Festlegung 11).

Hinweis zur Musterrunde: Nur A02 trägt Farbe. Die Musterrunde zeigt A01 als Zeichnung und als Render (M-01, M-02) und A02 als Zeichnung und als Render, je mit orangem und mit blauem Akzent (M-03 bis M-06). A03 ist nicht Teil der Musterrunde (Festlegung 2, Dokument 01, Anhang F; Klärung K-01, Dokument 20). Die Akzentsätze stehen in Dokument 13.

## 18. Umsetzungsschritte für CODE

1. **Entscheidung lesen:** Steht D-FARBE nicht in `ENTSCHEIDUNGEN.md`, gilt Variante B. Variante A baut CODE dann nur in der Vorschau.
2. **Rollen trennen (beide Varianten):**
   - Jede Verwendung von `text-primary` und `border-primary` einordnen.
   - Links, Kicker und Markierungen auf `--accent` umstellen.
   - `--accent` in `globals.css:123-125` von Teal auf das Markenblau setzen: Text #123780, Tönung #EBF2FE. Der Badge-Baustein `badge.tsx:9` übernimmt das automatisch.
   - Der Test `area-theme.test.ts:174` (`accent` auf `accent-soft` ≥ 4,5:1) bleibt gültig.
3. **Neue Tokens additiv in `globals.css :root`:** `--radius-karte`, `--radius-knopf`, `--radius-feld`, `--radius-bild`, `--schatten-karte`, `--shell-max` 1280 px, `--shell-max-shop` 1440 px. Werte nach Dokument 06, als OKLCH-Tripel, wo es Farben sind.
4. **`tailwind.config.ts`:** Radien und den Schatten unter eigenen Namen anbinden, keine Standardpalette, keine Standardschatten. Das Leuchten nach F-04-6 entfernen oder behalten.
5. **Variantenschalter an einer Stelle,** erst wenn Schritt 2 für jede Verwendung von `primary` erledigt ist (Klärung K-25, Dokument 20): Variante A belegt nur `--primary`, `--primary-hover`, `--primary-soft` und `--primary-foreground` neu. Die Form des Schalters legt Dokument 06 fest.
6. **`area-theme.ts`:** `MARKENBLAU` bleibt unverändert; die Bereiche bleiben blau.
7. **Tests fachlich anpassen, erst nach dokumentierter Entscheidung, nicht lockern (G8):**
   - `area-theme.test.ts:195-205` („Markenblau ist die Grundfarbe für Text und Aktionen“): in A auf „`--accent` ist das Markenblau, `--primary` die Handlungsfarbe“ umschreiben.
   - `:207-213` („kein Orange mehr“): in A auf „die Handlungsfarbe darf Orange sein; `--info`, `--ring` und die Bereichsfarben nicht“ umschreiben.
   - `:245-250` („24“ in Grafikfarbe): nur ändern, wenn F-04-1 „ja“ lautet.
8. **Neue Tests (verschärfen):**
   - `--input` ≥ 3:1 auf drei Flächen;
   - Weiß auf `--primary` und `--primary-hover` ≥ 4,5:1;
   - kein Hexwert aus den P&M-Spalten dieses Dokuments im Quelltext;
   - keine Tailwind-Standardfarbe als Klasse.
9. **Symbole:** nur Glyphen aus `src/components/visual/glyphen/`, kein Lucide.
10. **Schrift:** IBM Plex Sans bleibt; Laufweite der Überschriften −0,02 em bis −0,025 em.
11. **Prüfen:** Farbverhältnis nach 2.5, Kontraste nach Abschnitt 15, S5-Zählung der Radien. Zwei Vorschaubilder je Variante an den Nutzer (H-2). Nichts geht live vor H-6.

---

## Offene Fragen an den Inhaber

**F-04-1 · „24“ der Wortmarke in Orange?**
- Frage: Soll die „24“ in Variante A orange werden? Die FA vom 11.11. wollte das, Festlegung 2 schlägt es vor. Heute trägt sie das Grafikblau #2E62C9, und ein Test hält das fest (`area-theme.test.ts:245-250`). Das Logo gehört zu G9 (MA-12: bisheriges Logo bleibt).
- Empfehlung: Nur mit Ihrer ausdrücklichen Freigabe ändern. In der Vorschau zeigt CODE beide Fassungen nebeneinander.
- Folge ohne Antwort: Die „24“ bleibt in beiden Varianten Grafikblau.

**F-04-2 · Neutrale Grautöne**
- Frage: Sollen die Grautöne fast farblos werden wie bei P&M, oder bleiben sie im heutigen Stahlblau-Ton?
- Empfehlung: Stahlblau beibehalten. Die Wirkung von P&M kommt vor allem aus dem Verhältnis 80 / 15 / 5, nicht aus dem Grauton. Zink wäre zudem eine Tailwind-Standardpalette (S2).
- Folge ohne Antwort: Stahlblau bleibt; Dokument 06 prüft nur, ob die hellen Flächen etwas weniger Farbe tragen.

**F-04-3 · Wortlaut der Verfügbarkeits- und Zustandsanzeigen**
- Frage: Welche Zustände gibt es bei SM24 wirklich, und wie sollen sie heißen (zum Beispiel sofort lieferbar, Fertigung mit Vorlauf, Nachweis nötig, nicht verfügbar)?
- Empfehlung: Nur Zustände, die in den Daten stehen; Texte aus den Datenfeldern.
- Folge ohne Antwort: Es entstehen keine neuen Zustände. Angezeigt werden nur vorhandene Texte im neuen Aussehen nach 10.5.

**F-04-4 · Sachliche Badges**
- Frage: Dürfen Karten Badges tragen wie „Direkt bestellbar“, „Auf Anfrage“, „Nachweis erforderlich“ (Entwurf, Freigabe Inhaber)?
- Empfehlung: Ja, höchstens ein Badge je Karte, nur aus Daten.
- Folge ohne Antwort: keine Badges. Der Berechtigungsnachweis bleibt als Hinweiskasten in jedem Schlüsselweg (Rote Linie R13).

**F-04-5 · Vorhandener Orangewert**
- Frage: Gibt es einen festgelegten Orangeton aus dem alten Logo, aus Geschäftspapieren oder aus der FA vom 11.11.?
- Empfehlung: Falls ja, ist er der Ausgangspunkt für Variante A und wird nur so weit abgedunkelt, dass Weiß darauf 4,5:1 erreicht.
- Folge ohne Antwort: Dokument 06 bestimmt einen eigenen Wert nach den Vorgaben in Abschnitt 17.

**F-04-6 · Lichthof beim Überfahren**
- Frage: Soll das „Leuchten“ (heller Hof um Kacheln und Knöpfe beim Überfahren und Drücken, B-30 und B-34) entfallen?
- Empfehlung: Ja. Es ist ein Gestaltungselement; weder sicher24 noch P&M nutzen so etwas.
- Folge ohne Antwort: Es entfällt in der Vorschau und bleibt live bis zur Freigabe der Musterseiten (H-6).

## Prüfliste

- [ ] Kein Hexwert aus einer P&M-Spalte dieses Dokuments im Quelltext (Suchlauf über `src/` nach #1E5BB9, #1A3F7A, #1E61B8, #18181B, #09090B, #71717A, #E4E4E7, #F4F4F5, #FAFAFA, #F54900, #008236, #C10007).
- [ ] Keine Tailwind-Standardfarbe, kein Standardschatten, keine Poppins, Montserrat oder axiforma, kein Lucide.
- [ ] Genau eine Handlungsfarbe `--primary`; Links, Kicker und Markierungen in `--accent`.
- [ ] `--accent` ist Markenblau, nicht mehr Teal; der Badge-Baustein zeigt Blau.
- [ ] In Variante A sind alle 402 `text-primary` eingeordnet; Orange erscheint nur bei Handlungen.
- [ ] `--warning` erscheint nie als gefüllte Fläche; die Handlungsfarbe nie als Hinweistext.
- [ ] Weiß auf `--primary` und `--primary-hover` ≥ 4,5:1 (beide Varianten).
- [ ] `--input` ≥ 3:1 auf `--background`, `--surface` und `--surface-muted`, mit neuem Test.
- [ ] Fokusring 2 px deckend, ≥ 3:1 auf allen Flächen einschließlich `--surface-ink`.
- [ ] Auf `--surface-ink` kein `--accent`-Text; heller Blauton aus Dokument 06.
- [ ] Radienleiter 16 / 10 / 8 / 12 / voll / 0; keine Stufe auf mehr als 40 % der Flächen (S5).
- [ ] Karten ohne Bild nur mit Rahmen; `--schatten-karte` nur an Bildkacheln; kein Vergrößern beim Hover.
- [ ] Zustände immer mit Glyphe, Farbe und Text, `role="status"`, Inhalte nur aus Daten.
- [ ] Zähler nur aus Daten gezählt, nie fest im Text.
- [ ] Nichts unter 14 px; Fließtext mobil ≥ 17 px; Ziele ≥ 44 px, Hauptaktionen ≥ 48 px.
- [ ] Kein Karussell am Desktop, keine Schublade für den Warenkorb, nichts schwebt über dem Inhalt.
- [ ] Fuß hell; alle Pflichtangaben, Preise und Erreichbarkeit unverändert im Wortlaut (G9, R9).
- [ ] Wortmarke unverändert; Farbe der „24“ nur nach F-04-1.
- [ ] Tests nur nach dokumentierter Entscheidung fachlich geändert, keine Prüfung gelockert (G8).
- [ ] Farbverhältnis auf der Startseite in 1440 und 390 px gemessen und in Dokument 20 eingetragen.
- [ ] Beide Varianten als Vorschau gezeigt; ohne Antwort gilt Variante B.
