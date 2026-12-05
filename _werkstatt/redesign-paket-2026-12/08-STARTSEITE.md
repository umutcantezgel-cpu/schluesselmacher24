# 08 · Startseite

**Zweck:** Bauanleitung der neuen Startseite, Abschnitt für Abschnitt, für Desktop (1440 px) und Mobil (390 px): Aufbau, Komponenten, Tokens, Bild-IDs, Daten und Textentwürfe. Dazu: was wegfällt (mit Fundstelle), wie jedes heutige Hub-Ziel erreichbar bleibt, welche Entscheidung vorher eingetragen sein muss und welche Abnahme- und Testkriterien fachlich angepasst werden.
**Leser:** CODE (baut), Inhaber (gibt Texte und Entscheidungen frei). CHROME prüft in P7 mit Dokument 11 und 20.
**Abhängigkeiten:** 01, 02, 03, 05, 06, 07, 11, 12, 13, 17, 20.
**Stand:** 05.12.2026. Belege als `Datei:Zeile`; Pfade ohne Ordner liegen in `src/app/(site)/`.

---

## 0. Spielregeln

1. **Erst die Entscheidung, dann der Bau.** Du baust erst, wenn der Nutzer D-HUB in deinem Chat bestätigt hat und der Eintrag aus Abschnitt 22 in `_werkstatt/ausbau/ENTSCHEIDUNGEN.md` steht (Festlegung 4). Ohne Antwort bleibt der Hub live (Dokument 02).
2. **Texte.** Jeder neue Text ist „Entwurf, Freigabe Inhaber“ (D-TEXTE). „Bestand“ heißt: Der Text steht schon im Code oder in den Daten; du liest ihn aus der genannten Quelle, statt ihn aus diesem Dokument zu kopieren.
3. **Tokens.** Namen aus `globals.css` und die additiven aus Dokument 06. Hex in Klammern ist der Zielwert aus Dokument 06, Abschnitt 2 (Variante B). `--accent` wird Markenblau #123780 (heute Petrol #256A74). `--primary` ist in Variante B #123780, in Variante A ein dunkles Orange; ohne Antwort gilt B (Festlegung 11).
4. **Komponenten** und Dateinamen nach Dokument 07. Vorhandene Bausteine (`Accordion`, `ButtonLink`, `HerstellerBereich`, `PartnerSektion`, `ZahlartenZeile`) baust du um.
5. **Maße** nach Dokument 06, Abschnitt 4: Desktop 1440 × 900, Inhalt 1208 px ab x 116; mobil 390 × 844, Inhalt 342 px.
6. **Sektionskopf** nach Dokument 07, Abschnitt 17: ohne Kicker, Sektionslink mobil unter dem Inhalt. Auf Karten steht höchstens eine Themenzeile in normaler Schreibung, 14 px / 600, Farbe `--accent`, keine Versalien mit Laufweite (Klärung K-11, Dokument 20).
7. **Bilder** nur mit IDs aus der Bildliste (Dokument 12, Anhang A), jedes generierte mit „KI-generiert“ (Dokument 05, Abschnitt 4). Ohne freigegebenes Bild gilt die Ausweichform (Abschnitt 19).
8. **Gesperrt (G9):** Preise, Anzahlung, Vorlauf, Rechtstexte, Firmen- und Kontaktdaten, Wortmarke, Erreichbarkeit, Zahlarten, Einwilligung.
9. **Textregeln** (`AUFTRAG.md` §14): keine Gedankenstriche, Ausrufezeichen, Floskeln, rhetorischen Fragen. Fragen nur in Überschriften (Ratgeber, FAQ); dort nimmt sie das Prüfwerkzeug aus (`_werkstatt/ausbau/werkzeuge/stil.mjs:109`). Neue Entwürfe ohne Bindestrich-Zusammensetzungen, weil `stil.mjs:71` sie meldet; Abkürzungen wie „KI-generiert“ und „E-Mail“ sind ausgenommen (`stil.mjs:88`).

---

## 1. Seitenplan

| Nr | Abschnitt | Fläche | Desktop ≈ px | Bilder | Daten |
|---|---|---|---|---|---|
| 2 | Topbar | `--surface-ink` (#1A2338) | 36 | keine | `erreichbarkeit(settings)` |
| 3 | Kopf | `--background` (#FFFFFF) | 96 | keine | `navigationsGruppen()`, Warenkorb |
| 4 | Hero | Foto | 703 | H01 (Empfehlung), H02, H03 | `seo.json`, `getCodeLines()` |
| 5 | Aufgaben-Kacheln | `--background` | 291, ragt 112 in den Hero | A01 bis A06 | `content/startseite.json` (neu) |
| 6 | Kategorieraster | `--background` | ≈ 760 | K03, K01, K02, K07, K08, K09, K04, K05, K06, K10, K11, K14 | `content/startseite.json` |
| 7 | Autoschlüssel und Fahrzeugklassen | `--background` | ≈ 840 | F01 bis F06 | `seo.json`, `settings.booking`, `rubriken.json` |
| 8 | Konfiguratoren | `--surface-muted` (#F4F6F8) | ≈ 1 150 | C01 bis C04, C05 optional | `rubriken.json`, `navigation.ts` |
| 9 | Messhilfe | auf Fläche 8 | 104 | keine | statisch |
| 10 | Direkt bestellen | `--background` | ≈ 420 | K07 | `getCodeLines()` |
| 11 | Hersteller | `--background` | ≈ 300 | keine (E05 nur mit Freigabe) | `hersteller.json` |
| 12 | Beratung und Kontakt | `--surface-ink` | ≈ 800 | ohne Bild bis E02; B02 nur nach Freigabe (F-15-7) | `settings.company`, Erreichbarkeit |
| 13 | Hausverwaltung, Gewerbe, Partner | `--background`, Kasten `--surface-muted` | ≈ 830 | B01 | `NAV_AREAS`, `PARTNER_SEKTION` |
| 14 | Ratgeber | `--surface-muted` | ≈ 640 | R01 bis R04 | `getGuides()` |
| 15 | Häufige Fragen | `--background` | ≈ 600 | keine | FAQ der Leistungsseiten |
| 16 | Über SCHLÜSSELMACHER24 | `--surface-muted` | ≈ 260 | keine | `seo.json` `intro` |
| 17 | Zahlarten | im Fuß | 0 bis 60 | keine | `onlineZahlarten()` |
| 18 | Fuß | `--surface-sunken` (#EBEDF0) | ≈ 520 | keine | wie heute |

**Abweichungen vom Vorschlag in Dokument 03, Abschnitt 6:** Hersteller stehen vor der Beratung, weil FA-19 sie früh sichtbar verlangt (`page.tsx:395`). Die Partnersektion bleibt als Leiste in Abschnitt 13 (FA-08-02). Abschnitt 7 trägt den Autoschlüssel-Schwerpunkt der Werkstatt (L-004, `page.tsx:173`). Bewertungen, Siegel und Eigenmarke entfallen (R4, R5).

**Erster Bildschirm:** Desktop: Topbar und Kopf bis 132, Hero bis 835, Oberkante der Kacheln 723, ihre Bilder bis etwa 859 sichtbar. Mobil: Topbar und Kopf bis 168, Hero bis 782, Kacheln ab 726. Jeder Weg ist im ersten Bildschirm über Suchfeld und Menü erreichbar (Festlegung 4).

---

## 2. Topbar

| | Desktop | Mobil |
|---|---|---|
| Aufbau | 36 px, drei gleich breite Felder (≈ 403 px), 1-px-Trenner `--border` der dunklen Fläche (#384258), Inhalt mittig | 44 px (Dokument 11, Abschnitt 2), eine Zeile: links Kernaussage, rechts Telefonlink |
| Schrift, Glyphen | 14/20 px 600 weiß; `uhr`, `telefon`, `kalender` 16 px im hellen Blauton für dunkle Flächen, `aria-hidden` | ohne Glyphen |
| Ziel | Telefonlink mit 44 px Trefferhöhe (Innenabstand, ohne die Leiste zu erhöhen) | 44 × 44 px |

**Daten:** `erreichbarkeit(settings)` (`src/lib/erreichbarkeit.ts:15`); Telefon aus `kontakt(settings.company).telefon` (`src/lib/rechtliches/firma.ts:74`) mit `telefonLink()`. Ohne veröffentlichte Nummer entfällt der Link.
**Text (Bestand, Wortlaut `content/settings.json:95-99`):** „24 Stunden erreichbar“ · „Notdienst rund um die Uhr“ · „Werkstatt und persönliche Beratung nach Terminvereinbarung“. Nie fest im Code, nie gekürzt (R9). Mobil stehen alle drei Zeilen im Menü (Dokument 11, Abschnitt 4) und im Fuß.

---

## 3. Kopf

| | Desktop | Mobil (Dokument 11) |
|---|---|---|
| Höhe, Lage | 96 px (Suchfeld 56 plus je 20), **nicht fixiert** | 124 px unter der Topbar (Zeile 64, Suchfeld 48, Abstand 12); scrollt weg, kommt beim Hochscrollen kompakt (64 px) zurück |
| Links | Menüknopf 48 × 48 px, Glyphe `menue` 24 px, Beschriftung „Menü“ 14 px | Wortmarke |
| Mitte | Wortmarke unverändert (Farbe der „24“ nach D-FARBE), Suchfeld ≈ 560 × 56 px | Suchfeld als zweite Zeile 342 × 48 px |
| Rechts | Symbolknöpfe 64 × 64 px: „Anrufen“ (`telefon`), „Termin“ (`kalender`), „Warenkorb“ (`warenkorb` mit Zahl) | Warenkorb, Menü je 44 × 44 px (Dokument 11, 3.1) |

**Suchfeld:** Rand 1 px `--input` (#7F8792, 3,64:1; heute #CBD5E2 mit 1,49:1), `--radius-feld`, Schrift 18 px, Lupenknopf 48 × 48 px rechts innen, `type="search"`, `name="q"`, Formular `GET /suche`. **Kopfsymbole:** Glyphe 24 px und Beschriftung 14/20 px `--foreground`, Hover Grund `--surface-muted`, Fokus Ring 2 px `--ring` (#3672E9). Kein „Konto“ (es gibt kein Kundenkonto).
**Ziele (Bestand):** „Anrufen“ als `tel:` (ohne Nummer entfällt es); „Termin“ zu `/autoschluessel/anfrage` (heute Kopfknopf, `src/components/layout/site-header.tsx:192-195`); „Warenkorb“ zu `/warenkorb`, Zahl erst nach dem Hydrieren (`site-header.tsx:94`, `:185`). Spätes Vorladen bleibt (D-044, `site-header.tsx:84`).
**Menü:** Desktop-Flyout nach Dokument 03, 4.3 und Dokument 07; mobil Vollbild nach Dokument 11; Inhalt aus `navigationsGruppen()` (`src/lib/navigation.ts:386-411`). Eine zusätzliche Navigationszeile entscheidet D-NAV (Empfehlung: nein).
**Suche (neu, F-03-5):** Ergebnisseite `/suche`, serverseitig, ohne Datenbank, ohne neue Bibliothek (G7), ohne Speicherung der Begriffe. Index beim Build aus `NAV_AREAS`, `rubriken.json`, `service-pages.json`, `guides.json`, `tutorials.json`, Fahrzeugmarken aus `vehicles.json`, Code-Serien nur wenn echt. Ohne Zustimmung gilt die Folge aus F-07-3 (Dokument 07, Abschnitt 26).
**Technik:** Heute `fixed inset-x-0 top-0` mit `pt-header` (`site-header.tsx:153`, `layout.tsx:108`) und `scroll-padding-top` (`globals.css:322-353`). Desktop statisch, mobil `sticky` mit `data-kopf` (Dokument 07, Abschnitt 2; Dokument 11); `scroll-padding-top` nach Dokument 06, Abschnitt 12.1; `layout.test.ts:50` fachlich ändern (Abschnitt 23).

---

## 4. Hero

| | Desktop | Mobil |
|---|---|---|
| Fläche | 1440 × 703 px, `min-height: 680px`, `padding: 96px 0 184px` | 390 × 676 px (`aspect-ratio: 15/26`, zeigt das ganze Mobilbild; wächst nur, wenn H1 oder Lead mehr Zeilen brauchen), `padding: 56px 0 104px`; abweichend von sicher24 (390 × 614), Klärung K-31 |
| Bild | 8:3, Quelle 2560 × 960, `cover`, `object-position: right center` | eigenes Hochformat 15:26, Anzeigebasis 750 × 1300 (Master 1170 × 2028 px nach Dokument 17; Klärung K-03, Dokument 20), `object-position: center bottom`, Motivgruppe zwischen etwa 66 und 92 % der Bildhöhe (Klärung K-31) |
| Textspalte | 695 px ab x 116, senkrecht mittig in y 96 bis 519 | 342 px ab x 24, oben |
| H1 | 64/66 px 700 −0,025 em weiß, höchstens 2 Zeilen | 38/40 px, höchstens 3 Zeilen |
| Lead | 20/32 px `--foreground-muted` der dunklen Fläche (#C5CFDB), unten 32 px | 18/29 px, höchstens 3 Zeilen, unten 24 px |
| Aktionen | Hauptknopf 48 px; 24 px daneben weißer, unterstrichener Textlink mit `pfeil-rechts` | Knopf 342 × 48 px, Textlink darunter (44 px Trefferhöhe) |
| KI-Hinweis | rechts, `bottom: 128px` (Überlappung 112 + 16) | rechts, `bottom: 72px` (56 + 16) |

Tablet 768 bis 1023 px: Desktopbild mit `object-position: right center`, Höhe ≈ 640 px (unsicher, am Bild prüfen).

**Tokens:** Knopf `--primary`, Hover `--primary-hover`, `--radius-knopf`, auf der dunklen Fläche #AFD5FE mit dunkler Schrift, Fokus `--ring` (#86C5FA) mit 2 px Abstand. Keine Überlagerung, kein Verlauf (S3), keine Bewertungsbox; der Platz bleibt frei.
**Bild (D-HERO):** H01 (Empfehlung), sonst H02 oder H03; `src/bilder/hero/sm24-h01-hero-haustuer-blaue-stunde.webp` und `…-mobil.webp`. Art Direction mit `getImageProps()` und `<picture>`: `<source media="(min-width: 768px)">` Desktopbild, `<img>` Mobilbild (Dokument 07, Abschnitt 6) (Next-Doku `node_modules/next/dist/docs/01-app/03-api-reference/02-components/image.md`, „Art direction“). `sizes="100vw"`. Nur dieses Bild mit `loading="eager"` und `fetchPriority="high"`; kein `priority`, kein `preload`. Alt-Text aus Dokument 17 mit „(KI-generiert)“. **Kontrast:** In der Textzone (Desktop x 116 bis 811, y 96 bis 519; mobil x 24 bis 366, y 56 bis etwa 440) gelten die Schwellen von MS-1; sonst neu erzeugen, nicht abdunkeln (Dokument 17). Verbindlich sind die Schwellen von MS-1 in Dokument 17 (Klärung K-05, Dokument 20: Mittelwert höchstens 45, kein Punkt über 110, höchstens 5 % der Punkte mit relativer Luminanz über 0,183). Mobil liegt die Textzone in der freien Fläche: STIL-H und alle Mobil-Prompts lassen die oberen 65 % frei, die Motivgruppe sitzt zwischen etwa 66 und 92 % der Bildhöhe (Klärungen K-04 und K-31, Dokument 20; F-08-5 damit erledigt). Lead mobil bleibt höchstens drei Zeilen.
**Daten:** H1 und Lead aus `getPageContent('')`; Codeziel `codeZiel` (`page.tsx:131-132`, ohne Codeprodukte `CODE_ANFRAGE_PFAD`); `SpaetVorladen` mit `heroZiele()` bleibt (`page.tsx:103-105`).
**Text:**
- H1, Entwurf, Freigabe Inhaber: „Schlüssel und Autoschlüssel aus Wetzlar“. Passt zum Titel „Schlüsselwerkstatt in Wetzlar“ (`seo.json`) und trägt alle sechs Kacheln.
- H1, Alternative (Bestand, `seo.json` `headline`): „Autoschlüssel nachmachen und programmieren“.
- Lead (Bestand, `seo.json` `subline`): „Wir fertigen Ihre Schlüssel in unserer Werkstatt in Wetzlar und liefern Schlüssel nach Code in ganz Deutschland.“
- Hauptknopf (Bestand, `page.tsx:219`): „Autoschlüssel-Termin anfragen“ zu `/autoschluessel/anfrage`.
- Textlink (Bestand, `page.tsx:226`): „Schlüssel nach Code bestellen“, ohne Codeprodukte „Schlüssel nach Code anfragen“.

`#hub-frage` (`src/components/hub/intent-hub.tsx:56-58`) entfällt.

---

## 5. Aufgaben-Kacheln

| | Desktop | Mobil |
|---|---|---|
| Lage, Raster | `margin-top: -112px`, danach `padding-bottom: 56px`; 6 Spalten à 181 px, Abstand 24 | `margin-top: -56px`; 2 Spalten à 165 px, 3 Reihen, kein Wischen |
| Kachel | 181 × 291 px (267 plus KI-Zeile), weiß, Rand 1 px `--border` (#E3E5E9), `--radius-karte`, `--schatten-karte`, `padding: 24px 20px 22px` | 165 × ≈ 246 px, `padding: 16px 14px` |
| Bild | 112 × 112 oben links | 88 × 88 |
| Pfeil | `pfeil-rechts` 16 px `--primary`, oben rechts (22/20 px), `aria-hidden` | gleich |
| Titel, Untertitel | 20/26 px 700; 15/22 px `--foreground-muted`; je höchstens 2 Zeilen | 18/24 px; 15/21 px |
| KI-Hinweis | Zeilenform: „KI-generiert“ 14 px `--foreground-muted`, rechtsbündig, letzte Zeile (Dokument 05, 4.5 b) | gleich |

**Zustände und Barrierefreiheit** nach Dokument 07, Abschnitt 7 (ganze Kachel ein Link, Pfeil rückt 4 px, kein Vergrößern). Liste `<ul>` in `<section aria-label="Aufgaben">`, keine sichtbare und keine versteckte Überschrift.
**Bilder:** A01 bis A06, 1:1, ≥ 704 px, STIL-A-ZEICHNUNG oder STIL-A-RENDER (D-KACHELSTIL), Akzent nur A02 (D-FARBE); `src/bilder/aufgaben/`; `sizes="(min-width: 1024px) 112px, 88px"`.
**Daten:** neue Datei `content/startseite.json` (additiv, JSON-Rückfall nach G6) mit `kacheln[]` (`id`, `titel`, `untertitel`, `ziel`, `bild`), gelesen über `getStartseite()` in `src/lib/data`. So bleiben die Kacheln aus Daten pflegbar (G-11).

**Kacheln** (Reihenfolge und Ziele aus Dokument 12, 3.1; Texte Entwurf, Freigabe Inhaber):

| Pos | Bild | Titel | Untertitel | Ziel |
|---|---|---|---|---|
| 1 | A01 | Autoschlüssel | Nachmachen, anlernen, ersetzen | `/autoschluessel` |
| 2 | A02 | Schlüssel nach Code | Möbel, Briefkasten, Spind | `/schluessel-nach-code` |
| 3 | A03 | Zylinder nach Maß | Ein Schlüssel für alle Türen | `/gleichschliessende-zylinder` |
| 4 | A04 | Schließanlage | Planen und anfragen | `/schliessanlagen` |
| 5 | A05 | Zutritt mit Chip | Digitale Zylinder und Leser | `/elektronische-zutrittsloesungen` |
| 6 | A06 | Schlüssel einschicken | Original senden, Kopie erhalten | `/schluessel-einschicken` |

Abweichung zu Dokument 12 nur bei Position 3: G-09 verlangt die Laienerklärung der Sperrschließung; „ein Schlüssel für alle Türen“ ist Bestand (`content/rubriken.json`, Rubrik `sperrschliessung`, `zusatz`).

---

## 6. Kategorieraster

| | Desktop | Mobil |
|---|---|---|
| Raster | 6 × 2, Kachel 181 × 275 px (251 plus KI-Zeile), Abstand 24 | 2 Spalten à 165 px, 6 Reihen, Abstand 12 |
| Kachel | `--surface-muted`, `--radius-bild` (12 px, F-07-6), ohne Rand und Schatten, `padding: 18px 16px` | `padding: 18px 12px` (Dokument 11, Abschnitt 7) |
| Bild, Text | 149 × 149 oben mittig mit Alpha; Beschriftung 17/24 px 700 linksbündig; KI-Zeile | Bild 141 × 141 |

Zustände nach Dokument 07, Abschnitt 8; `sizes="(min-width: 1024px) 149px, 141px"`. **Daten:** `content/startseite.json` `kategorien[]`. Die Ziele weichen bewusst vom Feld `ziel` in `content/kategorien.json` ab, das für den Shop gilt.
**Text:** H2, Entwurf: „Leistungen und Produkte“. Unterzeile, Entwurf: „Auf jeder Seite sehen Sie, was Sie direkt bestellen und was Sie bei uns anfragen.“ Sektionslink (Bestand, `page.tsx:341`): „Alle Kategorien im Shop“ zu `/shop`. Keine Artikelzahl (R4).

| Reihe 1 | Bild | Ziel | Reihe 2 | Bild | Ziel |
|---|---|---|---|---|---|
| Autoschlüssel | K03 | `/autoschluessel` | Gehäuse und Ersatzteile | K04 | `/autoschluessel/gehaeuse/teile` |
| Schlüssel nach Code | K01 | `/schluessel-nach-code` | Gehäuse-Reparatur | K05 | `/autoschluessel/gehaeuse` |
| Schlüssel nach Vorlage | K02 | `/schluessel-nach-vorlage` | Customizing | K06 | `/autoschluessel/customizing` |
| Gleichschließende Zylinder | K07 | `/gleichschliessende-zylinder` | Panikschlösser | K10 | `/artikel/kategorie/panikschloesser` |
| Schließanlagen | K08 | `/schliessanlagen` | Türgarnituren und Beschläge | K11 | `/artikel/kategorie/tuergarnituren` |
| Zutrittslösungen | K09 | `/elektronische-zutrittsloesungen` | Sicherheitstechnik | K14 | `/sicherheitstechnik` |

Titel aus Dokument 12, 3.2 (Entwurf). K11 statt K12, weil K12 das Bild der Kategorie Sicherheitsbeschläge ist. „Gehäuse-Reparatur“ meldet das Stilwerkzeug; Vorschlag „Reparatur von Gehäusen“ (F-08-3). Panikschlösser und Türgarnituren haben keine echten Artikel; ihre Seiten zeigen „Individuelle Anfrage“. Ohne Antwort auf D-KATEGORIEN bleibt Reihe 2 sichtbar.

---

## 7. Autoschlüssel und Fahrzeugklassen

Ersetzt den Autoschlüssel-Abschnitt (`page.tsx:177-260`) und den Ablauf (`page.tsx:263-329`) ohne Inhaltsverlust; Zeichnungen und Mono-Schriftfeld fallen weg.

| | Desktop | Mobil |
|---|---|---|
| Kopf | H2 und Unterzeile links, Sektionslink rechts | gestapelt, Link unten |
| Fahrzeugklassen | 6 × 181 px, Kachel `--surface-muted`, Bild 4:3 149 × 112, Titel 17 px 700, KI-Zeile | 2 Spalten, Bild 141 × 106 |
| Ablaufkasten | 32 px darunter, 1208 px, `--surface-muted`, `--radius-karte`, `padding: 44px 48px`; links (609 px) H3, Schritt-Pills, Hauptknopf; rechts (503 px) Eckdaten, Nachweis | gestapelt, `padding: 20px`, Knopf volle Breite |
| Schritt-Pills | Dokument 07, Abschnitt 10 (Pille 36 px, Zahlkreis 28 px `--primary`) | gleich, Umbruch |
| Eckdaten | `<dl>` dreispaltig: Begriff 14/20 px 600 `--foreground-muted`, Wert 20/26 px 700, Plex Sans, `tabular-nums` | zweispaltig |
| Nachweis (RL R13) | Hinweiskasten `nachweis` (Dokument 07, Abschnitt 21), hier auf `--surface` (#FFFFFF), weil der Ablaufkasten `--surface-muted` trägt | gleich |

**Bilder:** F01 bis F06, `src/bilder/fahrzeugklassen/`, `sizes="(min-width: 1024px) 149px, 141px"`.
**Daten und Text:**
- H2 (Bestand, `seo.json` `headline`): „Autoschlüssel nachmachen und programmieren“. Wird diese Zeile H1, lautet die H2, Entwurf: „Autoschlüssel für jedes Fahrzeug“.
- Unterzeile (Bestand, `page.tsx:185`): „Sie bekommen einen festen Termin in unserer Werkstatt in Wetzlar, auch wenn Sie von weiter her anreisen.“ Sektionslink (Bestand, `page.tsx:285`): „Alle Leistungen“ zu `/autoschluessel`.
- Fahrzeugkacheln (Bestand): Titel aus `content/rubriken.json`, Feld `laienname` (Auto, Motorrad, Roller, E-Scooter, Seniorenmobil, Fahrrad), Ziel aus `ziel`; `name` ist für 181 px zu lang. Bilder F01 bis F06 in dieser Reihenfolge (Dokument 12, 3.3).
- H3 (Bestand, `page.tsx:272`): „So läuft Ihr Autoschlüssel-Auftrag ab“. Pills (Bestand, `rubriken.json`, Rubrik `autoschluessel`, `ablauf`, Zeilen 11 bis 31): Fahrzeug wählen · Unterlagen hochladen · Kostenlos anfragen · Preis und Anzahlung · Termin buchen. Textlink, Entwurf: „Ablauf im Einzelnen“ zu `/autoschluessel#ablauf` (`autoschluessel/page.tsx:386`).
- Hauptknopf (Bestand, `page.tsx:279`): „Termin anfragen“ zu `/autoschluessel/anfrage`.
- Eckdaten (Bestand, `page.tsx:233-235`): `ANZAHLUNG_BEI_BUCHUNG` mit `formatCents(depositCents)`, „Vorlauf“ mit „ca. {leadTimeDays} Tage“, „Versand“ mit „bundesweit“; Werte aus `content/settings.json:103-104` (G9).
- Nachweis (Bestand, `page.tsx:150-151`; Art je Rubrik im Feld `nachweis` von `rubriken.json`): „Zum Termin zeigen Sie uns Ihren Ausweis und den Fahrzeugschein. Steht das Fahrzeug nicht auf Ihren Namen, brauchen wir zusätzlich eine Vollmacht des Halters.“
- `WerkstattZeile` (`page.tsx:257`) bleibt unter den Eckdaten, ohne veröffentlichbare Anschrift entfällt sie.

---

## 8. Konfiguratoren

Ersetzt „Direkt kaufen“ mit Zeichnungsblättern (`page.tsx:332-393`) und „Projekte“ mit Schließplan-Grafik (`page.tsx:399-447`).

| | Desktop | Mobil |
|---|---|---|
| Große Karte | Bildkarte groß (Dokument 07, Abschnitt 9): 1208 × 388, Bild links 503 px; Themenzeile, H3 32/38 px, Text, Pills, Hauptknopf | gestapelt: Bild 342 × 214, H3 22/28 |
| Kleine Karten | Bildkarte klein: 3 × 387 px (mit C05 4 × 284); Themenzeile, H3, Text, Aktionslink am Fuß | Wischleiste (Dokument 07, Abschnitt 18; Dokument 11) |
| KI-Hinweis | Etikett unten rechts im Bild (Dokument 05, 4.4) | gleich |

**Spaltenzahl** (dieses Dokument entscheidet, Klärung K-30, Dokument 20; Dokument 12 übernimmt sie): drei kleine Karten à 387 px, mit freigegebenem C05 vier à 284 px.
**Bilder:** C01 groß; C02, C03, C04 klein; C05 als vierte Karte erst mit freigegebenem Bild. `src/bilder/karten/`, 1600 × 1000. `sizes` groß `(min-width: 1024px) 503px, (min-width: 768px) calc(100vw - 72px), calc(100vw - 48px)` (Dokument 11, Abschnitt 13; Klärung K-36), klein `(min-width: 1024px) 387px, 293px` (bei vier Karten `284px`).
**Text:**
- H2, Entwurf: „Selbst zusammenstellen und anfragen“. Unterzeile, Entwurf: „Zylinder bestellen Sie direkt. Für Schließanlage und Zutritt erhalten Sie nach der Prüfung ein Angebot.“
- C01: Themenzeile „Schließanlagen“; H3, Entwurf: „Schließanlage planen“; Text (Bestand, `src/lib/navigation.ts:457`): „Sie erfassen Ihr Projekt, wir erstellen daraus ein Angebot.“; Pills (Bestand, `rubriken.json`, Rubrik `schliessanlage`, Zeilen 419 bis 434): Türen und Schlüssel planen · Schließplan prüfen · Bestellen oder Angebot · Fertigung; Knopf, Entwurf: „Schließanlage planen“ zu `/schliessanlagen/konfigurator`.
- C02: Themenzeile „Sperrschließung“, H3 „Gleichschließende Zylinder“, Text (Bestand, `page.tsx:365`): „Ein Schlüssel für mehrere Türen. Im Konfigurator wählen Sie Bauform, Maße und Zahl der Schlüssel und bestellen direkt.“; Link, Entwurf: „Zylinder zusammenstellen“ zu `/gleichschliessende-zylinder/konfigurator`.
- C03: Themenzeile „Zutritt“, H3 „Elektronische Zutrittslösungen“, Text aus `NAV_AREAS` (`summary`, Bestand); Link, Entwurf: „Bedarf erfassen“ zu `/elektronische-zutrittsloesungen/konfigurator`.
- C04: Themenzeile „Autoschlüssel“, H3, Entwurf: „Autoschlüssel anfragen“, Text (Bestand, `page.tsx:147`): „Kostenlos und unverbindlich, ohne Termin und ohne Zahlung. Für viele Fahrzeuge sehen Sie vorab einen Preis zur Orientierung.“; Link, Entwurf: „Fahrzeug wählen“ zu `/autoschluessel/anfrage`.
- C05 (optional): Themenzeile und Text (Bestand, `page.tsx:353-357`, je nach `codeProdukte`), Ziel `codeZiel`.

---

## 9. Messhilfe-Leiste

Hinweisleiste mit Knopf nach Dokument 07, Abschnitt 21: 1208 × 104 px, 24 px unter den Karten auf der grauen Fläche; mobil gestapelt, Knopf volle Breite.
**Text, Entwurf:** Titel „Zylinderlänge messen“ (Aussage statt der Frage aus Dokument 03, 4.9). Satz „Die Anleitung zeigt, wo Sie außen und innen messen.“ Knopf „Zur Messanleitung“ zu `/tutorials/profilzylinder-messen` (Tutorial „Wie messe ich einen Profilzylinder?“). Der Ratgeber `zylinder-richtig-ausmessen` steht in Abschnitt 14.

---

## 10. Direkt bestellen

Statt des Karussells „Beliebte Produkte“ steht **eine Zylinder-Karte zum Konfigurator**. **Begründung:** Alle acht Shop-Artikel sind Muster (`example: true`, Dokument 12, Nr. 26); ein Band „Beliebt“ ohne Verkaufsbeleg wäre erfunden (R4, R5, F-03-4). Direkt kaufbar mit fertigem Weg ist heute die gleichschließende Zusammenstellung (Kasse, Dokument 12, Nr. 15). BKS PZ 88 hat einen Kaufweg, aber kein Foto (E03 fehlt) und wird nie generiert. Die Karte hält den Platz, damit das Karussell später ohne Layoutsprung kommt.

| | Desktop | Mobil |
|---|---|---|
| Karte | 1208 × ≈ 300, Rand 1 px `--border`, Radius 16, `padding: 8px`; Bildfläche 284 × 284 weiß mit `--radius-bild`; Text `padding: 32px 40px`: Themenzeile, H3 24/30 px 700, Text 17/27, Hauptknopf | gestapelt: Bild 326 × 326, Text `padding: 20px`, Knopf volle Breite |
| KI-Hinweis | Etikett „KI-generiert“: ohne Preis, Auswahl oder Warenkorbknopf ist die Karte kein Kaufweg (Dokument 05, 4.5 c) | gleich |

**Bild:** K07, `sizes="(min-width: 1024px) 284px, 326px"`. **Text:** H2, Entwurf: „Direkt bestellen“. Unterzeile (Bestand, `page.tsx:338`, je nach `codeProdukte`): „Bestellen ohne Termin“ oder „Ohne Termin bestellen oder anfragen“. Themenzeile (Bestand, `page.tsx:364`): „Direkt kaufen“. H3 „Gleichschließende Zylinder“, Text wie C02. Knopf, Entwurf: „Zylinder zusammenstellen“. Sektionslink (Bestand): „Alle Kategorien im Shop“. Kein Preis (G9). Das gleiche Ziel wie C02 ist gewollt: kaufen hier, Werkzeug dort (F-08-2). Sobald echte Artikel mit Foto gepflegt sind, ersetzt das Produktkarussell nach Dokument 10 die Karte.

---

## 11. Hersteller

`HerstellerBereich` (`src/components/hersteller/hersteller-bereich.tsx`) bleibt mit Inhalt und Logik: Namen als Schriftzug, Logos nur mit Freigabe (E05, Rote Linie R12), keine Strukturdaten, keine angedeutete Partnerschaft. Neu nur das Aussehen: ohne Kicker (`:77`), Bereichstitel ohne Mono (`:92`) als 14 px 600 `--foreground-muted`, Karten `--surface-muted` Radius 16, drei Spalten à 387 px, mobil gestapelt. Titel (Bestand, `:30`) „Systeme, mit denen wir arbeiten“, Einleitung (Bestand, `:42`). Daten `getHersteller()` (BKS, ABUS, BURG-WÄCHTER).

---

## 12. Beratung und Kontakt

| | Desktop | Mobil |
|---|---|---|
| Fläche | `--surface-ink`, `padding: 88px 0 64px` | `48px 0 40px` |
| Aufteilung | Text links 465 px; Bild rechts 695 × 391 (16:9, `--radius-bild`); 48 px darunter vier Zusagen à 284 px | Text, Knöpfe, Erreichbarkeit, Bild 342 × 192, Zusagen gestapelt |
| Text, Aktionen | Dunkles Band nach Dokument 07, Abschnitt 13; darunter E-Mail-Link, unterstrichen | untereinander, volle Breite |
| Zusagen | `haken-kreis` in `--accent` der dunklen Fläche (#A8CFF7), Titel 17 px 700, Satz 15/22 `--foreground-muted` (#C5CFDB) | gleich |

**Bild:** zunächst keins. Das Band bleibt ohne Bild, bis E02 (echtes Foto, nur mit Einwilligung) vorliegt oder der Inhaber B02 (Beratungstisch, KI-generiert) freigibt (F-15-7, D-ECHTFOTOS). Mit B02: `src/bilder/baender/sm24-b02-band-beratung.webp`, `sizes` nach Dokument 11, Abschnitt 13 (Klärung K-36), Etikett nach Dokument 07, Abschnitt 19 (`--plakette`). Kein generiertes Teamfoto, keine Werkstattszene.
**Daten:** `kontakt(settings.company)`: ohne Nummer entfällt „Anrufen“ und der Sekundärknopf wird Primärknopf; ohne E-Mail entfällt der Link. Keine Nummer, keine Adresse fest im Code.
**Text:** H2, Entwurf: „Beratung und Kontakt“. Lead (Bestand, `VERTRAUENSBASIS`, `page.tsx:71-73`): „Hinter SCHLÜSSELMACHER24 steht die Schlüssel Schmiede in Wetzlar mit Werkstatt, fachlicher Beratung und eigener Fertigung.“ Primär (Bestand) „Anrufen“. Sekundär, Entwurf: „Anfrage stellen“ zu `/beratung`. E-Mail, Entwurf: „E-Mail schreiben“. Erreichbarkeit im Wortlaut wie Abschnitt 2. Zusagen (Bestand, `TRUST_POINTS`, `page.tsx:75-92`): „Fachbetrieb mit eigener Werkstatt“, „Erst prüfen, dann buchen“, „Stand selbst abrufen“, „Anzahlung zählt zum Preis“ mit ihren Sätzen (bisher unter „Warum bei uns“, `page.tsx:296`).

---

## 13. Hausverwaltung und Gewerbe, Partner

**Kasten:** Desktop 1208 × ≈ 473, `--surface-muted`, Radius 16, `overflow: hidden`; Text links 609 px mit `padding: 48px` (H2, Lead, Hakenliste, Primär- und Sekundärknopf nebeneinander); Bild rechts 503 px volle Höhe (`cover`, `min-height: 380px`). Hakenliste 17/26 px, `haken-kreis` 22 px `--accent`, `padding-left: 34px`, Abstand 12, jeder Punkt ein Link. Mobil: Text `padding: 20px`, Knöpfe untereinander, Bild 342 × 228 unten.
**Bild:** B01, 4:3, `sizes="(min-width: 1024px) 503px, (min-width: 768px) calc(100vw - 72px), calc(100vw - 48px)"` (Dokument 11, Abschnitt 13; Klärung K-36), Etikett unten rechts.
**Text:** H2, Entwurf: „Für Hausverwaltung und Gewerbe“. Lead (Bestand, `page.tsx:423`): „Für Schließanlagen, elektronische Zutrittslösungen und Sicherheitstechnik fragen wir Ihren Bedarf Schritt für Schritt ab. Am Ende steht eine Zusammenfassung. Daraus erstellen wir Ihr Angebot.“ Hakenliste: Bezeichnung und Ziel aus `NAV_AREAS` (Bestand) für `schliessanlagen`, `elektronische-zutrittsloesungen`, `sicherheitstechnik`, dazu, Entwurf: „Nachschlüssel mit Sicherungskarte“ zu `/schliessanlagen` und „Service vor Ort nach Termin“ zu `/service-und-termin/vor-ort`. Primär, Entwurf: „Projekt anfragen“ zu `/beratung`; Sekundär, Entwurf: „Schließanlagen ansehen“ zu `/schliessanlagen`.

**Partnerleiste (FA-08-02):** 48 px unter dem Kasten, gleiche Sektion: 1208 px, Rand 1 px `--border`, Radius 16, `padding: 32px 40px`; links H2 28/34 px und Sätze 17 px, rechts Hakenliste mit `haken-kreis`, darunter Sekundärknopf und Textlink (nur ein Hauptknopf je Bildschirmhöhe). Mobil gestapelt. Texte unverändert aus `PARTNER_SEKTION` (`src/lib/partner/gewinnung.ts:275`); H2 „Autoschlüssel-Profi? Partner werden“ bleibt (`partner.test.tsx:79`). Es entfallen Kicker und Fach-Icon (`src/components/partner/partner-sektion.tsx:47`).

---

## 14. Ratgeber

Fläche `--surface-muted`. Desktop 4 Ratgeber-Karten à 284 px nach Dokument 07, Abschnitt 15 (Bild 284 × 178). Die Spaltenzahl entscheidet dieses Dokument: vier Karten in vier Spalten, nicht drei wie bei sicher24; Dokument 12 übernimmt sie (Klärung K-30, Dokument 20). Mobil Wischleiste wie Abschnitt 8 (Bild 293 × 183), Sektionslink darunter.
**Bilder:** R01 bis R04 über das Feld `image` in `content/guides.json` (Dokument 12, 5.2), `sizes="(min-width: 1024px) 284px, 293px"`.
**Daten:** die ersten vier aus `getGuides()`: `autoschluessel-verloren-was-tun`, `unterschied-kopie-und-programmierung`, `zylinder-richtig-ausmessen`, `welche-schliessanlage-passt`. Themenzeile aus `NAV_AREAS` über `guide.topic` (wie `page.tsx:470-471`), ohne Nummer.
**Text:** H2, Entwurf: „Ratgeber“ (statt „Antworten auf häufige Fragen“, `page.tsx:455`, das mit Abschnitt 15 verwechselt würde). Unterzeile, Entwurf: „Kurze Anleitungen für die häufigsten Fälle.“ Sektionslink (Bestand): „Alle Ratgeber“. Titel und Auszüge Bestand.

---

## 15. Häufige Fragen

Desktop: links 457 px (H2, Unterzeile, Kontaktkasten `--surface-muted` Radius 16 `padding: 20px` mit `telefon`, Kernaussage, „Anrufen“), rechts 695 px Akkordeon. Frage 17/24 px 700, Zeile ≥ 48 px, `padding: 22px 56px 22px 0`, Glyphe `plus` 20 px `--accent` in Kreis 32 px auf Tönung; Antwort 17/27 px `--foreground`, höchstens 68 Zeichen je Zeile. Mobil: linker Block, dann Fragen mit `padding: 18px 52px 18px 0`.
**Komponente:** vorhandenes `Accordion` (`src/components/ui/accordion.tsx`): Frage in `<h3>` mit Knopf und `aria-expanded`, erste Frage offen.
**Daten:** `seo.json` hat für die Startseite `faq: []`. Die Seite zeigt vorhandene Fragen wörtlich mit Antwort; du exportierst die Konstanten aus den Quelldateien, statt Text zu kopieren:

| Nr | Frage | Quelle |
|---|---|---|
| 1 | Was kostet ein neuer Autoschlüssel? | Bestand, `autoschluessel/page.tsx:201` |
| 2 | Muss mein Fahrzeug für einen neuen Autoschlüssel vor Ort sein? | Bestand, `autoschluessel/page.tsx:195` |
| 3 | Was bedeutet „gleichschließend“ genau? | Bestand, `gleichschliessende-zylinder/page.tsx:61` |
| 4 | Was ist der Unterschied zwischen einer Gleichschließung und einer Schließanlage? | Bestand, `schliessanlagen/page.tsx:207` |
| 5 | Wer darf Nachschlüssel bestellen? | Bestand, `schliessanlagen/page.tsx:250` |
| 6 | Wann erreiche ich Sie? | Entwurf, Freigabe Inhaber; Antwort `erreichbarkeitSatz(erreichbarkeit(settings))` (`src/lib/erreichbarkeit.ts:27`), genau der Wortlaut der Einstellungen |

**Text:** H2, Entwurf: „Häufige Fragen“. Unterzeile, Entwurf: „Weitere Antworten finden Sie auf den Seiten der einzelnen Leistungen.“
**Strukturdaten:** keine `FAQPage` auf der Startseite. Die Leistungsseiten tragen die Fragen 1 bis 5 schon (`pageGraphSchema` mit `faq`, `autoschluessel/page.tsx:332`, `src/components/seo/json-ld.tsx:161`); doppelt bringt nichts (unsicher, ob es schadet).

---

## 16. Über SCHLÜSSELMACHER24

Fläche `--surface-muted`, `padding: 56px 0 40px` (mobil `40px 0 24px`), Titel 20/26 px 700, Text 17/27 px `--foreground-muted`, eine Spalte mit höchstens 75 Zeichen. Titel, Entwurf: „Über SCHLÜSSELMACHER24“. Text (Bestand, `seo.json` `intro`): „Wir sind ein Fachbetrieb für Schlüssel- und Schließtechnik. Der Schwerpunkt liegt auf Autoschlüsseln: nachmachen, programmieren, reparieren. Daneben bearbeiten wir Schlüssel nach Vorlage und nach Code, planen Schließanlagen, richten elektronische Zutrittslösungen ein und sichern Gebäude ab.“ Kein Fülltext (R3).

---

## 17. Zahlarten

Nur echte Zahlarten aus `onlineZahlarten()` (`src/lib/rechtliches/zahlarten.ts:43`), angezeigt mit `ZahlartenZeile` („Online bezahlen mit:“, Bestand), im Fuß über der Rechtszeile (F-03-7). Liefert die Funktion `null` (Schaufenster ohne Datenbank oder ohne Zahlungskonfiguration), entfällt die Zeile; kein Ersatztext, keine Logos aus Vermutung, keine Flächen in Handlungsfarbe.

---

## 18. Fuß

Inhalt und Funktion unverändert (G9): Firmenblock mit Platzhalterprüfung, Leistungen aus den Rubriken, Erreichbarkeit, Service, Partner, Rechtliches mit hervorgehobenem Widerrufsknopf, Bewegungsschalter, Mehrwertsteuer-Hinweis, `pb-safe-nav` (`src/components/layout/site-footer.tsx`). Neu nur das Aussehen nach Dokument 07, Abschnitt 24, mobil nach Dokument 11: Fläche bleibt `--surface-sunken` (#EBEDF0, `src/lib/visual/area-theme.test.ts:240`); Profillinie (`site-footer.tsx:69`) und Mono-Feldtitel (`:27-30`) entfallen; Widerrufsknopf mit Wortlaut und Ziel aus `WIDERRUF_BUTTON` (`src/lib/navigation.ts:416`).

---

## 19. Ausweichform, KI-Hinweis, Bewegung

**Ausweichform ohne Bild** (Z-18) nach Dokument 07, Abschnitt 20: Die Komponente zeigt ihre Fassung ohne Bild (Hero nur dunkle Fläche, Kachel ohne Bild), ohne Zeichnung, Generator oder Text. Der Zeichnungs-Rückfall (`mitFoto()` mit `visual.generator`, `page.tsx:120-129`; `src/components/ui/image-placeholder.tsx`) entfällt. Live geht die Seite nur mit freigegebenen Bildern (Festlegung 8, H-6).
**KI-Hinweis** nach Dokument 07, Abschnitt 19: Etikett bei C, R, B und Abschnitt 10; Zeilenform bei A, K, F; Hero angehoben. Schwelle nach Klärung K-09 (Dokument 20): Etikett im Bild nur, wenn das Bild mit mindestens 240 px Breite und mindestens 160 px Höhe dargestellt wird, sonst die Zeile „KI-generiert“ im Kachelfuß (14 px, echter Text). In Kaufwegen lautet der Hinweis „KI-generiert · Symbolbild“; die Startseite hat keinen Kaufweg (Abschnitt 10).
**Bewegung:** keine Einblendung beim Scrollen. Bewegung nur bei Bedienung (Hover und Fokus der Karten 120 bis 200 ms, Akkordeon, Menü), jede mit `data-motion` im Register (Z-11), abschaltbar über `prefers-reduced-motion` und den Bewegungsschalter (Z-12). Die Scroll-Fortschrittslinie (`page.tsx:313-317`) entfällt.

---

## 20. SEO und Leistung

- **Metadaten unverändert:** `generateMetadata` (`page.tsx:35-47`) liest `title` und `description` aus `seo.json`, `seoAdresse(..., { canonical: '/' })`.
- **H1 genau einmal**, H2 je Sektion, H3 auf Karten und im Akkordeon; keine Überschrift nur für Bots (R1).
- **Strukturdaten** nur für Sichtbares (R8): `pageGraphSchema` wie heute (`page.tsx:161`), keine `FAQPage`, keine generierten Bilder in `Product` oder `Offer`.
- **LCP:** nur das Hero-Bild mit `loading="eager"` und `fetchPriority="high"`, alle anderen `lazy` mit `sizes`. Das LCP-Element wechselt von der H1 auf ein Bild; das ist das Hauptrisiko für EK-05.
- **Bildkonfiguration** (heute fehlt `images` in `next.config.ts`): `formats: ['image/avif', 'image/webp']`, `qualities: [60, 75, 85]`; Vorschlag Hero 60, sonst 75; Hero mobil höchstens etwa 90 KB AVIF (unsicher, messen).
- **Ziele:** LCP unter 2,5 s, CLS unter 0,1 mobil, Median aus drei Läufen (EK-05). Feste Seitenverhältnisse, Kopf ohne Höhensprung (Dokument 11), Warenkorbzahl ohne Breitensprung, Schriften lokal.

---

## 21. Was wegfällt

| Element | Fundstelle | Ersatz |
|---|---|---|
| Hub mit Frage und 15 Kacheln | `page.tsx:164-170`; `intent-hub.tsx:12` (`HUB_FRAGE`), `:56-58` (H1) | Hero, sechs Kacheln |
| Code-Motiv aus Ziffern | `intent-hub.tsx:83` | entfällt |
| „Lieber anrufen“ im Hub | `intent-hub.tsx:84-100` | Topbar, Kopf, Beratungsband |
| Eingangsinszenierung | `page.tsx:13`, `:169`; `src/components/visual/inszenierung/` | entfällt |
| Fräsbahn und Zeichnung als Kopfbild | `page.tsx:31`, `:190-198`, `KOPF_AUSSCHNITT_MOBIL` `:62` | Hero-Foto |
| Mono-Legende | `page.tsx:200-211` | entfällt |
| Eckdaten als Mono-Schriftfeld | `page.tsx:230-255` | Eckdaten in Plex |
| Kicker | `page.tsx:180`, `:271`, `:337`, `:422`, `:455`; `globals.css:424-432`; `section.tsx:79,85` | keine |
| Profillinie | `page.tsx:274`; `site-footer.tsx:69` | entfällt |
| „Warum bei uns“ als Mono-Titel | `page.tsx:296` | Zusagen im Beratungsband |
| Scroll-Fortschrittslinie | `page.tsx:313-317` | Pills ohne Linie |
| Generator-Grafiken | `page.tsx:358`, `:369-370`, `:404-415` | Bildkarten C01, C02, C05, B01 |
| Bereichs-Icons | `page.tsx:431`; `site-header.tsx:277, 291, 313, 332, 359` | Text |
| Mono-Nummern im Ratgeber | `page.tsx:469-470`; `.sm24-zaehlung` `globals.css:436` | Themenzeile |
| Bereichsfarben je Rubrik | `AreaScope`, `page.tsx:264`, `:378` | eine Markenfarbe |
| Zeichnungs-Rückfall | `page.tsx:120-129` | Ausweichform |
| Fach-Icon Partner | `partner-sektion.tsx:47` | entfällt |

Bausteine löschst du erst, wenn keine andere Seite sie nutzt. Funktionszeichnungen (Maß A/B, Schließplan-Planer, Messanleitung) bleiben (Dokument 01, 2.2).

---

## 22. Entscheidungsnotiz für ENTSCHEIDUNGEN.md

Eintragen erst nach Bestätigung von D-HUB durch den Nutzer in deinem Chat (Dokument 02); Nummer fortlaufend, Form wie die übrigen Einträge.

```text
## A-0NN · Hub weicht für Hero, sechs Aufgaben-Kacheln und Kategorieraster (2026-12-05, Inhaber über Nutzer)
- Ziel: Startseite aufgeräumt wie sicher24, Identität nach Pfeiffer & May; Inhaber über Nutzer, 05.12.2026: „kein Überblick, keine Designelemente; Leitbild sicher24/P&M“.
- Wege: (1) Hub bleibt (G-01 bis G-05) · (2) nur Hero, danach Kategorieraster · (3) Hero mit einem Hauptknopf und Textlink, sechs Bildkacheln, Kategorieraster, Suche und Menü.
- Bewertung: (1) widerspricht dem Inhaberwunsch. (2) verliert Wege im ersten Bildschirm. (3) erhält alle 15 Hub-Wege über Kachel, Kategorie, Band, Menü, Suche und Fuß (Paket Dokument 08, Abschnitt 24); Risiko LCP durch das Hero-Bild, Gegenmaßnahmen in Abschnitt 20.
- Gewählt: (3). Umkehrprobe: IntentHub und Daten bleiben bis zum Abschluss im Repository; Rückbau durch Wiedereinbinden in page.tsx.
- Folgen: G-01, G-02, G-03, G-04, G-07, G-13 abgelöst; G-06 auf Bewegung bei Bedienung begrenzt; Z-04, Z-05, Z-18 und AUFTRAG §12 „Intent-Hub und Eingang“ fachlich neu gefasst; Tests fachlich geändert, keine Prüfung gelockert (G8).
```

---

## 23. Abnahme, Anforderungen und Tests fachlich anpassen

Jede Änderung ersetzt eine Prüfung durch eine gleich strenge für das neue Ziel (G8).

| Stelle | heute | neu |
|---|---|---|
| Z-04 (`ABNAHME.md:10`) | alle Kacheln ohne Scrollen, Reihenfolge G-03, G-07 | bei 390 × 844, 360 × 780 und 1440 × 900: H1, Hauptknopf, Suchfeld (oder Ersatz nach F-07-3) und Menüknopf ohne Scrollen bedienbar; Oberkante der Kacheln im ersten Bildschirm; kein seitliches Wischen außer in Wischleisten; Navigation nach G-08 im Menü; größtes Element nicht später als E0 |
| Z-05 (`:11`) | Hub bis erste Eingabe ≤ 3 Tipps | Startseite bis erste Eingabe ≤ 3 Tipps für jeden Weg aus Auftrag §11, über Kachel, Kategorie, Band, Menü oder Suche; Nachweis in jedem Schlüsselweg bleibt |
| Z-18 (`:24`) | Code-Motiv nach G-13 | entfällt; Ausweichform je Bildfläche bleibt |
| Z-16 | H1 eindeutig | unverändert; Test prüft genau eine H1 im Hero |
| G-01 bis G-04, G-07, G-13 | offen | „abgelöst durch A-0NN“ |
| G-06 | Dauerbewegung | Bewegung bei Bedienung, registriert, abschaltbar |
| G-08, G-09, G-11 | offen | im Menü erfüllt; A03-Untertitel; Kacheln aus `content/startseite.json` |
| AUFTRAG §12 „Intent-Hub und Eingang“, S6-Ausnahme | Hub vorgeschrieben | Verweis auf A-0NN; S6 nimmt Bildkacheln aus |
| `src/components/hub/hub.test.tsx:110-115`, `:135-152` | einzige H1, 15 IDs | Startseitentest: genau eine H1; sechs Kacheln in Datenreihenfolge, ganz klickbar, gültiges Ziel, ≥ 48 px, keine Schrift unter 14 px, KI-Zeile bei generiertem Bild |
| `src/lib/visual/area-theme.test.ts:239` | Hub hell | Kopf hell; Hero-Text auf Foto ohne Überlagerung |
| `src/app/(site)/layout.test.ts:50` | Kopf `fixed` | Desktop statisch, mobil nach Dokument 11; helle Fläche weiter geprüft |
| `profilschnitt.test.tsx:160` | `KOPF_AUSSCHNITT_MOBIL` | Startseiten-Fall entfällt, Codelinie (`:161`) bleibt |
| `eingang.test.tsx`, `fraesbahn-bewegung.test.tsx` | Inszenierung | entfallen mit den Bausteinen, wenn ungenutzt |
| `image-placeholder.test.tsx:109` | Zeichnungs-Rückfall | Ausweichform ohne Zeichnung, gleiches Seitenverhältnis |
| `partner.test.tsx:79` | H2 Partner | bleibt grün |
| `_werkstatt/ausbau/werkzeuge/stil.mjs:21`, `:109` | Ausnahme Hub-Frage | Ausnahme entfällt (strenger) |
| `_werkstatt/ausbau/werkzeuge/leistung.test.mjs:122` | Beispiel `h1#hub-frage` | Werkzeugtest mit Beispieldaten; nur ändern, wenn er die echte Seite liest (unsicher) |
| KERN K-008, K-009 | Eingang | Wortlaut prüfen, auf A-0NN verweisen (nicht gelesen, unsicher) |

---

## 24. Die 15 Hub-Ziele ohne Hub

Jedes der 15 Hub-Ziele aus `content/rubriken.json` steht zusätzlich in der Suche und im Fuß (Spalte Leistungen: alle Rubriken „live“, `site-footer.tsx:50-53`).

| Hub-Ziel (id) | Route | Startseite | Menügruppe |
|---|---|---|---|
| autoschluessel | `/autoschluessel` | A01, K03, F01, Link Abschnitt 7; Anfrage über Hero, C04, Kopf „Termin“ | Autoschlüssel |
| motorradschluessel | `/motorradschluessel` | F02 | Autoschlüssel |
| roller-und-kleinstfahrzeuge | `/roller-und-kleinstfahrzeuge` | F03 | Autoschlüssel |
| e-scooter | `/e-scooter` | F04 | Autoschlüssel |
| seniorenmobile | `/seniorenmobile` | F05 | Autoschlüssel |
| fahrradschluessel | `/fahrradschluessel` | F06 | Autoschlüssel |
| onlineshop | `/shop` | „Alle Kategorien im Shop“ (Abschnitte 6, 10) | Mehr |
| schluessel-nach-vorlage | `/schluessel-nach-vorlage` | K02 | Schlüssel nach Code |
| schluessel-nach-code | `/schluessel-nach-code` | A02, K01, Hero-Textlink (mit Codeprodukten), C05 | Schlüssel nach Code |
| sperrschliessung | `/gleichschliessende-zylinder` | A03, K07; Konfigurator über C02 und Abschnitt 10 | Sperrschließungen |
| schliessanlage | `/schliessanlagen` | A04, K08, B01-Kasten; Konfigurator über C01 | Schließanlagen |
| elektronische-schliesssysteme | `/elektronische-zutrittsloesungen` | A05, K09, B01-Kasten; Konfigurator über C03 | Mehr |
| sicherheitstechnik | `/sicherheitstechnik` | K14, B01-Kasten | Mehr |
| schluesseldienst-vor-ort | `/service-und-termin/vor-ort` | B01-Kasten | Mehr |
| beratung | `/beratung` | Beratungsband, B01-Kasten | Mehr |

Ohne Codeprodukte führt der Hero-Textlink auf `CODE_ANFRAGE_PFAD` (`src/lib/wege/code-anfrage.ts:20`); A02 und K01 führen immer auf `/schluessel-nach-code`. Die mobile Aktionsleiste (Dokument 11) ist ein weiterer Weg.

---

## 25. Offene Fragen an den Inhaber

- **F-08-1 (D-TEXTE, H1):** Welche H1? **Empfehlung:** „Schlüssel und Autoschlüssel aus Wetzlar“. **Folge ohne Antwort:** Vorschau mit der Empfehlung; live nichts ohne Freigabe; Alternative ist die vorhandene Zeile „Autoschlüssel nachmachen und programmieren“.
- **F-08-2:** Bis zu echten Produktfotos eine Zylinder-Karte „Direkt bestellen“, obwohl C02 dasselbe Ziel hat? **Empfehlung:** ja, sie hält den Platz für das Karussell und zeigt das direkt kaufbare Angebot. **Folge ohne Antwort:** Karte bleibt in der Vorschau.
- **F-08-3 (D-TEXTE):** „Gehäuse-Reparatur“ und „Autoschlüssel-Termin anfragen“ meldet das Stilwerkzeug wegen des Bindestrichs. **Empfehlung:** Kachel „Reparatur von Gehäusen“; Knopftext als eingeführten Bestand lassen. **Folge ohne Antwort:** Texte wie Dokument 12 und Bestand, Befund im Slop-Audit vermerkt.
- **F-08-4:** A03 mit Untertitel „Ein Schlüssel für alle Türen“ (G-09) statt „Gleichschließend bestellen“? **Empfehlung:** ja. **Folge ohne Antwort:** wie empfohlen, weil G-09 gilt.
- **F-08-5:** Mobil reicht der Hero-Text bis etwa 430 px, STIL-H lässt nur die oberen 40 % frei. Darf das Mobilbild mit mehr Freiraum neu erzeugt werden, wenn der Kontrast dort nicht reicht? **Empfehlung:** ja, als Variante nach Dokument 14. **Folge ohne Antwort:** Lead mobil höchstens drei Zeilen, Bild gilt als nicht bestanden. **Entscheidung:** erledigt durch Klärung K-04 (Dokument 20): STIL-H und alle Mobil-Prompts lassen die oberen 65 % frei, MS-1 misst mobil die oberen 65 %; Lead mobil bleibt höchstens drei Zeilen.
- **F-08-6:** „Wann erreiche ich Sie?“ mit der Erreichbarkeit im Wortlaut als sechste FAQ? **Empfehlung:** ja. **Folge ohne Antwort:** fünf Bestandsfragen.
- **F-08-7:** Eigene FAQ-Strukturdaten für die Startseite? **Empfehlung:** nein, die Leistungsseiten tragen sie. **Folge ohne Antwort:** keine.
- **F-08-8 (Bildbedarf, Vorschlag):** Bild für die Partnerleiste? **Empfehlung:** keines; B03 bleibt Kopfbild von `/partner-werden`. **Folge ohne Antwort:** Leiste ohne Bild.

D-HUB, D-HERO, D-KACHELSTIL, D-FARBE, D-NAV und D-KATEGORIEN führt Dokument 02; dieses Dokument nimmt die dortigen Empfehlungen an.

---

## 26. Prüfliste

- [ ] D-HUB bestätigt, Eintrag A-0NN steht vor Baubeginn
- [ ] Topbar mit drei Feldern im Wortlaut aus `erreichbarkeit(settings)`; mobil eine Zeile mit Telefonlink
- [ ] Kopf Desktop statisch; Suchfeld oder Ersatz nach F-07-3; drei beschriftete Symbole 14 px, kein Konto
- [ ] Genau eine H1; ein Hauptknopf, ein Textlink; keine Bewertungsbox, keine Überlagerung
- [ ] Hero-Bild per `<picture>`, `sizes="100vw"`, als einziges `eager` und `fetchPriority="high"`; KI-Hinweis über der Überlappung
- [ ] A01 bis A06 aus `content/startseite.json`, ganz klickbar, ≥ 48 px, KI-Zeile
- [ ] Zwölf Kategorien nach Dokument 12 mit Alpha-Bildern, Link zum Shop
- [ ] F01 bis F06, Pills, Eckdaten aus den Einstellungen, Nachweis sichtbar (Rote Linie R13)
- [ ] C01 groß, C02 bis C04 klein, mobil Wischleiste mit Anschnitt und Namen; Messhilfe als Aussage
- [ ] Direkt bestellen: eine Karte mit K07, ohne Preis
- [ ] Hersteller als Schriftzug; Beratungsband ohne Bild bis E02 oder Freigabe von B02, Kontakt nur aus den Einstellungen, Erreichbarkeit im Wortlaut; B01-Kasten und Partnerleiste mit Bestandstexten
- [ ] Ratgeber R01 bis R04 ohne Nummern; FAQ wörtlich aus dem Bestand, keine `FAQPage`
- [ ] Abschlusstext aus `intro`; Zahlarten nur aus `onlineZahlarten()`
- [ ] Fuß ohne Profillinie und Mono, Inhalt und Widerrufsknopf unverändert
- [ ] Nichts aus Abschnitt 21 sichtbar (EK-03); jede Bildfläche mit Ausweichform
- [ ] Keine Einblendung beim Scrollen; Bewegung registriert und abschaltbar
- [ ] Metadaten unverändert; Tests nach Abschnitt 23, keine Prüfung gelockert, Prüfkette grün
- [ ] Alle 15 Hub-Ziele nach Abschnitt 24 erreichbar
