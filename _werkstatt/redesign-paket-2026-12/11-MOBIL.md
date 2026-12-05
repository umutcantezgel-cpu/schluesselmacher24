# 11 · Mobil

| Feld | Inhalt |
|---|---|
| Zweck | Verbindliche Spezifikation des mobilen Auftritts bei 390 px: Kopf, Suche, Menü, Aktionsleiste, Hero, Raster, Wischleisten, Stapeln, Trefferflächen, Schrift, Sicherheitsabstände, Überlauf, `sizes`, Leistung, Bewegung, Formulare und Konfiguratoren; dazu das Prüfverfahren für CHROME |
| Leser | CODE (baut und misst), CHROME (prüft in P7 nach Abschnitt 17) |
| Abhängigkeiten | 02 (Regeln, Meldeformat), 03 (mobile Muster), 05, 06 (Tokens, Umbruchpunkte), 07 (Komponenten), 08 (Startseite), 09, 10, 12, 17 (Bildauslieferung), 18 (Fahrzeugauswahl), 20 (Prüfschritte P7) |
| Stand | 05.12.2026 |

---

## 0. Spielregeln

1. **Geltung.** Unter 768 px gilt dieses Dokument. Tokens und Bauteile kommen aus Dokument 06 und 07; wo Dokument 07 auf Dokument 11 verweist (Menüstruktur, Fuß mobil, Aktionsleiste), entscheidet dieses Dokument. Jede Abweichung von Dokument 07 steht als „Abweichung zu 07“ mit Grund da. Topbar, Kopf, Suchzeile und Menü hat Dokument 07 nach den Klärungen K-13 bis K-16 (Dokument 20) an dieses Dokument angeglichen; diese Stellen stehen hier als „bestätigt durch Klärung K-nn“.
2. **Breiten.** Gebaut wird für 390 × 844, geprüft bei 320 (Reflow nach Z-14, `_werkstatt/ausbau/ABNAHME.md:20`), 360, 375, 390, 414 und 768 px.
3. **Drei Muster.** Nur 2er-Raster, Wischleiste mit Anschnitt und Stapeln (Dokument 03, Abschnitt 3). Kein Karussell mit Punkten, keine schwebenden Knöpfe.
4. **Rechenproben.** Textbreiten hier sind mit der Schrift des Repositorys (`src/fonts/ibm-plex-sans-latin-wght.woff2`) in Chromium 1243 der Werkzeugumgebung gerechnet, nicht in der Seite gemessen. Sie gelten als unsicher, bis CHROME sie bestätigt.
5. **Gesperrt (G9):** Wortmarke in Form und Größe, Preise, Rechtstexte, Firmen- und Kontaktdaten, Widerrufsknopf, Zahl- und Einwilligungsverhalten. Erreichbarkeit nur im Wortlaut aus `content/settings.json:95-99`: „24 Stunden erreichbar“, „Notdienst rund um die Uhr“, „Werkstatt und persönliche Beratung nach Terminvereinbarung“.
6. **Texte.** Neue Beschriftungen sind Entwurf, Freigabe Inhaber (D-TEXTE).

---

## 1. Breiten, Rand und Raster

| Fenster | Rand | Inhalt | Kachel im 2er-Raster | Karte der Wischleiste | Anschnitt |
|---|---|---|---|---|---|
| 320 | 16 px | 288 px | 138 px | 248 px | 32 px |
| 360 | 24 px | 312 px | 150 px | 288 px | 24 px |
| 375 | 24 px | 327 px | 157,5 px | 293 px | 34 px |
| 390 | 24 px | 342 px | 165 px | 293 px | 49 px |
| 414 | 24 px | 366 px | 177 px | 293 px | 73 px |
| 768 | 36 px (unsicher) | 696 px | 3 Spalten (Dokument 06, Abschnitt 7) | Raster statt Wischleiste | entfällt |

- **Rand unter 360 px 16 px**, sonst passen Wortmarke und zwei Symbole bei 320 px nicht (Abschnitt 3.1). `.shell`: `padding-inline: max(var(--rand), env(safe-area-inset-left))` bzw. `right`; `--rand` 16 px unter 360, 24 px bis 767, 36 px ab 768. Deckt Dokument 06 das nicht, meldest du `[CODE] 06-4 · Wert fehlt`.
- **2er-Raster:** `grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px`. Ohne `minmax(0, 1fr)` drückt ein langes Wort die Spalte breiter.
- **Sektionen** 48 px oben, 24 px unten.

---

## 2. Topbar mobil

- **Aufbau:** `.flaeche-dunkel` (#1A2338), eine Zeile. Links „24 Stunden erreichbar“ (14 / 20 px, 600, `--foreground` #F8FAFD), rechts die Telefonnummer als `tel:`-Link (14 / 20 px, 600, `--accent` der dunklen Fläche #A8CFF7, `tabular-nums`, Name „Anrufen: <Nummer>“). Ohne veröffentlichte Nummer entfällt der Link.
- **Höhe 44 px, bestätigt durch Klärung K-13** (Dokument 20: Desktop 36 px, mobil 44 px; Dokument 07, Abschnitt 1 ist angeglichen): Der Telefonlink braucht 44 px Trefferhöhe; der Ausgangsbefund von Z-14 nennt genau ihn („target-size Telefon-Link“, `ABNAHME.md:20`). Eine Fläche, die über eine 36-px-Leiste hinausragt, endet oben am Bildschirmrand.
- **Ohne Glyphen.** Rechenprobe: 146 px Kernaussage, 104 px Nummer (13 Zeichen), 16 px Abstand, zusammen 266 px. Mit zwei Glyphen 314 px, das läuft bei 360 px über.
- **Lage:** im Fluss, scrollt weg. Die zwei weiteren Zeilen stehen im Menü, im Beratungsband und im Fuß.

---

## 3. Kopf mobil

### 3.1 Aufbau

| Teil | Maße | Inhalt |
|---|---|---|
| Zeile 1 (`<header>`) | 64 px | links Wortmarke (unverändert, mobil 17 px); rechts „Warenkorb“ (Glyphe 24 px, Zähler nach Dokument 07, Abschnitt 2) und „Menü“ (Glyphe `menue` 24 px), je 44 × 44 px, 4 px Abstand |
| Suche | Feld 48 px, 12 px Abstand unten | eigenes `<form role="search">` direkt nach dem `<header>`, volle Inhaltsbreite |
| zusammen | 124 px, mit Topbar 168 px | |

- **Tokens:** Grund `--surface` (#FFFFFF), Linie unten `--border` (#E3E5E9), Glyphen `--foreground` (#192133), Hover nur bei feinem Zeiger `--surface-muted` (#F4F6F8), Fokus Ring 2 px `--ring` (#3672E9).
- **Zwei statt drei Symbole, bestätigt durch Klärung K-14** (Dokument 20; Dokument 07 ist angeglichen, dort standen vorher „Anrufen“, „Warenkorb“, „Menü“). Rechenprobe: Wortmarke bei 17 px 184 px. Drei Knöpfe: 184 + 16 + 132 + 8 = 340 px, passt erst ab 390 px und läuft bei 375 (327) und 360 px (312) über. Zwei Knöpfe: 292 px; bei 320 px mit 8 px Abstand zur Wortmarke 284 px. Die Wortmarke darf nicht kleiner werden (G9). „Anrufen“ steht in Topbar, Aktionsleiste und Menü (F-11-2).
- **Namen** bleiben: „Menü öffnen“, „Menü schließen“ (`_werkstatt/ausbau/werkzeuge/funktionsliste.mjs:796-798` sucht sie), „Warenkorb, leer“ bzw. „Warenkorb, 2 Artikel“ (`src/components/layout/site-header.tsx:185`).

### 3.2 Verhalten: wegscrollen, kompakt zurückkommen

Nur Zeile 1 klebt; die Suche liegt außerhalb des `<header>` im Fluss. So entsteht der kompakte Kopf ohne Höhenwechsel und ohne Layoutsprung (Suchzeile nach dem Kopf, bestätigt durch Klärung K-15, Dokument 20).

| Zustand | Bedingung | Darstellung |
|---|---|---|
| `voll` | `scrollY` bis 108 px (Topbar 44 plus Zeile 1) | an seiner Stelle, `transform: none` |
| `weg` | über 108 px, letzte Bewegung mindestens 8 px nach unten | `transform: translateY(-100%)` |
| `kompakt` | über 108 px, letzte Bewegung mindestens 8 px nach oben | klebt oben, 64 px, `transform: none`; die Suche ist weggescrollt |

- **Klassen:** `<header className="relative max-md:sticky max-md:top-0 z-header border-b border-border bg-surface">`. Die Folge endet weiter auf `z-header border-b border-border bg-surface"` (`src/lib/visual/area-theme.test.ts:237`). `max-md:` gibt es nur mit Standard-Umbruchpunkten in `tailwind.config.ts` (unsicher, prüfen).
- **Übergang:** nur `transform`, 200 ms (`--dauer-quick`, `--kurve-standard`); nie `top`, `height` oder `position` wechseln, damit kein Wechsel als Layoutverschiebung zählt. Ruhiger Modus: sofort.
- **Steuerung:** `src/components/layout/kopf-verhalten.ts` (Dokument 07, Abschnitt 2), passiver Listener mit `requestAnimationFrame`; liest nur `scrollY` (negativ zählt als 0) und schreibt `data-kopf="voll|weg|kompakt"` nur bei Änderung.
- **Festhalten:** bei Fokus im Kopf (`:focus-within`), offenem Menü oder offenen Suchvorschlägen kein Wechsel.
- **In Abläufen** (`html:has(.sm24-ablauf:not([data-eingebettet]))`) klebt der Kopf nicht; dort klebt das Fortschrittsband (Abschnitt 15). Zwei Leisten oben und die Ablaufleiste unten ließen zu wenig Inhalt.
- **Ohne JavaScript** bleibt Zeile 1 klebend sichtbar; das ist eine brauchbare Rückfallform.
- **Fokus:** `scroll-padding-top: calc(var(--kopf-kompakt) + 1rem)` mobil (Dokument 06, Abschnitt 12.1), damit nichts Fokussiertes unter dem Kopf liegt (WCAG 2.4.11).
- Schwelle 8 px und Grenze 108 px sind Vorschläge; bei sicher24 ist nur das Ergebnis gemessen (161 px voll, 114 px kompakt, Dokument 03, Abschnitt 4.2).

### 3.3 Suchfeld

- 342 × 48 px, Schrift 17 px (nie unter 16 px, sonst zoomt iOS), Rand 1 px `--input` (#7F8792, 3,64:1), `--radius-feld` 8 px, Lupe links innen 20 px, Platzhalter `--foreground-subtle` (#5E6879); bei Eingabe Löschknopf 44 × 44 px „Eingabe löschen“ (wie Dokument 18, Abschnitt 7.8).
- `type="search"`, `name="q"`, `enterkeyhint="search"`, `autocomplete="off"`, `spellcheck="false"`; Formular `GET /suche`, ohne JavaScript nutzbar.
- **Höchstens 6 Vorschläge mobil. Abweichung zu 07** (8): Mit offener Tastatur bleiben auf 844 px etwa 450 px; 6 Zeilen à 48 px passen unter das Feld.
- **Kompakter Kopf ohne Lupe, bestätigt durch Klärung K-14 und K-15** (Dokument 20; Dokument 07 ist angeglichen, dort stand vorher ein vierter Knopf „Suchen“): drei Knöpfe neben der Wortmarke laufen bei 375 und 360 px über. Im kompakten Zustand führt der Weg zur Suche über das Menü, dort steht sie oben.
- Ohne Freigabe der Suche gilt F-07-3; die Suchzeile trägt dann den Ersatzknopf in voller Breite, 48 px.

---

## 4. Menü mobil (Vollbild)

**Bestätigt durch Klärung K-16** (Dokument 20; Dokument 07, Abschnitt 3 ist angeglichen, dort stand vorher „unter Zeile 1 des Kopfs“): eigener Dialog über den ganzen Bildschirm (`position: fixed; inset: 0`) mit eigener Kopfzeile, weil Zeile 1 je nach Zustand an anderer Stelle steht.

| Reihenfolge | Inhalt | Maße, Tokens |
|---|---|---|
| 1 Kopfzeile | „Menü“ als Dialogtitel, rechts „Menü schließen“ (Glyphe `kreuz` 24 px) | 64 px, Titel 20 / 28 px, 600; Knopf 44 × 44 px; oben `env(safe-area-inset-top)` |
| 2 Suche | dasselbe Suchfeld (eigene `id`) | 342 × 48 px, 16 px Abstand |
| 3 Gruppen | fünf Gruppen aus `navigationsGruppen()` (`src/lib/navigation.ts:386-411`): Autoschlüssel, Schlüssel nach Code, Sperrschließungen, Schließanlagen, Mehr | Zeile mindestens 56 px, Linie `--border`; Titel 20 / 28 px, 600, `--foreground` (#192133); `zusatz` 15 / 22 px `--foreground-muted` (#4F5A6D) |
| 4 Abschluss | Hauptknopf „Autoschlüssel-Termin anfragen“ (Bestand, `site-header.tsx:556`); Kontur-Knopf „Anrufen: <Nummer>“ (Bestand, Nummer in Plex Sans statt Mono); die drei Erreichbarkeitszeilen im Wortlaut mit Glyphe `uhr` 16 px | Knöpfe volle Breite, 48 px; Zeilen 15 / 22 px; unten 24 px plus `env(safe-area-inset-bottom)` |

**Gruppenzeile:** Bei Gruppen mit Bereichsseite ist der Titel ein Link, rechts sitzt ein Aufklappknopf 44 × 44 px (`winkel-unten` 20 px, `aria-expanded`, `aria-controls`, Name „Unterpunkte von <Gruppe> anzeigen“, Bestand). Bei „Mehr“ ist die ganze Zeile der Aufklappknopf. Höchstens eine Gruppe ist offen (Bestand); Vorschlag: die Gruppe der aktuellen Seite ist beim Öffnen aufgeklappt.

**Aufgeklappt** (16 px eingerückt, 17 / 26 px, Zeilen mindestens 48 px): (1) `hinweis` als Textlink 600 in `--accent` (#123780) mit Pfeil statt heute gefülltem Knopf, damit unten der einzige Hauptknopf steht; (2) Rubriken, Zwischenzeile „Weitere Fahrzeuge“ (`navigation.ts:337`) 15 / 22 px, 600, `--foreground-muted`, ohne Mono und Versalien; (3) `spalten` mit Titel im selben Stil; (4) unter „Mehr“ die `MEHR_LINKS` (`navigation.ts:321-326`). `MENUE_GRENZE` (`:334`) bleibt. Es entfallen `BereichIcon`, `AreaScope` und Mono-Titel (`site-header.tsx:640-655`).

**Zugänglichkeit:** `role="dialog"`, `aria-modal="true"`, `aria-labelledby` auf den Titel; Fokusfalle (Bestand, `site-header.tsx:126-130`); Fokus beim Öffnen auf „Menü schließen“; Escape schließt und gibt den Fokus an „Menü öffnen“ zurück; Seitenwechsel schließt; die Seite dahinter scrollt nicht; die Tafel scrollt selbst mit `overscroll-behavior: contain`. Innen `<nav aria-label="Hauptnavigation">` (Bestand). Einblenden 200 ms, ruhig sofort; Ebene `drawer` (60) über Kopf und Aktionsleiste.

---

## 5. Aktionsleiste (D-LEISTE)

**Heute** (`src/components/layout/mobile-action-bar.tsx`): „Autoschlüssel“, „Nach Code“, „Termin anfragen“ (`:14-17`) und „Anrufen“ (`:88-92`), ohne Nummer „Service“ (`:21`); Glyphe 20 px über Beschriftung 14 px; ausgeblendet in Anfrage, Konfigurator, Sicherheitscheck, Kasse, Admin (`:36-41`) und neben eigenen Leisten (`src/app/(site)/globals.css:341`).

**Empfehlung: verschlanken auf zwei Knöpfe** (wie Dokument 07, Abschnitt 25):
1. „Autoschlüssel“ und „Nach Code“ stehen künftig als Kacheln A01 und A02 im ersten Bildschirm, im Menü und in der Suche; ein fünfter Weg macht die Seite unruhig.
2. Vier Zellen teilen sich 342 px, je etwa 85 px; „Termin anfragen“ bricht schon heute zweizeilig um (`mobile-action-bar.tsx:48-49`). Zwei Knöpfe tragen 17 statt 14 px.
3. Anrufen und Termin braucht man auf jeder Seite, auch wenn Kopf und Topbar weggescrollt sind.
4. Zwei große Flächen trifft der Daumen sicherer als vier schmale.
5. Risiko: „Nach Code“ kostet einen Schritt mehr; Nutzungszahlen liegen nicht vor (unsicher).

**Form bei Ja:** `grid-template-columns: auto 1fr; gap: 12px`, Innenabstand 8 × 24 px (unter 360 px 8 × 16), 64 px plus `pb-safe-area` (`globals.css:554`). Links Kontur-Knopf „Anrufen“ (Glyphe `telefon` 20 px, Rand 2 px `--accent` #123780, Text `--foreground`), ohne Nummer „Service“ zu `/service-und-termin`. Rechts Hauptknopf „Termin anfragen“ zu `/autoschluessel/anfrage` (Bestand), `--primary` (B #123780), 17 / 24 px, 600, weiß. Beide 48 px, `--radius-knopf`, `white-space: nowrap`. Rechenprobe: 124 px plus 161 px plus 12 px = 297 px; passt ab 360 px; bei 320 px entfällt die Glyphe (269 px). Kein Schatten, kein Ein- und Ausblenden beim Scrollen.

**Bleibt in beiden Fällen:** `<nav aria-label="Schnellzugriff" data-aktionsleiste>` (`funktionsliste.mjs:806`), die Klassen `fixed inset-x-0 bottom-0 z-sticky border-t border-border bg-surface md:hidden` (`area-theme.test.ts:241`), `useSpaetVorladen` (D-044), die Ausblendregeln und `pb-safe-nav` am Seitenende (`globals.css:539`). Nie zwei Leisten übereinander: Die Kaufleiste der Artikelseiten (Dokument 10) trägt `sm24-eigene-leiste`, dann greift `globals.css:341`. Das offene Menü liegt über der Leiste.

**Ohne Antwort** bleiben die vier Einträge mit neuem Aussehen (Plex Sans, Tokens aus Dokument 06), F-11-1.

---

## 6. Hero mobil

- **Fläche** 390 × 676 px (`aspect-ratio: 15/26`, das ganze Mobilbild ist sichtbar), `padding: 56px 0 104px`; sicher24 nutzt 390 × 614 (Dokument 03, Abschnitt 4.4), SM24 weicht nach Klärung K-31 ab, damit die Motivgruppe nicht angeschnitten wird. Die Kacheln überlappen höchstens die unteren 56 px. Brauchen H1 oder Lead bei 320 px mehr Zeilen, wächst die Fläche (`object-position: center bottom`); Text wird nie abgeschnitten. Erster Bildschirm bei 390 × 844: Oberkante der Kacheln bei etwa 776 px (Z-04 erfüllt).
- **Eigenes Hochformat** nach Dokument 07, Abschnitt 6: `<source media="(min-width: 768px)">` mit dem Desktopbild 8:3, `<img>` mit dem Mobilbild im Hochformat 15:26, erzeugt in 9:16, Anzeigebasis 750 × 1300, Master-Datei 1170 × 2028 px (Klärung K-03, Dokument 20; Dokument 17). Bei D-HERO = H01 `src/bilder/hero/sm24-h01-hero-haustuer-blaue-stunde-mobil.webp`, sonst H02 oder H03. `sizes="100vw"`, `object-fit: cover`; `object-position` mobil `50% 100%` (center bottom, Klärung K-31), ab 768 px `100% 50%` per Medienabfrage an der Bildklasse.
- **Vorrang:** nur dieses Bild mit `loading="eager"` und `fetchPriority="high"`; kein `priority`, kein `preload` (`node_modules/next/dist/docs/01-app/03-api-reference/02-components/image.md`).
- **Text:** H1 38 / 40 px, höchstens 3 Zeilen; das längste Wort „Autoschlüssel“ misst 239 px und passt auch bei 320 px. Lead 18 / 29 px, höchstens 3 Zeilen bei 390 px. Hauptknopf volle Breite 48 px, Textlink darunter mit 44 px Trefferhöhe.
- **KI-Etikett** rechts in der Flucht von `.shell`, `bottom: 72px` (Dokument 07, Abschnitt 19).
- **Kontrast:** Das Mobilbild lässt nach Klärung K-04 (Dokument 20) die oberen 65 % frei, eine sehr dunkle Fläche ohne Gegenstände; die Motivgruppe sitzt zwischen etwa 66 und 92 % der Bildhöhe, darunter ein schmaler ruhiger Bodenstreifen (Klärung K-31). MS-1 misst mobil die oberen 65 % (Dokument 17). Die Textzone reicht von y 56 bis etwa 430 bis 460 px von 676 px Bildhöhe (≈ 64 bis 68 %) und liegt damit im Wesentlichen in der freien Fläche; nur bei vollen drei Lead-Zeilen streift die letzte Zeile die Grenze (**unsicher**, am Bild prüfen). Der Lead bleibt darum höchstens drei Zeilen. F-08-5 ist durch Klärung K-04 erledigt. Ohne Überlagerung; reicht der Kontrast nicht, wird das Bild neu erzeugt (Dokument 13, 17).
- **Erster Bildschirm 390 × 844:** Topbar und Kopf bis 168, Hero bis 782, Kacheln ab 726 px; bei 360 × 780 ebenso ab 726 px.

---

## 7. Aufgaben-Kacheln, Kategorien, Fahrzeugklassen (2er-Raster)

| Raster | Kachel bei 390 px | Bild | Titel |
|---|---|---|---|
| Aufgaben A01 bis A06, 3 Reihen, `margin-top: -56px` | 165 × etwa 246 px, Innenabstand 16 × 14 px (unter 360 px seitlich 12) | 88 × 88 px | 18 / 24 px, 700, höchstens 2 Zeilen; Untertitel 15 / 21 px; KI-Zeile unten |
| Kategorien (Dokument 08, Abschnitt 6), 6 Reihen | 165 px breit, Innenabstand 18 px oben, 12 px seitlich, `--radius-bild` | 141 × 141 px | 17 / 24 px, 700 |
| Fahrzeugklassen F01 bis F06, 3 Reihen | wie Kategorien | 141 × 106 px | 17 / 24 px, 600 |

- **Abweichung zu 07** (16 px Innenabstand der Kategorie-Kachel): 165 minus 32 ergibt 133 px, das Bild hat 141 px (gemessen bei sicher24, Dokument 03, Abschnitt 4.6). Mobil daher 12 px seitlich.
- **Lange Wörter:** Rechenprobe bei 17 px „Gleichschließende“ 149 px, „Zutrittslösungen“ 133 px; bei 18 px „Autoschlüssel“ etwa 113 px. Innenbreite der Kategorie-Kachel 141 px, bei 320 px 114 px. Deshalb weiche Trennstellen an Wortfugen (`Gleich&shy;schließende`, `Zutritts&shy;lösungen`, `Auto&shy;schlüssel`, `Schließ&shy;anlagen`), kein `hyphens: auto` (Dokument 06, Abschnitt 3). Sie stehen in `content/startseite.json` bzw. einer Hilfsfunktion, nicht in den Rubrikdaten.
- Jede Kachel ist ganz ein Link (Dokument 07, Abschnitte 7 und 8). Kein Wischen.

---

## 8. Wischleisten mit Anschnitt

- **Einsatz:** nur kleine Konfigurator-Karten (C02 bis C04, C05 nach Freigabe) und Ratgeber R01 bis R04 der Startseite (Dokument 08, Abschnitte 8 und 14); anderswo nur, wo Dokument 09 oder 10 es nennt. C01 steht gestapelt darüber.
- **Maße:** Karte `width: min(293px, calc(100vw - 72px))`, Abstand 24 px, `padding-inline` gleich Rand; nach der letzten Karte ein `::after` in Randbreite, weil rechter Innenabstand in waagerechten Scrollbereichen nicht überall wirkt. Anschnitt je Breite: Abschnitt 1.
- **CSS:** `overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: <Rand>; overscroll-behavior-x: contain`; Karten `scroll-snap-align: start`; Bildlaufleiste ausgeblendet. `overscroll-behavior-x: contain` verhindert die Zurück-Geste des Browsers am Ende der Leiste.
- **Zugänglichkeit:** `<div role="region" aria-labelledby="<H2>" tabindex="0">` mit `<ul>`, Pfeiltasten scrollen, jede Karte ist ein Link, „Alle … →“ darunter als zweiter Weg. Keine Punkte, keine Pfeile, kein Weiterlaufen. Ruhig: `scroll-behavior: auto`. Ab 768 px dasselbe HTML als Raster (R1).

---

## 9. Stapeln, Textlinks, Fuß

- **Alles Übrige stapelt** in 342 px: große Konfigurator-Karte (Bild oben 342 × 214 px), Messhilfe, „Direkt bestellen“ (Bild 326 × 326 px oben), Hersteller, Beratungsband (Text, Knöpfe, Erreichbarkeit, Bild 342 × 192 px), Kasten Hausverwaltung (Text, Knöpfe, Bild), Partnerleiste, FAQ (Kontaktkasten, dann Fragen), Abschlusstext.
- **Knöpfe** untereinander in voller Breite, 48 px, 12 px Abstand; je Sektion ein Hauptknopf, der zweite Weg als Kontur-Knopf oder Textlink.
- **Sektionslinks** „Alle … →“ unter dem Inhalt (Dokument 07, Abschnitt 17), 17 / 28 px, 500, unterstrichen, 44 px Trefferhöhe.
- **Fuß mobil** (Dokument 07, Abschnitt 24 verweist hierher): „Werkstatt und Kontakt“ offen. „Leistungen“ und „Service“ als `<details>`/`<summary>` (Zeile 48 px, 17 / 24 px, 600, `winkel-unten`); die Links bleiben im HTML (R1). „Rechtliches“ offen mit dem Widerrufsknopf in voller Breite, 48 px, Wortlaut, Ziel und Hervorhebung unverändert (`WIDERRUF_BUTTON`, `navigation.ts:416`); Pflichtangaben müssen leicht erkennbar und unmittelbar erreichbar sein. Links 15 / 22 px in 44 px Zeilen; darunter Zahlarten (falls vorhanden), Bewegungsschalter, Satz zu Umsatzsteuer und Versand; `pb-safe-nav` bleibt.

---

## 10. Trefferflächen, Schrift, Felder

- **Ziele** mindestens 44 × 44 px, Hauptaktionen 48 px; zwischen Zielen 8 px Abstand oder eine gemeinsame Fläche von 44 px. Ausnahme: Links im Fließtext (WCAG 2.5.8).
- **Schrift** nie unter 14 px (`src/app/(site)/schriftstufen.test.ts`); Fließtext 17 / 27 px, Hilfetext 15 px.
- **Felder** 17 px (`text-eingabe`, `globals.css:384-396`), nie unter 16 px. `-webkit-text-size-adjust: 100%` bleibt (`globals.css:320`). Zoom bleibt erlaubt: `layout.tsx` setzt kein `maximumScale`.
- **Hover nur bei feinem Zeiger** (`zeiger:`), damit am Telefon kein Hover stehen bleibt; Rückmeldung beim Tippen über `:active`.
- Glyphenknöpfe tragen immer einen Namen. Mono nur für Codes, HSN/TSN, Artikelnummern, Maße.

---

## 11. Sicherheitsabstände (safe-area)

`viewportFit: 'cover'` (`src/app/(site)/layout.tsx:61`) schaltet `env(safe-area-inset-*)` frei.

| Stelle | Regel |
|---|---|
| Aktionsleiste | `pb-safe-area` (`globals.css:554`), Bestand |
| Ablaufleiste, gefüllter Warenkorb, Kaufleiste | `padding-bottom: calc(1rem + env(safe-area-inset-bottom))` (`globals.css:1010-1012`; `warenkorb-ansicht.tsx:668`; Dokument 10) |
| Menü | oben `env(safe-area-inset-top)`, unten 24 px plus `env(safe-area-inset-bottom)` |
| klebender Kopf | `.pt-safe` (`globals.css:549`); wirkt nur in der installierten Web-App |
| `.shell` im Querformat | `max(<Rand>, env(safe-area-inset-left))` bzw. `right` |
| Seitenende | `pb-safe-nav` (`globals.css:539`) |

Randlose Flächen (Hero, dunkles Band) laufen bis zum Rand, nur ihr Inhalt hält Abstand. CHROME kann Sicherheitsabstände nicht nachstellen (unsicher); du prüfst sie im Code, die Sichtprobe am Gerät regelt F-11-5.

---

## 12. Kein waagerechter Überlauf

**Regel:** `document.documentElement.scrollWidth` höchstens `innerWidth` auf jeder geprüften Seite bei 320 bis 768 px (EK-04, hier auf alle Prüfbreiten ausgeweitet). Seitlich wischen nur in Wischleisten und benannten Scrollbereichen.

**Warnbeispiel:** graefe24.de ist mobil 461 CSS-px breit, etwa 71 px Überlauf; die Seite wackelt seitlich, rechts fehlt Inhalt (Dokument 05, Abschnitt 6.1, Zeile „Mobil“; Messung vom 05.12.2026, nicht im Paket; ansehen auf der Live-Seite graefe24.de bei 390 px Breite).

**Gegenmittel:**
1. Keine festen Breiten über dem Inhalt: `width: 100%` mit `max-width`.
2. In Containern `100%` statt `100vw`.
3. Lange Wörter, E-Mail-Adressen, Codes: `overflow-wrap: anywhere` im Fließtext und an Kontaktlinks; Titel mit weichen Trennstellen (Abschnitt 7).
4. Breite Tabellen und Matrizen (Schließplan, Preistabellen) in einem Scrollbereich mit `role="region"`, `aria-label`, `tabindex="0"`.
5. Negative Ränder randloser Leisten nur genau in Randbreite.
6. **Kein `overflow-x: hidden` an `html` oder `body`:** Es verdeckt Fehler und bricht `position: sticky` des Kopfs. `overflow: clip` nur an einzelnen Flächen mit randlosem Bild.

**Werkzeuge:** `_werkstatt/ausbau/werkzeuge/bildsatz.mjs` prüft Seitenbreite, Elemente über dem Rand und abgeschnittenen Text. Seine Geräte (`lib.mjs:63-69`) sind 360, 390, 768, 1440, 1920 px; 320, 375 und 414 px ergänzt nur der Orchestrator, du bittest ihn darum. Bis dahin deckt CHROME diese Breiten.

---

## 13. Bilder: `sizes` je Familie

`sizes` beschreibt die gerenderte Breite bei einfacher Pixeldichte. Ein Bild im Container bekommt mobil nie `100vw`, sonst lädt es etwa 12 % zu viel. Tablet-Werte gehen von 36 px Rand aus (unsicher).

| Familie | Einsatz | `sizes` | bei 390 px |
|---|---|---|---|
| H | Hero, beide Quellen | `100vw` | 390 × 676 (Klärung K-31) |
| A | Aufgaben-Kachel | `(min-width: 1024px) 112px, 88px` | 88 × 88 |
| K01 bis K14 | Kategorie-Kachel | `(min-width: 1024px) 149px, (min-width: 768px) calc(33vw - 72px), calc(50vw - 54px)` | 141 × 141 |
| F | Fahrzeugklasse | wie K | 141 × 106 |
| C02 bis C05 | kleine Bildkarte | `(min-width: 1024px) 387px, (min-width: 768px) calc(50vw - 48px), 293px`; bei vier Karten 284px statt 387px | 293 × 183 |
| C01, B01 | große Bildkarte, Kasten | `(min-width: 1024px) 503px, (min-width: 768px) calc(100vw - 72px), calc(100vw - 48px)` | 342 breit |
| R | Ratgeber-Karte | `(min-width: 1024px) 284px, (min-width: 768px) calc(50vw - 48px), 293px` | 293 × 183 |
| B02 | Beratungsband | `(min-width: 1024px) 695px, (min-width: 768px) calc(100vw - 72px), calc(100vw - 48px)` | 342 × 192 |
| K07 | „Direkt bestellen“ | `(min-width: 1024px) 284px, calc(100vw - 64px)` | 326 × 326 |
| E03, E04 | Produktkarte einspaltig | mobil `calc(100vw - 96px)`, Desktop nach Dokument 10 | 294 × 294 |

K15 bis K21 legen Dokument 10 und 18 fest, die L-Familie Dokument 09; dort gilt derselbe Grundsatz (`calc(100vw - 48px)` im Container, `100vw` nur randlos).

**Probe:** je Bild `naturalWidth` mindestens 90 % von gerenderter Breite mal `devicePixelRatio` und höchstens etwa das Doppelte; das Skript in 17.4 meldet Abweichungen. Das Mobilbild des Hero hat als Master 1170 px Breite (Klärung K-03) und reicht bei 390 px bis Pixeldichte 3; mit nur 750 px wäre bei 1,9 Schluss (F-11-4, erledigt durch Klärung K-03, Dokument 20).

---

## 14. Leistung und Bewegung

**Ziele (EK-05):** LCP unter 2,5 s, CLS unter 0,1, mobil, Median aus drei Läufen, `/` und `/autoschluessel`. E0: mobil LCP 2,86 bis 4,41 s, Startseite Leistungswert 83 (`ABNAHME.md:21`). Das LCP-Element wechselt von Text auf das Foto; das ist das Hauptrisiko.

**Messung durch CODE:** „4G“ ist die simulierte Mobildrosselung (`leistung.mjs --methode simulate`, Maßstab A nach A-069), zweite Quelle `messung.mjs --routen /,/autoschluessel --laeufe 3 --profil mobil`. Während der Messung läuft kein Build.

**Maßnahmen:**
1. Ein Vorrangbild (EK-06); Hero mobil als AVIF, Ziel höchstens etwa 90 KB (unsicher); Formate und Qualitäten nach Dokument 08, Abschnitt 20.
2. Hero, Kacheln, Karten sind Server-Komponenten; Client-Code nur für Kopfverhalten, Menü, Suche, Zähler, Aktionsleiste.
3. Suchindex beim ersten Fokus laden (Dokument 07, Abschnitt 4), Menüinhalt erst beim Öffnen einhängen.
4. Plex Sans lokal und variabel; Mono nur laden, wo sie vorkommt (Vorschlag `preload: false`, unsicher, ob `src/fonts/schriften.ts` das zulässt).
5. Kein Layoutsprung: feste Bildmaße, Kopf nur über `transform`, Zähler absolut. Schiebt sich der Einwilligungshinweis nachträglich in den Fluss, ist das ein Befund; sein Verhalten selbst bleibt (G9).
6. Scroll-Arbeit in `requestAnimationFrame`, keine Layoutabfragen außer `scrollY` (INP).

**Bewegung (Z-12):** keine Einblendung beim Scrollen, keine Parallaxe, nichts läuft von selbst. Nur bei Bedienung: Kopf, Menü, Akkordeon je 200 ms, Pfeil 4 px. Im ruhigen Modus (`html[data-bewegung="ruhig"]`, ohne JavaScript, bei `prefers-reduced-motion: reduce`) wechselt alles sofort, ohne `smooth`-Scrollen. Prüfung: `bewegung.mjs reduziert --routen /`, `animationen.mjs --routen / --geraet mobil`.

---

## 15. Formulare und Konfiguratoren mobil

Alle Abläufe nutzen `FlowShell` (`src/components/flow/flow-shell.tsx`), auch die drei Konfiguratoren. Verhalten, Prüfungen und Texte bleiben; neu sind Aussehen und Kopfanpassung.

- **Ein Schritt je Bildschirm** (Bestand). Fortschrittsband heute `sticky top-header` (`flow-shell.tsx:355`), neu `sticky top-0`, weil der Kopf in Abläufen nicht klebt. Band etwa 56 px, „Schritt n von m · Name“ in Plex Sans mit `tabular-nums` statt Mono.
- **Ablaufleiste** `sm24-ablauf-leiste` mit „Zurück“ und „Weiter“ fest unten (`flow-shell.tsx:468-469`, Sicherheitsabstand `globals.css:1010`); Hinweis zum gesperrten Knopf bleibt (`:472-474`); Aktionsleiste und Kopfknopf bleiben ausgeblendet (`globals.css:341`, `:347`).
- **Sprungabstände** heute `calc(var(--header-height) + 4.5rem)` (`globals.css:334-336`), neu `4.5rem` (Band plus 16 px); unten weiter `8rem`.
- **Felder:** eine Spalte, Label darüber, 48 px, 17 px; zwei Felder nebeneinander nur, wenn jedes mindestens 120 px bleibt (PLZ, Ort). `type`, `inputMode`, `autoComplete` wie im Bestand (`src/components/fahrzeug-anfrage/formular.tsx:353`, `:579`, `:584`, `:592`); Vorschlag `enterKeyHint="next"` vor dem letzten Feld, `"done"` am letzten. Fehler unter dem Feld mit `role="alert"` (Bestand).
- **Auswahl:** Option-Karten volle Breite, mindestens 56 px; mehrspaltig nur für kurze Werte (Baujahr dreispaltig, Dokument 18).
- **Fotos:** „Foto aufnehmen“ und „Aus Galerie wählen“ untereinander in voller Breite (Bestand, `src/components/forms/photo-upload.tsx:505-540`); Vorschau zweispaltig; Größenangaben in Plex Sans.
- **Berechtigungsnachweis (Rote Linie R13):** Hinweiskasten `nachweis` (Dokument 07, Abschnitt 21) vor der Auswahl in jedem Schlüsselweg, offen sichtbar, nie in einem Akkordeon.
- **Fahrzeugauswahl:** verbindlich Dokument 18, Abschnitt 7.8 (Suchfeld 52 px, Trefferzeilen 52 px, Markenkacheln zweispaltig mit 8 px Abstand, Reihen einspaltig, Generationskarten 72 px, Baujahr dreispaltig, `scroll-mb-28`) und Abschnitt S7 (Combobox); Einstieg mit F01 bis F06 im 2er-Raster.
- **Konfiguratoren:** Maßzeichnung A/B skaliert über `viewBox`; breite Schließplan-Matrizen in einem benannten Scrollbereich (ob der Bestand das tut, ist ungeprüft, unsicher). Preise und Summen unverändert aus der Logik (G9).
- **Warenkorb und Kasse:** nur Aussehen; `sm24-eigene-leiste` (`warenkorb-ansicht.tsx:668`) bleibt.

---

## 16. Tests und Werkzeuge (CODE)

Jede Änderung ersetzt eine Prüfung durch eine gleich strenge (G8).

| Stelle | neu |
|---|---|
| `src/app/(site)/layout.test.ts:50` (heute `fixed inset-x-0 top-0`) | Klassenfolge aus Abschnitt 3.2; `main` ohne `pt-header` |
| `area-theme.test.ts:237`, `:241` | unverändert grün |
| `kopf-verhalten.test.ts` (neu) | drei Zustände, Schwelle, Festhalten, ruhig ohne Übergang, aus in Abläufen |
| `menue.test.tsx` (neu) | Dialog, Fokusfalle, Escape, fünf Gruppen, keine Fach-Icons, Erreichbarkeit im Wortlaut |
| `mobile-action-bar.test.tsx` (neu) | zwei bzw. vier Einträge nach D-LEISTE, 48 px, `tel:` aus den Einstellungen, „Service“ ohne Nummer, Ausblendpfade |
| `flow-shell.test.tsx` und Nachbarn | Band `top-0`, Ablaufleiste mit Sicherheitsabstand (unsicher, ob heute geprüft) |
| `funktionsliste.mjs` F-11 (`:785-811`) | mobiler Teil bleibt grün; Desktop-Teil nach Dokument 07 |
| `bildsatz.mjs`, `a11y.mjs`, `slopscan.mjs` | zusätzlich 320, 375, 414 px über den Orchestrator |
| `pflichttests.mjs --geraete iphone,android` | deckt Berührung, die CHROME nicht hat |

---

## 17. Prüfverfahren für CHROME

### 17.1 Vorbereitung

- Die Vorschau-Adresse nennt CODE; du siehst sie nur an (G3). Fragt sie nach Zugangsdaten: `blockiert` (FB-20).
- Eigener Tab in der Tab-Gruppe; Einwilligung mit der ablehnenden Wahl schließen.
- Nichts absenden (G5). Felder nur mit erkennbar erfundenen Werten, nur wenn der Schritt es verlangt.
- Vor jeder Messung einmal bis zum Seitenende scrollen und zurück, damit alle Bilder geladen sind.

### 17.2 Breite einstellen

Ein Chrome-Fenster lässt sich nicht schmaler als etwa 500 px ziehen (unsicher). Deshalb:

- **Weg A, Prüfrahmen (Empfehlung, F-11-6):** CODE baut `/pruefrahmen?pfad=/&breite=390&hoehe=844` als eigene Routengruppe `src/app/(pruefung)/pruefrahmen/page.tsx` mit schlichtem Layout: ein `<iframe data-pruefrahmen>` in genau dieser Größe, darüber Links für 320, 360, 375, 390, 414 und 768 px. Gleicher Ursprung ist erlaubt (`frame-ancestors 'self'`, `X-Frame-Options: SAMEORIGIN`, `next.config.ts:76`, `:82`). Nur `pfad` mit genau einem führenden „/“; in der Produktion 404 (`VERCEL_ENV`), `noindex`, nicht in der Sitemap; Folgen für `seitenstruktur.test.ts` und `sitemap.test.ts` prüfen (unsicher).
- **Weg B:** Der Nutzer stellt in den Entwicklertools „Responsive“ mit Pixeldichte 1 ein (Dokument 03, Abschnitt 8.3).

Beide Wege haben keine Berührung, keine Sicherheitsabstände, keine Bildschirmtastatur; das deckt CODE mit Geräteprofilen. Nenne in jeder Meldung `innerWidth × innerHeight` aus dem Skript.

### 17.3 Prüfgänge

Die Schritt-IDs vergibt Dokument 20. Die Spalte PR ist ein Vorschlag passend zu Dokument 02 (PR-01 Startseite 390 px, PR-02 Startseite 1440 px, PR-04 `/autoschluessel` 390 px).

| PR | Seite, Zustand | Breiten | Screenshots |
|---|---|---|---|
| PR-01 | `/` ganz | 390, 360, 375, 414, 320, 768 | `pr-01-<breite>-oben.png`, `-mitte.png`, `-fuss.png` |
| PR-03 | `/`: Kopfverhalten (17.5), Menü mit jeder Gruppe, Suche mit „zyl“ | 390, 320 | `pr-03-390-kopf-kompakt.png`, `pr-03-390-menue-<gruppe>.png`, `pr-03-390-suche.png` |
| PR-04 | `/autoschluessel` ganz | 390, 360, 320 | `pr-04-<breite>-<teil>.png` |
| PR-05 | `/autoschluessel/anfrage` bis zur Fahrzeugauswahl, nichts absenden | 390, 320 | `pr-05-<breite>-schritt-<n>.png` |
| PR-06 | drei Konfiguratoren, je Schritt 1 und 2 | 390 | `pr-06-390-<name>-<n>.png` |
| PR-07 | `/warenkorb` leer, eine Kategorie- und eine Artikelseite mit Kaufleiste | 390 | `pr-07-390-<seite>.png` |
| PR-08 | ein Ratgeber, Fuß, Bewegungsschalter „ruhig“ mit Kopfprobe | 390 | `pr-08-390-<teil>.png` |

Die Dateinamen sind Bezeichnungen in deiner Meldung; die Sicherung regeln Dokument 02 (Regel 39) und 20.

### 17.4 Lese-Skript (verändert nichts)

Im Tab der Seite ausführen; im Prüfrahmen liest es den Rahmen.

```js
(() => {
  const f = document.querySelector('iframe[data-pruefrahmen]');
  const w = f ? f.contentWindow : window, d = w.document, vw = w.innerWidth;
  const box = (el) => el.getBoundingClientRect();
  const da = (el) => box(el).width > 0 && box(el).height > 0 && w.getComputedStyle(el).visibility === 'visible';
  const kurz = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') +
    (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const alle = [...d.body.querySelectorAll('*')], bilder = [...d.querySelectorAll('img')];
  const aus = { viewport: vw + 'x' + w.innerHeight, seitenbreite: d.documentElement.scrollWidth };
  aus.ueberlauf = aus.seitenbreite > vw;
  aus.rechtsHinaus = alle.filter((el) => da(el) && box(el).right > vw + 1 && el.closest('[role="region"][tabindex="0"]') === null)
    .slice(0, 10).map((el) => kurz(el) + ' bis ' + Math.round(box(el).right));
  aus.kleineZiele = [...d.querySelectorAll('a[href], button, input, select, textarea, summary, [role="button"]')]
    .filter((el) => da(el) && el.tabIndex >= 0 && (box(el).width < 44 || box(el).height < 44)).slice(0, 15).map((el) => {
      const p = el.closest('p, li');
      const imText = el.tagName === 'A' && p && p.textContent.trim().length > el.textContent.trim().length + 10;
      return kurz(el) + ' ' + Math.round(box(el).width) + 'x' + Math.round(box(el).height) + (imText ? ' im Text' : '');
    });
  aus.schriftUnter14 = alle.filter((el) => da(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) &&
    parseFloat(w.getComputedStyle(el).fontSize) < 14).slice(0, 10).map(kurz);
  aus.felderUnter16 = [...d.querySelectorAll('input, select, textarea')].filter((el) => da(el) && parseFloat(w.getComputedStyle(el).fontSize) < 16).map(kurz);
  aus.ohneSizes = bilder.filter((i) => i.hasAttribute('sizes') === false).map((i) => i.alt.slice(0, 40));
  aus.eager = bilder.filter((i) => i.loading === 'eager').length;
  aus.fetchHigh = bilder.filter((i) => i.getAttribute('fetchpriority') === 'high').length;
  aus.aufloesung = bilder.filter((i) => da(i) && i.complete && i.naturalWidth > 0)
    .map((i) => ({ bild: i.alt.slice(0, 30), soll: Math.round(box(i).width * w.devicePixelRatio), ist: i.naturalWidth }))
    .filter((x) => x.ist < x.soll * 0.9 || x.ist > x.soll * 2.2);
  aus.kiOhneHinweis = bilder.filter((i) => i.alt.endsWith('(KI-generiert)')).filter((i) => {
    const k = i.closest('figure, article, li, section');
    return k ? k.textContent.includes('KI-generiert') === false : true;
  }).map((i) => i.alt.slice(0, 40));
  const kopf = d.querySelector('header');
  aus.kopf = kopf ? (kopf.dataset.kopf || 'ohne data-kopf') + ', top ' + Math.round(box(kopf).top) : 'kein header';
  aus.festeLeistenUnten = alle.filter((el) => w.getComputedStyle(el).position === 'fixed' && da(el) && Math.abs(box(el).bottom - w.innerHeight) < 2).map(kurz);
  aus.erreichbarkeit = ['24 Stunden erreichbar', 'Notdienst rund um die Uhr', 'Werkstatt und persönliche Beratung nach Terminvereinbarung']
    .map((t) => t + ': ' + d.body.innerText.includes(t));
  console.table(aus);
  return aus;
})();
```

Erwartet: `ueberlauf` false; `rechtsHinaus`, `schriftUnter14`, `felderUnter16`, `ohneSizes`, `kiOhneHinweis` leer; `kleineZiele` nur „im Text“; `eager` und `fetchHigh` je 1 auf Seiten mit Kopfbild; `aufloesung` leer oder begründet; `festeLeistenUnten` höchstens ein Eintrag. Wo Erreichbarkeit steht, nur im Wortlaut.

### 17.5 Kopfverhalten prüfen

```js
(async () => {
  const f = document.querySelector('iframe[data-pruefrahmen]');
  const w = f ? f.contentWindow : window, k = w.document.querySelector('header');
  const warte = (ms) => new Promise((ok) => setTimeout(ok, ms)), erg = [];
  for (const y of [0, 1500, 1400, 1600, 0]) {
    w.scrollTo(0, y); await warte(800);
    erg.push(y + ': ' + (k.dataset.kopf || '-') + ', top ' + Math.round(k.getBoundingClientRect().top));
  }
  console.log(erg.join('\n'));
  return erg;
})();
```

Erwartet bei 390 px: `0: voll, top 44`, `1500: weg, top -64`, `1400: kompakt, top 0`, `1600: weg, top -64`, `0: voll, top 44`. Dann Bewegungsschalter im Fuß auf „ruhig“ und wiederholen: gleiche Zustände ohne Gleiten. In `/autoschluessel/anfrage` erwartest du nach dem Hochscrollen keinen kompakten Kopf, aber das Fortschrittsband oben.

### 17.6 Checkliste je Seite und Breite

- [ ] Seitenbreite gleich Fensterbreite; nichts ragt rechts hinaus; seitlich wischen nur in Wischleisten
- [ ] Topbar 44 px mit „24 Stunden erreichbar“ und Telefonlink; Kopf mit vollständiger Wortmarke, zwei Symbolen, Suchfeld; Kopfverhalten nach 17.5
- [ ] Menü: Vollbild, Suche oben, fünf Gruppen ohne Fach-Icons und Mono, unten Hauptknopf, „Anrufen“, drei Erreichbarkeitszeilen im Wortlaut; Escape schließt
- [ ] Aktionsleiste nach D-LEISTE, nie zusammen mit Ablauf-, Warenkorb- oder Kaufleiste; nichts verdeckt das Seitenende
- [ ] Hero mit Hochformatbild, H1 ganz lesbar, ein Hauptknopf, Textlink, KI-Etikett frei
- [ ] Kacheln 2 × 3, Kategorien 2 × 6, Fahrzeugklassen 2 × 3, kein Titel abgeschnitten; Wischleisten mit Anschnitt, Sektionslink darunter
- [ ] Alles Übrige gestapelt, Knöpfe volle Breite
- [ ] Ziele 44 px, Schrift 14 px, Felder 16 px oder mehr
- [ ] Jedes KI-Bild mit sichtbarem „KI-generiert“, kein Etikett an Echtfotos
- [ ] Berechtigungsnachweis in jedem Schlüsselweg sichtbar (Rote Linie R13), sonst `blockiert`
- [ ] Fuß: Kontakt und Rechtliches offen, Widerrufsknopf sichtbar
- [ ] Keine Bewertungsbox, kein Siegel, kein schwebender Knopf, nichts aus der Wegfall-Liste (EK-03)

### 17.7 Meldung an CODE

Format: `[CHROME] <Schritt> · <erledigt | blockiert | Frage> · <Seite, Breite, Befund> · <Screenshots>`. Nach jeder Meldung mit Befund wartest du auf `[CODE]` (Dokument 02).

```
[CHROME] PR-01 · erledigt · Startseite bei 390, 360, 375, 414, 320 und 768 px (Skript 390x844 usw.): Seitenbreite gleich Fensterbreite, kleine Ziele nur im Text, keine Schrift unter 14 px, Kacheln 2 × 3, Kategorien 2 × 6, Anschnitt 49 px bei 390 · Screenshots pr-01-390-oben.png, pr-01-390-mitte.png, pr-01-390-fuss.png, pr-01-320-oben.png
[CHROME] PR-03 · blockiert · Startseite bei 390 px: Nach dem Hochscrollen bleibt der Kopf weg (data-kopf weg, top -64) · Screenshot pr-03-390-kopf-kompakt.png
[CHROME] PR-05 · Frage · /autoschluessel/anfrage bei 320 px: Markenkacheln mit 8 px Abstand (Dokument 18), Startseite 12 px. Gilt die Abweichung? · Screenshot pr-05-320-schritt-1.png
```

---

## 18. Offene Fragen an den Inhaber

| ID | Frage | Empfehlung | Folge ohne Antwort |
|---|---|---|---|
| F-11-1 | D-LEISTE: Mobile Aktionsleiste auf „Anrufen“ und „Termin anfragen“ verschlanken (Abschnitt 5, gleich F-07-2)? | ja, aus den Gründen in Abschnitt 5 | vier Einträge wie heute, nur neues Aussehen |
| F-11-2 | Im mobilen Kopf nur „Warenkorb“ und „Menü“, „Anrufen“ in Topbar, Leiste und Menü, Suche im kompakten Kopf über das Menü? | ja, weil Wortmarke und drei Symbole bei 360 und 375 px nicht nebeneinander passen und die Wortmarke nicht kleiner werden darf | zwei Symbole, weil drei überlaufen |
| F-11-3 | Im Fuß mobil „Leistungen“ und „Service“ zugeklappt, „Werkstatt und Kontakt“ und „Rechtliches“ offen? | ja, kürzerer Fuß, Pflichtangaben und Widerrufsknopf sofort sichtbar | wie empfohlen |
| F-11-4 | Bildbedarf, Vorschlag ohne neue ID: Mobilfassung des Hero-Motivs mit mindestens 1125 px statt 750 px Breite? | ja, schärfer bei dreifacher Pixeldichte, als AVIF nur wenig schwerer | 750 × 1300 nach Bildliste (Dokument 12, Anhang A), leicht weich auf solchen Telefonen. **Erledigt durch Klärung K-03 (Dokument 20):** Hochformat 15:26, erzeugt in 9:16, Master-Datei 1170 × 2028 px; 750 × 1300 ist nur die Anzeigebasis. |
| F-11-5 | Sichtprobe am echten Gerät (iPhone mit Kerbe, Android-Telefon) durch Sie oder den Nutzer vor H-6, etwa 10 Minuten nach Abschnitt 17.6? | ja, nur so sind Sicherheitsabstände, Tastatur und Berührung geprüft | nur Emulation; Restrisiko steht im Prüfbericht |
| F-11-6 | Prüfseite `/pruefrahmen` nur in der Vorschau (Abschnitt 17.2)? | ja, sie ermöglicht 320 bis 414 px ohne Entwicklertools und ist in der Produktion abgeschaltet | Weg B mit der Gerätesymbolleiste |

---

## 19. Prüfliste

- [ ] Rand 16 px unter 360 px; `.shell` mit seitlichem Sicherheitsabstand
- [ ] Topbar 44 px ohne Glyphen; Kopf mit Wortmarke, Warenkorb, Menü; Suche als eigenes Formular danach
- [ ] Kopfzustände nur über `transform`, Festhalten bei Fokus und Menü, ruhig sofort, in Abläufen aus; `area-theme.test.ts:237` grün, `layout.test.ts:50` fachlich angepasst
- [ ] Menü als Vollbild-Dialog nach Abschnitt 4; Namen „Menü öffnen“ und „Menü schließen“
- [ ] Aktionsleiste nach D-LEISTE, Kaufleiste mit `sm24-eigene-leiste`, nie zwei Leisten
- [ ] Hero mit eigenem Hochformat, ein Vorrangbild
- [ ] 2er-Raster mit `minmax(0, 1fr)`, weiche Trennstellen, Kategorie-Kachel mobil 12 px seitlich
- [ ] Wischleisten mit `min(293px, calc(100vw - 72px))` und `overscroll-behavior-x: contain`
- [ ] Fuß mobil nach Abschnitt 9
- [ ] Kein Überlauf bei 320 bis 768 px, kein `overflow-x: hidden` an `html` oder `body`
- [ ] `sizes` nach Abschnitt 13, Auflösungsprobe ohne Befund
- [ ] LCP unter 2,5 s, CLS unter 0,1, Median aus drei Läufen
- [ ] Abläufe: Band `top-0`, Nachweis sichtbar, Fahrzeugauswahl nach Dokument 18
- [ ] PR-01 und PR-03 bis PR-08 von CHROME gemeldet, Befunde behoben
