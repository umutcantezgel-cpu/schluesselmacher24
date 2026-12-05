# 07 · Komponentenbibliothek

| Feld | Inhalt |
|---|---|
| Zweck | Jede sichtbare Komponente des neuen Auftritts: Anatomie, Maße Desktop und Mobil, Tokens, Zustände, Barrierefreiheit, Datei im Repo, Bild-IDs und die heutige Komponente, die sie ersetzt |
| Leser | CODE |
| Abhängigkeiten | 03, 04, 05, 06 (Tokens), 12 (Sortiment, Bild-IDs), 13 (Bildsprache), 17 (Bildauslieferung), 18 (Fahrzeugauswahl); nachgelagert 08, 09, 10, 11, 20 |
| Stand | 05.12.2026 |

---

## 0. Regeln für alle Komponenten

- **Tokens:** Farben, Radien, Schatten, Schriftstufen nur aus Dokument 06. Kein Hex, keine Tailwind-Palette, keine freie Schriftgröße unter 14 px.
- **Zustände:** Jede bedienbare Komponente gestaltet Ruhe, Hover (nur bei feinem Zeiger, Variante `zeiger:`), Fokus sichtbar (Ring 2 px `--ring` mit 2 px Abstand, Bestand `globals.css:373`), aktiv bzw. gedrückt, deaktiviert, laden und Fehler. Deaktiviert heißt: Grund `--surface-muted`, Text `--foreground-subtle`, Rand `--border`, dazu ein sichtbarer Grund als Text. Nie nur Deckkraft.
- **Zielgröße:** jede Trefferfläche mindestens 44 × 44 px, Hauptaktionen 48 px hoch. Ausnahme nur für Links im Fließtext.
- **Fokus nie verdeckt:** Kopf und Leisten verdecken kein fokussiertes Element (WCAG 2.4.11); dafür sorgt `scroll-padding-top` aus Dokument 06, Abschnitt 12.1, und unten der Abstand in Leistenhöhe.
- **Bewegung:** nur Rückmeldung (Farbe, Rand, Pfeil 4 px), 120 bis 300 ms, im ruhigen Modus sofort (Varianten `bewegt:`, `ruhig:`).
- **Glyphen:** nur aus `src/components/visual/glyphen/`, `aria-hidden="true"`, 16 bis 24 px.
- **Tests:** Jede neue Komponente bekommt eine Testdatei daneben (`*.test.tsx`), die Rolle, Name, Zielgröße und Token-Klassen prüft.
- **Kundentexte** hier sind nur Beschriftungen von Bedienelementen, in Sie-Form, Entwurf, Freigabe Inhaber (D-TEXTE). Seiteninhalte: Dokument 08 bis 10.

---

## 1. Topbar

Ersetzt: neu (heute keine). Datei: `src/components/layout/topbar.tsx` (neu), in `src/app/(site)/layout.tsx` vor `SiteHeader`. Bild-IDs: keine.

- **Anatomie:** `.flaeche-dunkel`-Leiste, darin `.shell` mit drei gleich breiten Feldern, getrennt durch 1-px-Linien `--border`. Feld 1: GlyphUhr und „24 Stunden erreichbar“. Feld 2: GlyphTelefon und „Notdienst rund um die Uhr“ als Telefonlink. Feld 3: GlyphKalender und „Werkstatt und persönliche Beratung nach Terminvereinbarung“. Alle drei Zeilen stehen immer und ungekürzt da (wie Dokument 08, Abschnitt 2). Alle Texte kommen aus `content/settings.json:95-99` (`reachability`) und `kontakt`, nie fest im Code (R9).
- **Maße:** Desktop 36 px hoch, Text 14 / 20 px, 600, Glyphe 16 px, Abstand Glyphe zu Text 8 px. Mobil 44 px hoch, damit der Telefonlink die Zielgröße 44 px erreicht (Klärung K-13, Dokument 20; Einzelheiten Dokument 11, Abschnitt 2), eine Zeile: Kernaussage links, Telefonlink rechts. Die beiden übrigen Zeilen stehen im Menü und im Fuß (Dokument 11).
- **Tokens:** Grund `--background` der dunklen Fläche (#1A2338), Text `--foreground` (#F8FAFD, 15,01:1), Telefonlink `--accent` (#A8CFF7, 9,64:1), Trennlinien `--border`.
- **Zustände:** Telefonlink Hover unterstrichen, Fokus Ring (#86C5FA). Ohne Nummer entfällt Feld 2.
- **Barrierefreiheit:** `<div role="region" aria-label="Erreichbarkeit">`; Telefonlink mit sprechendem Namen „Anrufen: <Nummer>“; Linkzeile am Desktop mindestens 36 px hoch, Trefferfläche durch Innenabstand 44 px; mobil ist die Leiste selbst 44 px hoch.

## 2. Kopf

Ersetzt: `src/components/layout/site-header.tsx` (fixierter Kopf mit Megamenü, Mono-Labels, BereichIcon 48, Kopfknopf „Termin anfragen“). Datei bleibt `site-header.tsx`, aufgeteilt in `kopf-desktop.tsx`, `kopf-mobil.tsx`, `kopf-verhalten.ts` (neu, gleicher Ordner). Bild-IDs: keine.

**Desktop (ab 1024 px)**
- **Anatomie:** links Menüknopf (Abschnitt 3), dann Wortmarke, mittig Suchfeld (Abschnitt 4), rechts drei Symbolknöpfe „Anrufen“, „Termin“, „Warenkorb“ (Entwurf, Freigabe Inhaber). Kein Konto (es gibt keine Route `/konto`, unsicher), keine Navigationszeile (D-NAV, F-03-1).
- **Maße:** 96 px hoch (Suchfeld 56 px plus 20 px oben und unten), Inhalt in `.shell` (1208 px). Abstand Menüknopf zu Wortmarke 16 px, Wortmarke zu Suchfeld mindestens 32 px, Suchfeld `flex-1` bis 560 px, Symbolgruppe rechts mit 8 px Abstand. Symbolknopf 64 × 64 px: Glyphe 24 px, darunter Beschriftung 14 / 20 px, 500.
- **Wortmarke:** unverändert in Form und Größe (G9): „SCHLÜSSELMACHER“ `font-display font-bold tracking-tight text-title-sm md:text-wortmarke text-foreground`, „24“ mit `text-wortmarke-24` (Dokument 06, Abschnitte 2.3, 2.4, 3). Link zur Startseite, Name „SCHLÜSSELMACHER24, zur Startseite“.
- **Position:** nicht fixiert. Klassen `relative z-header border-b border-border bg-surface` (die Zeichenfolge `z-header border-b border-border bg-surface"` erwartet `area-theme.test.ts:237`). `main` verliert `pt-header` (Dokument 06, Abschnitt 12.4).
- **768 bis 1023 px:** Symbolknöpfe 48 × 48 ohne sichtbare Beschriftung (Name über `aria-label`), Suchfeld schrumpft bis 280 px.

**Mobil (unter 768 px)**
- **Anatomie:** Zeile 1 (`<header>`): Wortmarke links; rechts zwei Symbolknöpfe „Warenkorb“ und „Menü“ (Menü ganz außen wie bei sicher24). „Anrufen“ steht in Topbar, Aktionsleiste und Menü, nicht im mobilen Kopf; Wortmarke plus drei Symbole läuft bei 360 und 375 px über (Rechnung in Dokument 11, Abschnitt 3.1; Klärung K-14, Dokument 20). Danach, außerhalb des `<header>`, die Suchzeile in voller Breite als eigenes `<form role="search">` (Klärung K-15, Dokument 20); die Suche steht zusätzlich oben im Menü.
- **Maße:** Zeile 1 64 px hoch, Symbolknöpfe 44 × 44 px mit 4 px Abstand, Glyphe 24 px, ohne Beschriftung. Suchzeile: Feld 342 × 48 px, 12 px Abstand unten. Gesamthöhe 124 px, mit Topbar 168 px.
- **Verhalten:** Nur Zeile 1 klebt (`sticky top-0`); die Suchzeile liegt im Fluss (Klärung K-15). Scrollt die Seite über Topbar und Zeile 1 hinaus nach unten, gleitet der Kopf hinaus (`translateY(-100%)`, 200 ms, `--kurve-standard`). Beim Hochscrollen kehrt er kompakt zurück: nur Zeile 1 (64 px = `--kopf-kompakt`), ohne Höhenwechsel und ohne Layoutsprung (kein CLS); die Suchzeile bleibt weggescrollt, der Weg zur Suche führt dann über das Menü, dort steht sie oben. Ganz oben ist er wieder voll. Schwellen und Zustände nach Dokument 11, Abschnitt 3.2. Steht der Fokus im Kopf (`:focus-within`), bleibt er sichtbar. Im ruhigen Modus kein Gleiten, sofortiger Wechsel. Umsetzung mit einem passiven Scroll-Listener und `requestAnimationFrame` in `kopf-verhalten.ts`; Zustand als `data-kopf="voll|weg|kompakt"`.
- **Tokens:** Grund `--surface`, Linie `--border`, Glyphen `--foreground`, Hover-Fläche der Symbolknöpfe `--surface-muted` mit `--radius-knopf`.

**Zustände (beide):** Symbolknopf Hover: Grund `--surface-muted`; Fokus: Ring; aktiv: Grund `--secondary`. Warenkorbzähler: Kreis 22 px `--accent`, Ziffer 14 px, 600, `--accent-foreground`, Plex Sans mit `tabular-nums` (nicht Mono, heute Mono); bei 0 kein Zähler (Variante `korb-leer:` bleibt).

**Barrierefreiheit:** `<header>` als Landmarke; Sprunglink bleibt erstes Element (`layout.tsx`). Warenkorb-Name „Warenkorb, 2 Artikel“. Anruf-Knopf (Desktop; mobil in Topbar, Aktionsleiste und Menü) ist ein `tel:`-Link aus den Einstellungen; ohne Nummer entfällt er.

## 3. Menü (Burger-Flyout Desktop, Vollbild mobil)

Ersetzt: Megamenü und `MobilSchublade` in `site-header.tsx`, Bereichs-Icons im Menü, `rubrikIcons` (`layout.tsx:78-81`). Datei: `src/components/layout/menue.tsx` (neu), Daten aus `NAV_AREAS` (`src/lib/navigation.ts`) und Dokument 12. Struktur der Einträge: Dokument 11. Bild-IDs: keine.

**Desktop**
- **Anatomie:** Der Menüknopf (Glyphe `menue`, Beschriftung „Menü“) wird bei offenem Menü zu Glyphe `kreuz` mit „Schließen“. Das Flyout öffnet links unter dem Kopf; die Seite dahinter liegt unter einem Schleier `bg-background/70`. Oben eine Pfadzeile 14 / 20 px (aktives Glied 600, `--accent`) und darunter ein Balken 4 px `--accent` über die volle Flyout-Breite. Drei Spalten:
  - Spalte 1, 300 px, `.flaeche-dunkel`: Hauptbereiche, 16 / 24 px, 500, Zeilen mindestens 48 px, Innenabstand 12 × 16 px, Trennlinien `--border`. Bei Unterebenen rechts Glyphe `winkel-rechts` 16 px. Aktiver Eintrag: Grund `--surface` (#202B42) und 4-px-Balken links in `--accent`, keine Fläche in Handlungsfarbe.
  - Spalte 2, 240 px, weiß: Kategorien 16 / 24 px; aktiver Eintrag 600, Text `--accent`, Grund `--surface-muted`.
  - Spalte 3, 280 px, weiß: Unterpunkte 16 / 24 px, Trennlinien `--border`, am Ende „Alle anzeigen →“ 16 / 24 px, 600, `--accent` (Entwurf, Freigabe Inhaber).
- **Maße:** Breite 820 px, Höhe bis Fensterunterkante (`max-h-[calc(100dvh-<Kopfhöhe>)]`), Spalten scrollen einzeln. Schatten `shadow-overlay`, Radius 0.
- **Bewegung:** Einblenden 300 ms (`--dauer-base`), Keyframe `menue-ein` (Bestand); ruhig ohne.

**Mobil**
- **Anatomie:** eigener Vollbild-Dialog über den ganzen Bildschirm (`position: fixed; inset: 0`) mit eigener Kopfzeile („Menü“ als Dialogtitel, rechts „Menü schließen“) und der Suche darunter, weiß, Ränder 24 px (Klärung K-16, Dokument 20; Aufbau nach Dokument 11, Abschnitt 4). Akkordeon: Hauptpunkte 20 / 28 px, 600, `--foreground` (nicht Handlungsfarbe), Zeilen 56 px mit Trennlinie `--border`, rechts Aufklappknopf 44 × 44 px mit Glyphe `winkel-unten` (dreht sich 180°, 200 ms). Unterpunkte 17 / 26 px, 400, Zeilen 48 px, 16 px eingerückt. Am Ende die drei Erreichbarkeitszeilen im Wortlaut der Einstellungen (`content/settings.json:95-99`) und ein Knopf „Anrufen“ (Kontur, volle Breite, 48 px).
- **Bewegung:** Einblenden 200 ms; ruhig ohne.

**Zustände:** Einträge Hover: Desktop Spalte 1 Grund `--surface-muted` der dunklen Fläche, Spalten 2 und 3 Grund `--surface-muted`; Fokus: Ring; aktiv: wie „aktiver Eintrag“.

**Barrierefreiheit:** Menüknopf mit `aria-expanded` und `aria-controls="menue"`. Das offene Menü ist ein Dialog (`role="dialog"`, `aria-modal="true"`, `aria-label="Menü"`) mit Fokusfalle (Bestand), Escape schließt und gibt den Fokus an den Menüknopf zurück; Klick auf den Schleier schließt. Innen `<nav aria-label="Hauptnavigation">` mit Listen; Einträge mit Unterebene sind Schalter mit `aria-expanded`, die Spalte 2 bzw. das Akkordeon steuern. Keine ARIA-Rolle `menu` (das ist eine Website-Navigation, kein Anwendungsmenü). Öffnen nur per Klick oder Tastatur, nicht per Hover.

## 4. Suche mit Vorschlägen

Ersetzt: neu; SM24 hat heute nur Code-, Fahrzeug- und Artikelsuche (F-03-5). Dateien: `src/components/suche/seitensuche.tsx` (Client), `src/lib/suche/index.ts` (Index zur Build-Zeit aus Navigation, Leistungsseiten, Kategorien, Ratgebern `content/guides.json`, Artikeln, FAQ), Ergebnisseite `src/app/(site)/suche/page.tsx` mit `robots: noindex`. Bild-IDs: keine.

- **Anatomie:** `<form role="search" action="/suche" method="get">`, verstecktes Label „Website durchsuchen“, Feld `type="search" name="q"`, Lupenknopf „Suchen“. Darunter bei Eingabe ein Vorschlagsfeld mit Gruppen „Leistungen“, „Produkte“, „Ratgeber“, „Fragen“, höchstens 8 Einträge. Eintrag: Titel 16 / 24 px, 500, darunter Bereich 14 / 20 px `--foreground-muted`; Übereinstimmung fett, nicht farbig.
- **Maße:** Desktop Feld bis 560 × 56 px, Schrift 18 px, Innenabstand 16 × 56 × 16 × 20 px, Lupenknopf 48 × 48 px innen rechts. Mobil 342 × 48 px, Schrift 17 px, Lupe links innen. Vorschlagsfeld so breit wie das Feld, Einträge mindestens 48 px hoch, `shadow-overlay`, Radius `--radius-feld`.
- **Tokens:** Feld `--surface`, Rand 1 px `--input` (3,64:1), Platzhalter `--foreground-subtle` (5,63:1), Radius `--radius-feld`. Platzhalter: „Wonach suchen Sie? Zum Beispiel Autoschlüssel oder Zylinder“ (Entwurf, Freigabe Inhaber).
- **Zustände:** Hover Rand `--foreground-muted`; Fokus Rand `--ring` und Ring; markierter Vorschlag Grund `--surface-muted`; lädt (Index wird nachgeladen) Text „Vorschläge werden geladen.“; keine Treffer: „Keine Vorschläge für „…“. Drücken Sie Enter für alle Ergebnisse oder rufen Sie uns an.“ (Entwurf, Freigabe Inhaber); Fehler beim Laden: Formular sendet normal an `/suche`.
- **Verhalten:** Vorschläge ab 2 Zeichen, Verzögerung 120 ms; Normalisierung wie die Fahrzeugsuche (Umlaute, ß, Kleinschrift; Dokument 18, S1). Der Index lädt erst beim ersten Fokus (dynamischer Import), damit er den LCP nicht belastet. Sieht die Eingabe wie ein Schlüsselcode aus, steht oben der Vorschlag „Schlüssel nach Code: <Eingabe>“. Ohne JavaScript funktioniert die Suche als Formular.
- **Barrierefreiheit:** Combobox-Muster nach WAI-ARIA 1.2: Feld `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-autocomplete="list"`, `aria-activedescendant`; Liste `role="listbox"` mit `role="group"` je Gruppe. Pfeil runter und hoch bewegen, Enter öffnet den Vorschlag oder sendet die Suche, Escape schließt, zweites Escape leert. Anzahl über `aria-live="polite"` („5 Vorschläge“).

## 5. Knöpfe

Ersetzt: `src/components/ui/button.tsx` (Varianten bleiben, Radius heute `rounded-md` = 6 px, Höhen 40 / 44 / 52 px). Datei bleibt. Bild-IDs: keine.

| Art | Maße | Tokens | Hover / aktiv |
|---|---|---|---|
| Hauptknopf (`primary`) | 48 px hoch, Innenabstand 0 × 24 px, 17 / 24 px, 600 | Grund `--primary`, Text `--primary-foreground`, Radius `--radius-knopf` | `--primary-hover`; aktiv `scale-druck` (0.98, nur `bewegt:`) |
| Kontur (`secondary`, `outline`) | 48 px, Rand 2 px | Grund transparent, Rand `--accent` (hell 11,12:1), Text `--foreground`; auf Dunkel Rand `--border-strong` (5,87:1), Text `--foreground` der dunklen Fläche | Grund `--accent-soft` |
| Textlink mit Pfeil | Zeile 28 px, Trefferfläche 44 px über Innenabstand | Sektionslink 18 px, 500, `--foreground`, unterstrichen; Kartenaktion 18 px, 600, `--accent`; Pfeil Glyphe `pfeil-rechts` 16 px in `--primary` | Unterstreichung 2 px, Pfeil `translate-x-1` (200 ms, `zeiger:`, `bewegt:`) |
| Symbolknopf | 44 × 44 mobil, 64 × 64 mit Beschriftung im Kopf | Glyphe `--foreground`, Radius `--radius-knopf` | Grund `--surface-muted` |
| `ghost`, `danger` | wie Bestand, Höhe 44 bzw. 48 | `danger`: Grund `--danger`, Weiß (6,96:1) | Bestand |

- **Größen:** `sm` 40 px nur am Desktop neben Feldern, `md` 44 px, `lg` 48 px für jede Hauptaktion. Radius aller Größen `rounded-knopf`.
- **Zustände:** deaktiviert nach Abschnitt 0, `aria-disabled="true"` statt `disabled`, wenn der Grund erklärt werden muss (Knopf bleibt fokussierbar, Hilfetext per `aria-describedby`). Laden: Glyphe `laden` 20 px vor dem Text, Text bleibt stehen („Wird gesendet“), `aria-busy="true"`, Doppelklick gesperrt (Bestand).
- **Anordnung:** nebeneinander 12 px Abstand; mobil untereinander in voller Breite. Je Bereich höchstens ein Hauptknopf; daneben Textlink statt zweitem Knopf (Festlegung 3).
- **Test:** `button.test.tsx` um Radius-Klasse, 48 px bei `lg` und Kontrast der Varianten erweitern.

## 6. Hero

Ersetzt: Einbindung des Hubs (`src/app/(site)/page.tsx:164-169`), Eingangsinszenierung (`src/components/visual/inszenierung/*`). Datei: `src/components/start/hero.tsx` (neu). Bild-IDs: H01, H02 oder H03 (D-HERO), je Desktop- und Mobilfassung.

- **Anatomie:** `<section class="flaeche-dunkel relative isolate overflow-hidden" aria-labelledby="hero-titel">`. Darin das Foto als `<picture>` absolut über die ganze Fläche, darüber in `.shell` die Textspalte: H1, Lead, Aktionszeile mit Hauptknopf und weißem Textlink mit Pfeil. Unten rechts das KI-Etikett (Abschnitt 19). Keine Überlagerung, kein Verlauf, keine Bewertungsbox; der Platz bleibt leer.
- **Maße Desktop:** `min-height: 680px`, Innenabstand 96 px oben, 184 px unten (davon 112 px für die überlappenden Kacheln). Textspalte höchstens 695 px. H1 `text-display` 64 / 66 px, höchstens zwei Zeilen; Lead `text-lead`, 32 px Abstand zur Aktionszeile; Knopf und Link mit 24 px Abstand.
- **Maße Mobil:** Innenabstand 56 px oben, 104 px unten; Text 342 px; H1 38 / 40 px; Lead 18 px, 24 px Abstand; Knopf volle Breite 48 px, Link darunter 44 px hoch.
- **Bild:** Art Direction nach Next-16-Doku (`01-app/03-api-reference/02-components/image.md`, „Art direction“): zweimal `getImageProps()` mit statischem Import, Desktop 2560 × 960 (8:3) für `media="(min-width: 768px)"`, mobil eigenes Hochformat 15:26 mit Anzeigebasis 750 × 1300 (Master 1170 × 2028 px nach Dokument 17; Klärung K-03, Dokument 20); `sizes="100vw"`, `loading="eager"`, `fetchPriority="high"`, kein `preload` und kein `priority` (in Next 16 veraltet). `object-fit: cover`; Desktop `object-position: right center`, mobil `center bottom` mit Fläche `aspect-ratio: 15/26` (Klärung K-31). Qualität nur aus `images.qualities`.
- **Tokens:** H1 `--foreground` der dunklen Fläche (#F8FAFD), Lead `--foreground-muted` (#C5CFDB, 9,92:1), Hauptknopf `--primary` der dunklen Fläche (B #AFD5FE, A #EE8545, beide mit dunkler Schrift), Textlink `--foreground`, Pfeil `--primary`.
- **Zustände:** Bild lädt: der dunkle Grund `--background` steht sofort, Text ist ab dem ersten Bild lesbar; Platzhalter `placeholder="blur"` des statischen Imports. Bild fehlt: nur die dunkle Fläche, keine Ersatzgrafik.
- **Barrierefreiheit:** genau eine H1 je Seite; Alt-Text kurz zum Motiv und endet mit „(KI-generiert)“; das sichtbare Etikett trägt `aria-hidden="true"`, damit es nicht doppelt gelesen wird. Kontrastregel für das Foto: Dokument 06, Abschnitt 2.8. Genau ein LCP-Bild je Seite (EK-06).

## 7. Aufgaben-Kachel (überlappend)

Ersetzt: `src/components/hub/*` (IntentHub mit 15 Kacheln, HubKachel mit FachIcon und Lichthof, CodeMotiv); erst nach Eintrag D-HUB. Dateien: `src/components/start/aufgaben-kacheln.tsx` (neu), Daten `src/lib/start/aufgaben.ts` (Titel, Satz, Ziel, Bild-ID nach Dokument 12, Abschnitt 3.1). Bild-IDs: A01 bis A06 (Farbakzent nur A02).

- **Anatomie:** `<ul>` mit sechs `<li>`; je Kachel ein `<article>`: Bild oben links, Pfeil oben rechts, Titel (`h2`, enthält den Link), ein Satz, unten die Zeile „KI-generiert“. Keine eigene Sektionsüberschrift; die Reihe gehört zum Hero.
- **Maße Desktop:** Raster 6 × 181 px, Abstand 24 px, `margin-top: -112px`, darunter 56 px Abstand. Kachel 181 × mindestens 267 px, Innenabstand 24 / 20 / 22 px. Bild 112 × 112 px. Pfeil 16 px, 22 px von oben, 20 px von rechts. Titel `text-title` 20 / 26 px, 700, 4 px Abstand zum Satz. Satz `text-small` 15 / 22 px.
- **Maße Mobil:** 2 × 165 px, Abstand 12 px, drei Reihen, `margin-top: -56px`, kein Wischen. Kachel etwa 165 × 222 px, Bild 88 × 88 px, Titel 18 / 24 px. 768 bis 1023 px: 3 × 2.
- **Tokens:** Grund `--surface`, Rand 1 px `--border`, Radius `--radius-karte`, Schatten `--schatten-karte` (die einzige Stelle), Pfeil `--primary`, Titel `--foreground`, Satz und KI-Zeile `--foreground-muted` (6,97:1).
- **Bild:** `next/image` mit statischem Import, `sizes="(min-width: 1024px) 112px, 88px"`, `object-contain`, kein eigener Radius, `loading="lazy"` (LCP ist das Hero-Foto).
- **Zustände:** Hover: Rand `--accent`, Pfeil rückt 4 px (200 ms); kein Vergrößern, kein Schatten-Wechsel. Fokus: Ring um die ganze Kachel (`has-[:focus-visible]:ring-2`). Aktiv: Rand `--accent`. Bild fehlt: Kachel ohne Bild, Titel rückt nach oben; kein Ersatzbild.
- **Barrierefreiheit:** Der Link liegt im Titel; ein `::after` mit `inset: 0` macht die ganze Kachel klickbar, der Linkname ist der Titel allein. Das Bild liegt außerhalb des Links, sein Alt-Text endet mit „(KI-generiert)“; die sichtbare KI-Zeile ist `aria-hidden`. Liste mit sechs Einträgen wird als Liste angesagt.
- **S6-Abwägung:** Bildkacheln sind keine Icon-Karten; CODE vermerkt das im Slop-Audit (Festlegung 3).

## 8. Kategorie-Kachel

Ersetzt: Kachelraster mit Fach- und Bereichs-Icons auf Rubrik- und Kategorieseiten (`src/components/rubrik/*`, Einsatz prüfen, unsicher). Datei: `src/components/ui/kategorie-kachel.tsx` (neu), genutzt von Startseite (Dokument 08) und Kategorieseiten (Dokument 10). Bild-IDs: K01 bis K14 (Reihenfolge Dokument 12, Abschnitt 3.2); K15 bis K18 (Schlüsselart, 4:3); K19 bis K21 (Zylinderform, 4:3, „Symbolbild“).

- **Anatomie:** Fläche mit Bild oben mittig, Beschriftung linksbündig darunter, bei KI-Bild darunter die Zeile „KI-generiert“ (bei K19 bis K21 und in jedem Kaufweg „KI-generiert · Symbolbild“).
- **Maße:** Desktop 6 × 181 px, Abstand 24 px, Kachel etwa 181 × 251 px, Innenabstand 18 × 16 px, Bild 149 × 149 px. Mobil 2 × 165 px, Abstand 12 px, Bild 141 × 141 px. Format 4:3 (K15 bis K21): Bild in voller Innenbreite, Höhe 3/4.
- **Tokens:** Grund `--surface-muted`, kein Rand, kein Schatten, Radius `--radius-bild` (12 px wegen S5, Dokument 06, Abschnitt 5). Beschriftung 17 / 24 px, 700, `--foreground`.
- **Bild:** WebP mit Alpha (480 und 960 px); liegt nur ein weißer Grund vor, `mix-blend-mode: multiply` am Bild (Weiß wird zum Kachelgrau). `object-contain`, `sizes="(min-width: 1024px) 149px, 141px"`.
- **Zustände:** Hover: Grund `--secondary`, Beschriftung unterstrichen (120 ms). Fokus: Ring um die Kachel. Leere Kategorie: nach D-KATEGORIEN ausblenden oder mit Hinweis „Auf Anfrage“ zeigen (F-12-1); nie eine erfundene Artikelzahl.
- **Barrierefreiheit:** wie Abschnitt 7: Link in der Beschriftung mit `::after`, Bild außerhalb des Links mit Alt-Text samt „(KI-generiert)“, KI-Zeile `aria-hidden`. Ganze Kachel mindestens 165 × 200 px Trefferfläche.

## 9. Bildkarte 16:10 (klein und groß)

Ersetzt: `src/components/ui/card.tsx` mit `ImagePlaceholder` als Bild und Generator-Rückfall, wo Karten auf Werkzeuge oder Leistungen führen. Datei: `src/components/ui/bildkarte.tsx` (neu). Bild-IDs: C01 (groß), C02 bis C06 (klein); L30 bis L46 auf Leistungsseiten (Format 4:3).

**Klein**
- **Anatomie:** Bild randlos oben; darunter optional Kicker (Art der Karte), Titel `h3`, zwei bis drei Zeilen Text, am Fuß die Kartenaktion „… →“ (Abschnitt 5).
- **Maße:** 4 Spalten à 284 px (Bild 284 × 178 px) oder 3 Spalten à 387 px (Bild 387 × 242 px); Innenabstand 22 px; Titel `text-title`; Text 17 / 27 px; Aktion mit `mt-auto`. Mobil in der Wischleiste (Abschnitt 18) 293 px breit, Bild 293 × 183 px, Innenabstand 20 px.
- **Tokens:** Grund `--surface` auf einer Sektion `--surface-muted`, kein Rand, kein Schatten, Radius `--radius-karte`, `overflow: hidden`. Text `--foreground-muted`.

**Groß (Teilung)**
- **Anatomie:** Bild links, Text rechts: Kicker, H2, Text, Schrittpillen (Abschnitt 10), Hauptknopf.
- **Maße:** 1208 × 388 px, Bild 503 px breit (`object-cover`, `min-height: 380px`), Text mit Innenabstand 44 × 48 px; H2 `text-headline`, Text 17 px mit 20 px Abstand, Pillen 24 px Abstand. Mobil gestapelt: Bild oben 16:10 (342 × 214 px), Text mit 20 px Innenabstand, Knopf volle Breite.

**Beide:** Bild über den Bildrahmen (Abschnitt 20), `sizes` je Spaltenzahl (zum Beispiel `(min-width: 1024px) 284px, 293px`). KI-Etikett unten rechts im Bild. Zustände: Hover Aktion unterstrichen 2 px und Pfeil 4 px; kein Bildzoom; Fokus Ring um die Karte. Link in Titel oder Aktion mit `::after` über die Karte (nur ein Link je Karte).

## 10. Schrittpillen

Ersetzt: Abschnittsnummern und Fortschrittslinie in Abläufen (`.sm24-zaehlung`, `.sm24-nummer`; Ablaufgrafik `src/components/visual/generators/ablauf.tsx`, Einsatz prüfen, unsicher). Datei: `src/components/ui/schritt-pillen.tsx` (neu). Bild-IDs: keine.

- **Anatomie:** `<ol>` als Flex mit Umbruch; je Schritt eine Pille: Zahlkreis, dann Text.
- **Maße:** Pille 36 px hoch, Innenabstand 4 / 14 / 4 / 4 px, Abstand 8 px; Zahlkreis 28 px mit Ziffer 14 px, 600; Text 14 / 20 px, 600. Mobil gleich, Pillen brechen um.
- **Tokens:** Pille Rand 1 px `--border`, Grund `--surface`, Radius `rounded-full`; Zahlkreis `--primary` mit `--primary-foreground` (B 11,12:1, A 5,12:1; auf Dunkel heller Ton mit dunkler Ziffer); Text `--foreground`.
- **Zustände:** keine; die Pillen sind Information, nicht bedienbar.
- **Barrierefreiheit:** `<ol>` trägt die Reihenfolge; die sichtbare Ziffer ist `aria-hidden`, damit sie nicht doppelt angesagt wird. Inhalt nur aus dem tatsächlichen Ablauf (Dokument 10).

## 11. Produktkarte

Ersetzt: Artikelkacheln in `src/app/(site)/artikel/artikel-liste.tsx` und Kategorieseiten. Datei: `src/components/shop/produkt-karte.tsx` (neu). Bild-IDs: keine generierten; nur echte Produktfotos (E03, E04 und spätere Artikelbilder).

- **Nur echte Produkte:** Artikel mit `example: true` erscheinen nicht (Dokument 12). Kein generiertes Bild als Produktbild (Festlegung 20).
- **Anatomie und Reihenfolge:** Bildfläche; Hersteller als Text (sachlich, ohne Logo, Rote Linie R12); Titel (`h3`, Link); Artikelnummer; Preis mit Pflichtzusatz; Lieferangabe; Verfügbarkeit.
- **Maße:** Liste in `.shell-shop`: 4 Spalten (Desktop), 2 (768 bis 1279 px), 1 (mobil, 342 px). Karte Innenabstand 8 px um die Bildfläche, Inhalt 16 / 20 / 20 px. Bildfläche 1:1, Foto `object-contain` mit 16 px Rand. Hersteller 14 / 20 px, 500; Titel 18 / 28 px, 700; Artikelnummer 14 / 20 px in Mono (Kennung); Preis 24 / 32 px, 700, `tabular-nums` (mobil 20 / 28 px).
- **Tokens:** Karte `--surface-muted`, Radius `--radius-karte`, kein Rand, kein Schatten; Bildfläche `--surface` mit `--radius-bild`; Hersteller und Artikelnummer `--foreground-muted` (6,43:1 auf der Karte); Preis `--foreground`.
- **Preis:** Wert, Format und Pflichtzusatz kommen unverändert aus den Daten und der vorhandenen Preisformatierung des Shops; die Karte formatiert nichts neu (G9).
- **Liefer- und Verfügbarkeitsangabe** nur, wenn das Datenfeld belegt ist; sonst entfällt die Zeile (R4).
- **Zustände:** Hover Titel unterstrichen; Fokus Ring um die Karte (Link im Titel mit `::after`); Foto fehlt: Bildfläche mit Text „Foto folgt“ 14 px `--foreground-muted` (Entwurf, Freigabe Inhaber), kein Ersatzbild. Kein Warenkorbknopf in der Karte; der Kauf geschieht auf der Artikelseite (Dokument 10).

## 12. Statusabzeichen

Ersetzt: `src/components/ui/badge.tsx` (Töne bleiben; `primary` entfällt zugunsten `accent`, Radius heute `rounded-md`). Datei bleibt. Bild-IDs: keine.

- **Anatomie:** Glyphe 16 px und Text, nie Farbe allein (Muster P&M, Dokument 04).
- **Maße:** 28 px hoch, Innenabstand 4 × 10 px, Abstand Glyphe zu Text 6 px, Text 14 / 20 px, 500, Radius `--radius-feld`.
- **Tokens und Glyphen:** Erfolg `--success` auf `--success-soft` (5,46:1) mit `haken-kreis`; Warnung `--warning` auf `--warning-soft` (5,86:1) mit `warnung`; Fehler `--danger` auf `--danger-soft` (6,17:1) mit `kreuz`; Hinweis `--info` auf `--info-soft` mit `info`; neutral `--foreground-muted` auf `--secondary`.
- **Nur belegte Zustände:** Jeder Text kommt aus einem Datenfeld (zum Beispiel Lieferstatus des Artikels, Status einer Anfrage). Keine Abzeichen wie „Bestseller“, „Beliebt“, „Nur noch 3“ ohne Beleg (R4, R5).
- **Barrierefreiheit:** statische Abzeichen sind Text; nur sich ändernde Zustände (Warenkorb, Upload, Formularversand) stehen in `role="status"`.

## 13. Dunkles Band

Ersetzt: `Section tone="ink"` und `Card variant="ink"` mit `.buehne` (`section.tsx`, `card.tsx`). Datei: `src/components/layout/band-dunkel.tsx` (neu). Bild: E02 (echt, nur mit Einwilligung) oder B02 nach Freigabe (F-15-7); sonst ohne Bild.

- **Anatomie:** `.flaeche-dunkel` in voller Breite; in `.shell` links Text (H2, Lead, Aktionszeile, Erreichbarkeit), rechts Bild.
- **Maße:** Desktop Innenabstand 88 px oben, 64 px unten; Text 465 px, Bild 695 px (16:9, Radius `--radius-bild`), Abstand 48 px. H2 `text-headline`; Lead 32 px Abstand zur Aktionszeile. Mobil 48 / 48 px, gestapelt: Text, Knöpfe untereinander, Bild.
- **Tokens:** H2 `--foreground` (15,01:1), Lead und Erreichbarkeit `--foreground-muted` (9,92:1), Hauptknopf `--primary` der dunklen Fläche, Kontur-Knopf mit Rand `--border-strong`.
- **Inhalt:** Hauptknopf „Anrufen“ als `tel:`-Link mit der Nummer aus den Einstellungen, Kontur-Knopf zur Terminanfrage, darunter die drei Erreichbarkeitszeilen im Wortlaut (`content/settings.json:95-99`) mit Glyphe `uhr` 16 px. Keine Öffnungszeiten, kein Teamfoto ohne echtes Foto.
- **Regel:** höchstens einmal je Seite.

## 14. Bild mit versetzter Fläche (Burg-Muster)

Vorgabe: **wird nicht gebaut**, solange F-05-2 nicht mit Ja beantwortet ist (Dokument 05, BW-5). Gilt Ja: Variante `versatz` des Bildrahmens (Abschnitt 20), nur auf der Startseite, höchstens einmal. Bild-ID: B01.

- **Maße:** Foto 4:3 mit `--radius-bild`; dahinter eine Fläche ohne Radius in `--surface-ink`, 87 % der Bildbreite, 125 % der Bildhöhe, 13 % nach außen versetzt (gemessen bei Burg-Wächter: Foto 530 px, Fläche 460 × 660 px, Überstand 65 px oben und unten, 69 px außen). Mobil 12 px Versatz nach außen und unten.
- **Umsetzung:** `::before` am Rahmen, kein eigenes Element, kein Schatten.
- **Ohne Ja:** Bild-Text-Wechsel nach Dokument 05 (BW-6): Foto mit `--radius-bild` neben H2, zwei bis drei Sätzen und einem Knopf.

## 15. Ratgeber-Karte

Ersetzt: Karten der Ratgeberliste und der Ratgeber-Teaser mit Generator- oder Platzhalterbild (`src/app/(site)/ratgeber/*`, `ratgeber/[slug]/page.tsx` mit Profillinie). Datei: Variante `ratgeber` von `bildkarte.tsx` (Abschnitt 9). Bild-IDs: R01 bis R18 (Startseite R01 bis R04).

- **Anatomie:** Bild 16:10 randlos oben; Kicker als Themenzeile (Abschnitt 17 und Dokument 06, Abschnitt 3); Titel `h3` höchstens zwei Zeilen; Text zwei Zeilen; „Weiterlesen →“ (Entwurf, Freigabe Inhaber) am Fuß.
- **Maße:** 3 Spalten à 387 px (Bild 387 × 242 px) oder 4 à 284 px; Innenabstand 22 px; Text 17 / 27 px, 18 px Abstand zur Aktion. Mobil Wischleiste 293 px, Bild 293 × 183 px.
- **Tokens:** wie Bildkarte klein. Kicker als Themenzeile `--accent`, 14 px / 600, normale Schreibung, keine Versalien mit Laufweite (ohne Antwort auf F-06-2; Klärung K-11, Dokument 20).
- **Zustände und Barrierefreiheit:** wie Abschnitt 9. Der Titel ist der Linkname; kein zusätzlicher „Weiterlesen“-Link mit gleichem Ziel im Tabulatorweg (die Aktion ist Teil desselben Links oder `aria-hidden`).

## 16. FAQ-Akkordeon

Ersetzt: Aussehen von `src/components/ui/accordion.tsx` (`divide-y`, `rounded-lg`). Datei bleibt; Semantik des Bestands bleibt. Bild-IDs: keine.

- **Anatomie:** Liste von Fragen; je Frage eine Schaltfläche über die ganze Zeile mit Fragetext links und Plus-Kreis rechts; darunter die Antwort.
- **Maße:** Frage 17 / 24 px, 700, Innenabstand 22 / 56 / 22 / 0 px (Desktop), 18 / 52 / 18 / 0 px (mobil), Zeile mindestens 48 px. Plus-Kreis 32 px, Glyphe `plus` 20 px (offen `minus`), rechts mittig. Antwort 17 / 27 px, Abstand unten 22 px, höchstens 68 Zeichen breit. Keine Trennlinien, kein Kasten; die Fragen sind durch den Abstand getrennt.
- **Tokens:** Frage `--foreground`; Plus-Kreis Grund `--accent-soft`, Glyphe `--accent`; Antwort `--foreground`.
- **Zustände:** Hover Fragetext unterstrichen; Fokus Ring um die Zeile; offen: Glyphe `minus`, Antwort sichtbar; Öffnen 200 ms Höhe, ruhig sofort.
- **Barrierefreiheit:** Frage als `<h3>` mit `<button aria-expanded aria-controls>`; Antwortbereich mit `id`. Strukturdaten `FAQPage` nur für sichtbare Fragen (R8, Bestand).
- **Kontaktkasten links (Startseite):** `--surface-muted`, Radius `--radius-karte`, Innenabstand 20 px, Glyphe `telefon`, Kernaussage im Wortlaut der Einstellungen und Telefonlink. Keine Porträts.

## 17. Sektionskopf

Ersetzt: `SectionHeading` in `src/components/layout/section.tsx` (Props `eyebrow` als Mono-Augenbraue, `nummer`, `profillinie`). Datei bleibt; `nummer` und `profillinie` entfallen, `eyebrow` wird `kicker` (optional). Bild-IDs: keine.

- **Anatomie:** links H2 und Unterzeile, ohne Kicker (Klärung K-11, Dokument 20); rechts der Sektionslink „Alle … →“.
- **Maße Desktop:** Raster mit linker Spalte bis 797 px und rechter Spalte 387 px, Link unten bündig. Kicker zu H2 8 px (nur nach anderer Antwort auf F-06-2), H2 zu Unterzeile 12 px, Kopf zu Inhalt 32 px. H2 `text-headline`, Unterzeile `text-lead` `--foreground-muted`.
- **Mobil:** nur linke Spalte; der Link steht **unter** dem Inhalt der Sektion. Umsetzung: `Section` nimmt den Link als Prop und rendert ihn oben mit `hidden md:flex` und unten mit `md:hidden`; durch `display: none` wird er nie doppelt angesagt.
- **Tokens:** Sektionslink 18 / 28 px, 500, `--foreground`, unterstrichen, Pfeil `--primary` (Abschnitt 5).
- **Regel:** Sektionsköpfe ohne Kicker; Kicker nur als Themenzeile auf Karten (F-06-2; Klärung K-11, Dokument 20). Keine Nummer, keine Linie, kein Symbol.

## 18. Wischleiste mit Anschnitt

Ersetzt: neu. Datei: `src/components/ui/wischleiste.tsx` (neu). Bild-IDs: über die enthaltenen Karten (C02 bis C05, R01 bis R04).

- **Einsatz:** nur unter 768 px; ab 768 px wird dieselbe Liste als Raster gezeigt (gleiches HTML, R1).
- **Maße:** volle Fensterbreite, `padding-inline: 24px`, Karten 293 px, Abstand 24 px; die nächste Karte ist rechts mit etwa 49 px angeschnitten. `overflow-x: auto`, `scroll-snap-type: x mandatory`, `scroll-padding-inline: 24px`, Karten `scroll-snap-align: start`. Bildlaufleiste ausgeblendet.
- **Zustände:** Fokus auf der Leiste: Ring um die Leiste; Fokus auf einer Karte scrollt sie in Sicht (Browser-Standard). Ruhiger Modus: `scroll-behavior: auto`.
- **Barrierefreiheit:** `<div role="region" aria-labelledby="<id der H2>" tabindex="0">` mit `<ul>` darin, per Pfeiltasten scrollbar; jede Karte ist als Link fokussierbar; der Link „Alle … →“ darunter ist der zweite Weg. Keine Punkte, keine Pfeile, kein automatisches Weiterlaufen.

## 19. KI-Kennzeichnung

Ersetzt: neu. Datei: `src/components/ui/ki-hinweis.tsx` (neu), genutzt vom Bildrahmen (Abschnitt 20). Bild-IDs: jedes generierte Bild (H, A, K, F, L, C, R, B); nie an Echtfotos E01 bis E08.

- **Text:** genau „KI-generiert“; in Kaufwegen „KI-generiert · Symbolbild“ (Klärung K-09, Dokument 20; Kaufweg nach Dokument 05, Abschnitt 4.5 c), etwa bei den Formbildern K19 bis K21 und bei K07 im Warenkorb. Nie „nicht KI-generiert“ oder Ähnliches.
- **Form a, Etikett im Bild** (nur wenn das Bild mit mindestens 240 px Breite und mindestens 160 px Höhe dargestellt wird; Klärung K-09, Dokument 20): `position: absolute`, unten rechts, 8 px vom Rand; Grund `--plakette`, Text `--surface-ink` (15,67:1), 14 / 20 px, 500, Innenabstand 4 × 8 px, Radius `--radius-feld`, 100 % deckend, kein `opacity`, kein `backdrop-filter`.
- **Form b, Textzeile** (alle kleineren Darstellungen, also unter 240 px Breite oder unter 160 px Höhe: Aufgaben-Kachel, Kategorie-Kachel, Fahrzeugklasse; echter Text): Zeile im Kachelfuß, 14 / 20 px, `--foreground-muted` (6,97:1 auf Weiß, 6,43:1 auf `--surface-muted`).
- **Hero:** Etikett rechts in der Flucht von `.shell`, 128 px über der Unterkante (Desktop: 112 px Überlappung plus 16 px), mobil 72 px (56 plus 16), damit keine Kachel es verdeckt.
- **Steuerung:** Feld `kiGeneriert` je Bild: für statische Bilder im Bildverzeichnis unter `src/bilder/` (Aufbau nach Dokument 17), für Payload-Medien als zusätzliches Feld mit JSON-Rückfall (G6). Ist `kiGeneriert` wahr, erscheinen Etikett oder Zeile und der Alt-Text endet mit „(KI-generiert)“; in Kaufwegen (Feld `symbolbild`) mit „(KI-generiert, Symbolbild)“, das Etikett lautet dann „KI-generiert · Symbolbild“ (Klärung K-09). Dieser Abschnitt ist für die Gestaltung des Etiketts maßgeblich (Dokumente 05, 06, 08 verweisen hierher).
- **Barrierefreiheit:** Der Alt-Text trägt die Kennzeichnung; das sichtbare Etikett ist `aria-hidden="true"`. Mindestschrift 14 px (`schriftstufen.test.ts`). Test `ki-hinweis.test.tsx`: Etikett und Alt-Endung bei `kiGeneriert`, keins bei Echtfoto, Schrift 14 px, Kontrast.

## 20. Bildrahmen mit Vorrang

Ersetzt: die Rangfolge Foto, Generator, FachIcon in `src/components/ui/image-placeholder.tsx`, `bild-flaeche.tsx` und `kopf-bildstelle.tsx`. Datei: `src/components/ui/bildrahmen.tsx` (neu); die drei alten Dateien entfallen, wenn keine Fundstelle mehr übrig ist. Bild-IDs: alle Bildstellen.

- **Vorrang:** (1) Echtfoto aus Payload-Medien bzw. Bildstelle; (2) generiertes Bild als statischer Import aus `src/bilder/<ordner>/sm24-<id>-<slug>.webp`; (3) Funktionszeichnung nur, wenn die Stelle eine Funktion hat (Maß A/B, Code-Fundstelle, Schließplan; Dokument 06, Abschnitt 11); (4) nichts: Der Rahmen gibt `null` zurück und die Komponente darum zeigt ihre Fassung ohne Bild. Nie FachIcon, BereichIcon oder eine Platzhaltergrafik als Rückfall.
- **Schnittstelle:** `bildId`, `ratio` (`'16/10' | '4/3' | '3/2' | '16/9' | '1/1' | '21/9' | '8/3' | '15/26'`; neu sind `8/3`, `16/10` und `15/26`, Klärung K-32), `sizes` (Pflicht), `lcp?` (dann `loading="eager"` und `fetchPriority="high"`, sonst `lazy`), `einpassen` (`cover` für Szenen, `contain` für Freisteller), `radius` (`bild` oder `keiner`, in Karten `keiner`).
- **Tokens:** Grund während des Ladens `--surface-muted` bzw. `placeholder="blur"` beim statischen Import; Radius `--radius-bild` für freistehende Bilder.
- **Zustände:** laden wie oben; Fehler: Echtfoto nicht erreichbar → nächster Rang; generiertes Bild fehlt im Build → Build bricht (statischer Import), damit nie eine leere Bildstelle ausgeliefert wird.
- **Test `bildrahmen.test.tsx`:** Vorrang je Fall, kein Import von FachIcon oder ImagePlaceholder, `sizes` immer gesetzt, höchstens ein `fetchPriority="high"` je Seite, KI-Hinweis nach Abschnitt 19.

## 21. Formularfelder und Hinweiskasten

Ersetzt: Aussehen von `src/components/forms/controls.tsx` (`rounded-lg border bg-surface px-3.5 py-3 text-eingabe`), `field.tsx`, `option-card.tsx`, `src/components/ui/alert.tsx`. Dateien bleiben; Verhalten, Prüfungen und Texte bleiben. Bild-IDs: keine.

- **Textfeld, Auswahl:** 48 px hoch, Innenabstand 12 × 14 px, Schrift 17 px (`text-eingabe`), Rand 1 px `--input` (3,64:1), Radius `--radius-feld`, Grund `--surface`. Auswahlfeld mit Glyphe `winkel-unten` 20 px rechts. Label darüber 15 / 22 px, 600, `--foreground`, 8 px Abstand; Hilfetext 15 / 22 px `--foreground-muted`. Mono nur in Code-, HSN- und TSN-Feldern.
- **Zustände:** Hover Rand `--foreground-muted`; Fokus Rand `--ring` plus Ring; Fehler: Rand 2 px `--danger`, darunter Text in `--danger` mit Glyphe `warnung` 16 px, `role="alert"` (Bestand), `aria-invalid`, `aria-describedby`; deaktiviert nach Abschnitt 0; nur lesen ohne Rand.
- **Kontrollkästchen, Optionsfeld:** 24 px sichtbar in 44 px Trefferfläche, gewählt `--accent` (nicht Handlungsfarbe).
- **Option-Karte:** Rand 1 px `--input`, Radius `--radius-feld`, mindestens 56 px hoch; gewählt Rand 2 px `--accent`, Grund `--accent-soft`, Glyphe `haken-kreis`. Radiogruppe wie Bestand.
- **Hinweisleiste mit Knopf (Messhilfe, Dokument 03, Abschnitt 4.9):** Fläche `--surface` auf `--surface-muted`, Radius `--radius-karte`, Innenabstand 20 × 24 px; links Glyphe `lineal` 24 px `--accent` auf einer Fläche 48 × 48 px `--accent-soft` mit `--radius-feld`; Titel 17 / 24 px, 700, Satz 17 px; rechts Kontur-Knopf 48 px. Mobil gestapelt, Knopf volle Breite.
- **Hinweiskasten Berechtigungsnachweis (Rote Linie R13):** Grund `--surface-muted`, links Balken 4 px `--accent`, Radius `--radius-feld`, Innenabstand 16 × 20 px; Glyphe `info` 20 px `--accent`; Titel 17 / 24 px, 700; Text 17 / 27 px. Inhalt ist der vorhandene Nachweistext der Seite, unverändert (Ausweis und Fahrzeugschein, bei fremdem Halter Vollmacht; Sicherungskarte bei Schließanlagen und Nachbestellung). Er steht in jedem Schlüsselweg vor der Auswahl. Variante `nachweis` von `alert.tsx`.

## 22. Fahrzeugauswahl-Kacheln

Verbindlich ist Dokument 18, Abschnitt 7 (Ablauf, Suche, Klickpfad, Zustände, Kundentexte). Hier nur das Aussehen. Ersetzt: Darstellung in `src/components/autoschluessel/fahrzeug-suche.tsx` und `schluesselarten-reihe.tsx`. Neue Datei für den Einstieg: `src/components/autoschluessel/fahrzeugklassen.tsx`. Bild-IDs: F01 bis F06 (Fahrzeugart), K15 bis K18 (Schlüsselart).

- **Fahrzeugart:** Kachel wie Kategorie-Kachel (Abschnitt 8) mit Bild 4:3; Desktop 6 Spalten, mobil 2; Beschriftung 17 px, 600; KI-Zeile darunter (Bild unter 240 px breit, Klärung K-09). Ganze Kachel ist der Link.
- **Schlüsselart im Ablauf:** Option-Karte (Abschnitt 21) mit Bild 4:3 oben, Radiogruppe; gewählt Rand 2 px `--accent`.
- **Marken- und Baujahrknöpfe:** reine Textkacheln, 52 px hoch, Rand 1 px `--input`, Radius `--radius-feld`, Text 17 px, 600; gewählt wie Option-Karte.
- **Tokens:** Kacheln `--surface-muted` mit `--radius-bild` (S5); Bilder mit Alpha oder `multiply`.

## 23. Brotkrumen

Ersetzt: Aussehen von `src/components/layout/breadcrumbs.tsx` (Struktur bleibt: `nav aria-label="Brotkrumennavigation"`, `aria-current`). Bild-IDs: keine.

- **Maße:** 15 / 22 px (`text-small`), Abstand oben und unten 16 px; Trenner Glyphe `winkel-rechts` 16 px; Links mit `min-h-[44px] inline-flex items-center`. Mobil gleicher Pfad, darf umbrechen.
- **Tokens:** Links `--foreground-muted`, Hover unterstrichen und `--foreground`; aktuelles Glied `--foreground`, 600, kein Link; Trenner `--foreground-subtle`.
- **Barrierefreiheit:** Liste `<ol>`, Trenner `aria-hidden`, aktuelles Glied `aria-current="page"`. Strukturdaten `BreadcrumbList` decken genau den sichtbaren Pfad (R8).

## 24. Fuß

Ersetzt: Aussehen von `src/components/layout/site-footer.tsx` (Profillinie, Schriftfeld mit Mono-Feldtiteln, Mono-Zeile unten). Datei bleibt. Inhalt, Reihenfolge der Pflichtangaben, Anschrift (`anbieterZeilen`, `kontakt`), Erreichbarkeit, Links und der Widerrufsbutton (`WIDERRUF_BUTTON`: Wortlaut „Vertrag widerrufen“, Ziel und Hervorhebung) bleiben unverändert (G9). Bild-IDs: keine.

- **Anatomie:** ruhige Fläche ohne Verlauf; oben Linie `--border`. Vier Spalten: Werkstatt und Kontakt (Wortmarke, Anschrift, Telefon, Erreichbarkeit im Wortlaut), Leistungen, Service, Rechtliches. Darunter Zeile mit ©, Bewegungsschalter und dem Satz zu Umsatzsteuer und Versandkosten (Wortlaut unverändert).
- **Maße:** Desktop `.shell`, Innenabstand 56 px oben, 32 px unten, Spaltenabstand 24 px. Spaltentitel 15 / 22 px, 700, normale Schreibung (keine Versalien, kein Mono). Links 15 / 22 px, Zeilenhöhe mindestens 32 px am Desktop, 44 px mobil. Mobil gestapelt, Spalten 2 bis 4 als Akkordeon nach Abschnitt 16 (Dokument 11 entscheidet), Kontakt immer offen.
- **Tokens:** Grund `--surface-sunken` (Klasse `bg-surface-sunken pb-safe-nav` bleibt, `area-theme.test.ts:240`), Text `--foreground-muted` (5,93:1), Titel `--foreground`, Wortmarke mit `text-wortmarke` und `text-wortmarke-24`. Telefonnummer in Plex Sans mit `tabular-nums` statt Mono; die untere Zeile in Plex Sans statt Mono.
- **Zustände:** Links Hover unterstrichen; Fokus Ring.
- **Barrierefreiheit:** `<footer>` als Landmarke, Spalten als `<nav aria-label="…">` mit Listen.

## 25. Mobile Aktionsleiste (D-LEISTE)

Ersetzt: Aussehen von `src/components/layout/mobile-action-bar.tsx` (heute vier Einträge: „Autoschlüssel“, „Nach Code“, „Termin anfragen“ zu `/autoschluessel/anfrage`, „Anrufen“ bzw. „Service“; ausgeblendet in Anfrage, Konfigurator, Sicherheitscheck, Kasse, Admin). Bild-IDs: keine.

- **Empfehlung: verschlanken** auf zwei Einträge in einer Zeile: links „Anrufen“ (Kontur-Knopf, `tel:` aus den Einstellungen; ohne Nummer „Service“), rechts „Termin anfragen“ (Hauptknopf, Ziel wie heute). Begründung: (1) „Autoschlüssel“ und „Nach Code“ stehen künftig als Kacheln im ersten Bildschirm, im Menü und in der Suche; doppelt machen sie die Seite unruhig. (2) Anrufen und Termin braucht man jederzeit, auch wenn der Kopf weggescrollt ist. (3) Zwei große Knöpfe trifft der Daumen sicherer als vier Symbole.
- **Maße:** 64 px hoch plus Sicherheitsabstand unten (`pb-safe-area`), Innenabstand 8 × 24 px, zwei Knöpfe je 48 px hoch mit 12 px Abstand. Die Seite bekommt unten einen Abstand in Leistenhöhe (Bestand `pb-safe-nav`).
- **Tokens:** Grund `--surface`, Linie oben `--border`, Knöpfe nach Abschnitt 5.
- **Regeln:** nur unter 768 px; ausgeblendet in den heutigen Abläufen und solange auf Artikelseiten die Kaufleiste steht (Dokument 10). Kein Schatten, kein Einblenden beim Scrollen.
- **Entscheidung beim Inhaber (F-07-2).** Ohne Antwort bleibt die Leiste mit den heutigen vier Einträgen und bekommt nur das neue Aussehen (Plex Sans statt Mono, Tokens).

---

## 26. Offene Fragen an den Inhaber

| ID | Frage | Empfehlung | Folge ohne Antwort |
|---|---|---|---|
| F-07-1 | D-NAV: Steht am Desktop zusätzlich zum Menüknopf eine sichtbare Zeile mit den Hauptbereichen? (Bezug F-03-1) | nein, nur Menüknopf, Suche und drei Symbole wie sicher24, weil „aufgeräumt“ das Ziel ist | keine Navigationszeile; Abschnitt 2 gilt |
| F-07-2 | D-LEISTE: Mobile Aktionsleiste auf „Anrufen“ und „Termin anfragen“ verschlanken (Abschnitt 25)? | ja, aus den drei Gründen in Abschnitt 25 | Leiste bleibt mit vier Einträgen, nur neues Aussehen |
| F-07-3 | Die neue Seitensuche (Abschnitt 4) ist eine neue Funktion mit Ergebnisseite `/suche` (nicht in Suchmaschinen). Einverstanden? (Bezug F-03-5) | ja, sie trägt zusammen mit Menü und Kacheln die Aufgabe des bisherigen Überblicks | Suchfeld wird gebaut, Ergebnisseite bleibt in der Vorschau, bis Sie zustimmen; ohne Zustimmung steht im Kopf stattdessen ein Knopf „Code oder Fahrzeug suchen“ zu den vorhandenen Suchen |
| F-07-4 | Versetzte dunkle Fläche hinter einem Foto (Abschnitt 14, Bezug F-05-2)? | nein, reines Gestaltungselement | wird nicht gebaut |
| F-07-5 | D-KACHELSTIL: Aufgaben-Kacheln (Abschnitt 7) als feine Zeichnung wie sicher24 oder als fotorealistisches Render? (Bezug F-01-2) | an den Musterbildern A01 und A02 entscheiden; Zeichnung als Vorgabe | Zeichnung (STIL-A-ZEICHNUNG) |
| F-07-6 | Kategorie- und Fahrzeugklassen-Kacheln mit 12 px statt 16 px Eckenradius (Dokument 06, Abschnitt 5), damit nicht fast die Hälfte aller Flächen dieselbe Rundung hat? | ja, kaum sichtbar, hält die Anti-Slop-Regel | 12 px |

## 27. Prüfliste

- [ ] Nur Tokens aus Dokument 06; nichts unter 14 px; Mono nur für Codes, Artikelnummern, Maße.
- [ ] Alle Zustände gebaut, bei 390 und 1440 px geprüft; deaktiviert nie nur über Deckkraft; Trefferflächen mindestens 44 px, Hauptaktionen 48 px.
- [ ] Kopf: Desktop nicht fixiert (96 px); mobil zwei Symbole, Suchzeile nach dem Kopf, weg beim Herunterscrollen, kompakt ohne Höhenwechsel beim Hochscrollen, ruhig ohne Gleiten; Topbar Desktop 36 px, mobil 44 px; Fokus nie verdeckt; Wortmarke unverändert.
- [ ] Erreichbarkeit in Topbar, Menü, Band und Fuß nur im Wortlaut der Einstellungen.
- [ ] Menü als Dialog mit Fokusfalle und Escape, mobil als eigener Vollbild-Dialog, ohne Icons, ohne Rolle `menu`.
- [ ] Suche ohne JavaScript nutzbar; Combobox per Tastatur; Index lädt erst beim Fokus.
- [ ] Hero mit einem LCP-Bild (`eager`, `fetchPriority="high"`, Art Direction), ein Hauptknopf plus Textlink, kein Verlauf.
- [ ] Sechs Aufgaben-Kacheln, ganze Kachel ein Link; Hub erst nach D-HUB entfernt.
- [ ] Nur echte Kategorien, Produkte, Fotos, Preise und Zustände aus Daten.
- [ ] Höchstens ein dunkles Band je Seite; versetzte Fläche nur nach F-05-2 = Ja.
- [ ] Wischleiste nur mobil, Region mit Namen, kein Auto-Lauf, „Alle … →“ darunter.
- [ ] KI-Kennzeichnung an jedem generierten Bild, nie an Echtfotos; Alt-Text endet mit „(KI-generiert)“.
- [ ] Bildrahmen ohne dekorativen Rückfall; alte Platzhalter ohne Fundstelle.
- [ ] Nachweiskasten in jedem Schlüsselweg vor der Auswahl (Rote Linie R13).
- [ ] Fuß: Inhalt und Widerrufsbutton unverändert; kein Verlauf, keine Profillinie, kein Mono.
- [ ] Aktionsleiste nach D-LEISTE; Seite unten nicht verdeckt.
- [ ] Testdatei je neuer Komponente; Slop-Audit mit S5- und S6-Abwägung.
