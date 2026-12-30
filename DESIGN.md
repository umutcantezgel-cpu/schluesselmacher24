# DESIGN – SCHLÜSSELMACHER24
Leitidee: **Präzision, die man sieht.** Die Seite arbeitet wie eine technische Zeichnung. Feine Linien zeichnen
Schlüsselprofile, Maße und Abläufe nach, und echte Werkstattfotos zeigen, dass die Arbeit wirklich gemacht wird.
Markenblau trägt Vertrauen, ein scharfes Signal-Orange markiert die eine Handlung je Bereich. Gewählt ist diese
Richtung, weil ein Fachbetrieb für Schlüssel und Zylinder mit Genauigkeit überzeugt, nicht mit Effekten. Die
Referenzen unten zeigen, dass Ruhe, Linie und gezielte Bewegung die stärksten Noten bekommen.

Quelle der Werte: `src/app/(site)/globals.css` (`:root`), `tailwind.config.ts`, `src/lib/visual/area-theme.ts`.
Bei Abweichung gilt der Code; diese Datei beschreibt die Regeln.

## Farben
OKLCH-Werte in `globals.css`, Hex ungefähr. Farbvariante A ist aktiv (`FARBVARIANTE`).
- `--background` / `--surface` #FFFFFF: Seitengrund ist **reines Weiß**, nie Creme.
- `--surface-muted` #F4F6F8 · `--surface-sunken` #EBEDF0 · `--border` #E3E5E9: Tiefe entsteht aus Flächenstufen
  und Haarlinien, nicht aus Schatten. Ein Kasten in `surface-muted` liegt auf grauer Fläche weiß, sonst wäre er
  unsichtbar und sein Innenabstand sähe wie ein verrutschter Rand aus.
- `--foreground` #192133 · `--foreground-muted` #4F5A6D: Text.
- `--accent` #123780 (Markenblau 262°): Links, Auswahl, Linienzeichnungen, Wortmarke.
- `--primary` #C04606, Hover #A33901: **Signal-Orange** für genau einen Hauptknopf je Gruppe. Weiße Schrift erreicht
  AA, der Test `area-theme.test.ts` prüft das.
- `--surface-ink` #1A2338: dunkles Band (`Section tone="ink"`, `.flaeche-dunkel`) für Signaturmomente. Auf Dunkel
  wird Orange #EE8545 und Blau hell.
- `--ring` #3672E9: Fokusring, 2 px mit 2 px Abstand, auf jeder bedienbaren Fläche.
- Bereichsfarben (`[data-area]`, `area-theme.ts`) färben nur Linie, Glyphe und Fläche eines Bereichs, nie Text.

## Schrift
- IBM Plex Sans (variabel, lokal) für alles; IBM Plex Mono nur für Werte, die man abliest, etwa Schlüsselnummer,
  FIN, Maße in Tabellen und Codes. Mono ist **nie** Etikett oder Kicker.
- Skala (Tailwind `fontSize`): display 38→64 · seitentitel 32→48 · headline 28→38 · title 18→20 · lead 18→20 ·
  body 17→18 · small 15 · caption 14 (Untergrenze).
- Überschriften 700 mit enger Laufweite (−0,02 em), Text 400, Links 500, Knöpfe 600. Keine Kursiven in
  Überschriften.
- Trennung: am Telefon trennen Überschriften nur Wörter ab 14 Zeichen (`hyphenate-limit-chars: 14 5 5`, kein
  „mecha-nischer“); Fließtext erst ab 10 Zeichen mit je 4 (kein „Zy-linder“). Schmale Kacheltitel trennen an der
  Wortfuge: `mitWortfugen()` setzt weiche Trennstriche vor bekannte Grundwörter („Mehrfach-verriegelungen“,
  „Auto-schlüssel“, „Schließ-anlage“, „Elektro-nische“), sonst `hyphenate-limit-chars: 12 5 7`; nie ein Umbruch
  mitten im Wort ohne Strich („Autoschlüss|el“), auch nicht bei 360 px. Seitentitel bekommen die Wortfugen nur in Wörtern ab 16 Zeichen und nur am
  Telefon, die Einleitung im Seitenkopf trennt am Telefon wie Fließtext; Verweise im Fließtext trennen nie
  („Kontaktformular“ bleibt ganz); Markennamen mit Bindestrich halten in Überschriften mit Wortverbinder (U+2060)
  zusammen („Mercedes-Benz“). Werte in Kennzahlen-Tafeln stehen unten bündig. Zahl und Einheit hängen mit
  geschütztem Leerzeichen zusammen („19&nbsp;%“, „7&nbsp;Tage“), Normbezeichnungen ebenso („DIN&nbsp;EN&nbsp;13637“,
  `normenZusammen()`), in Produkttiteln auch Typnummern („WS&nbsp;22“, `typenZusammen()`). Absätze und Listenpunkte enden nie mit einem
  Einzelwort (`text-wrap: pretty`). Der Pfeil eines Textlinks („… →“, `PfeilLink`) folgt dem letzten Wort im
  Textfluss, auch wenn der Link umbricht; er steht nie allein in einer Zeile und nie abgesetzt am rechten Rand.
  Marken- und Modellnamen mit Bindestrich halten in Überschriften zusammen (`namenZusammen()`: „Mercedes-Benz“,
  „A-Klasse“).

## Raster, Abstände, Radien
- Shell 1280 px (Shop 1440 px), Rand 28 px (`--rand-seite`, Tailwind `px-rand`; Randläufer wie Wischleisten mit
  `-mx-rand px-rand`); Abschnitte `--space-section` 78→110 px oben, 48→68 px unten,
  dichte Abschnitte 42→68 px (A-197, Reihe des Goldenen Schnitts); Kacheln am Telefon `gap-kachel`
  (18 px), ebenso Karten in Wischleisten; ab lg meist `gap-6`. Mobil mehr Luft (A-171, A-174).
- Abstandsstufen 4/8/16/24/32/48; Kopf zu Inhalt 32 px; Textbreite höchstens 68ch. Steht der Sektionskopf in
  einer Rasterzelle (Kopf links, Inhalt rechts ab 1024 px), gilt am Telefon nur der Rasterabstand, nie beide.
  Absatz nach einer Liste 16 px wie zwischen Absätzen.
- Radien: Karte 16 · Bild 12 · Knopf 10 · Feld 8. Keine Pillenknöpfe; `rounded-full` nur für Zahlkreise, Symbolkreise
  und Fortschritt.
- Zielgrößen mindestens 44 px (`touch`), am Telefon Eingaben 16 px.
- Kompositionen wechseln je Abschnittsart: Text mit Bild versetzt, Schritte als Linie, Tabellen, dunkles Band.
  Gleichförmige Raster aus Icon, Titel und Text sind keine Standardlösung.

## Bildsprache
- Echte Werkstatt- und Produktfotos aus dem Register (`content/bilder`, Bildstellen); generierte Bilder nur, wenn
  sie geprüft und als Symbolbild erkennbar sind.
- Technische Zeichnungen aus den Generatoren (`src/components/visual/generators`): Schlüsselprofil, Schließplan,
  Zylinder mit Maßen. Strich 1,75 px (`--icon-strich`), Blau auf Weiß.
- Herstellerlogos nur auf der weißen Plakette, sachlich, ohne Bezug auf Partnerstatus.
- Feste Seitenverhältnisse (4/3, 3/2, 16/10, 21/9), moderne Formate, nie Layoutverschiebung.
- Bildstellen, die nur ein Foto des Inhabers füllen kann (Eingang, Anfahrt), entfallen ohne Foto ganz; kein leerer
  Rahmen an ihrer Stelle.
- Motivbilder (`src/components/ui/motivbild.tsx`, Liste `src/bilder/motive.ts`): 4:3, Unterschrift mit
  „· Symbolbild“, Alt-Text und ImageObject aus derselben Quelle. `breit` bis 32 rem unter dem Text, `seitlich`
  14 rem neben einem Lexikon- oder Normeintrag (am Telefon darunter), `kachel` in der Motivreihe mit drei Spalten, ab vier
  Motiven vier. Ein Motiv steht hinter Formular, Werkzeug und Kaufweg, nie davor; je Seite ohne Anker höchstens zwei.
- Plätze des Medien-Pakets (`src/bilder/medienstellen.ts`, `ui/medienbild.tsx`): Bis zur Lieferung zeigt ein Platz das
  vorhandene Bild oder die Zeichnung im selben Seitenverhältnis, danach das neue Bild mit der Zeile „Symbolbild“; ohne
  beides entfällt er. Nie ein leerer Rahmen, nie das Wort „Platzhalter“.

## Bewegung
- Dauern 120/200/300/400/600/900 ms; Kurven standard `cubic-bezier(0.2,0,0,1)`, enter `(0.16,1,0.3,1)`,
  draw `(0.65,0,0.35,1)`.
- **Ladebewegung (eine, inszeniert):** Im ersten Bildschirm der Startseite zeichnet sich das Schlüsselprofil als
  Linie nach, danach erscheinen die Aufgaben-Kacheln. Beim Einstieg durch den Eingangsvorhang steht beides schon da.
  Sonst gibt es keine Bühnenbewegung beim Laden.
- **Eingangsvorhang (A-176, A-187, A-198):** Nur beim Aufruf der Startseite von außen steht vor dem ersten Bildschirm der
  Schlüsselschrank. Seine Front zeichnet sich in Linien, dann läuft vom Schloss aus eine glühende Kante darüber und
  macht aus der Zeichnung Metall. Der Schlüssel fährt ein und dreht, der Kurvenring zieht acht Riegel zurück, durch
  die Fuge kommt warmes Licht, und beide Türen schwingen auf die echte Seite auf (4,7 s). Der Film ist mit
  Blender gerechnet (`_werkstatt/film/szenen3d/eingang.py`) und wird in einem eigenen Rechenfaden gespielt
  (`public/schau/eingang-1/film.js`); Zeichnung und Film haben dieselben Maße, das Metall liegt
  deckungsgleich auf den Linien. Ohne Film (Gerät dekodiert ihn nicht, „Daten sparen“, langsame Leitung, zu spät)
  öffnet die Zeichnung selbst: Kern und Ring drehen, die Fuge glüht, die Türen schwingen auf (`eingang.css`).
  **Ruhiger Einstieg:** Nichts darf den Besucher überraschen. Die Wortmarke steht ab dem ersten Bild. Die Türen öffnen
  erst, wenn Bilder und Schriften des ersten Bildschirms fertig sind (höchstens 3,2 s), und er steht dann vollständig
  da, samt Aktionsleiste; danach baut sich nichts mehr auf. Eine Berührung blendet den Vorhang weich aus (320 ms) und
  löst keinen Verweis aus, den man noch nicht sieht. Auf den Film wird höchstens 1,6 s gewartet, und solange zeichnet
  sich der Schrank. Kein Speicher im Gerät; bei „ruhig“ und ohne JavaScript fehlt der Vorhang. Die Fläche deckt ab dem
  ersten Bild, auch bevor das Element im HTML ankommt (`body::before` links, `body::after` rechts, A-177). Neuer Film
  heißt neuer Ordner (`eingang-2`), weil die Dateien dauerhaft zwischengespeichert werden.
- **Seitenwechsel (A-176, A-187):** Jeder Wechsel per Link läuft durch die Übergangsblende seiner Zielrubrik
  (`UebergangsBlende`, `src/lib/uebergang.ts`, `uebergaenge.css`, Zeichnungen in `blende-zeichnungen.tsx`): Eine
  dunkle Fläche mit Punktraster schließt sich über der Seite, darauf zeichnet sich das Handwerk der Rubrik zwischen
  Passermarken, ihr Name steigt aus der Maske, und die orange Kante mit dem Schlüsselprofil zieht sich über die ganze
  Breite. Erst die geschlossene Blende navigiert; steht die neue Seite und die Zeichnung, öffnet sie sich in derselben
  Logik. Form und Richtung folgen dem Handwerk: Fahrzeuge fahren von rechts durch (Funkschlüssel), Code und Vorlage
  fräst eine Zahnkante frei (Bart mit Fräser), Zylinder schließen und öffnen an der Trennlinie wie der Eingang
  (Profilzylinder), Schließanlagen kommen in sechs Spalten wie ein Plan (Schließplan mit Hauptschlüsselzeile),
  Zutritt liest von oben mit leuchtender Leselinie (Leser und Karte), Tür- und Schließtechnik schwenkt in zwei
  Flügeln (Tür mit Drücker), Sicherheitstechnik schießt wie ein Riegel mit hartem Anschlag, Service klappt als
  Kalenderblatt, Wissen schlägt als Buchdeckel zu und auf, Kaufen steigt kurz auf und sinkt zurück, die Startseite
  und Ziele ohne eigenen Typ zeigen Schlüssel und Wortmarke. Neue Rubriken bekommen Typ, Zeichnung und Titel;
  Nebenseiten (Recht, Bestellung, Partner) nehmen den Typ ihres Handwerks. Übernimmt ein eigener Klick-Handler den
  Link (Warenkorb-Schublade), bleibt die Blende weg. Gingen gewählte Dateien verloren, lädt jeder Link das Ziel neu,
  auch aus dem KI-Berater: Nur dann fragt der Browser nach. Leisten einzelner Seiten gehören zur Seite. Zurück und Vor
  springen ohne Blende sofort an die alte Stelle (A-177); „ruhig“ wechselt sofort.
- **Vor dem ersten Bild entscheiden (A-177):** Was vom Scrollstand oder von der Seite abhängt (Kopf, Schwebeknöpfe,
  Vorhang), steht beim Laden per Startskript (im Kopf oder direkt vor dem Element) und beim Seitenwechsel per
  Layout-Effekt fest, bevor das Bild gemalt oder für den Übergang aufgenommen wird. Die echte Lage prüft das nächste
  Bild. Ohne das JavaScript der Seite bleibt nichts verborgen.
- **Compositor zuerst (A-177):** Flächen, die beim Laden oder Seitenwechsel als Ganzes bewegt werden (Vorhang,
  Seitenübergang, Leisten), ändern in ihren Keyframes nur `transform` und `opacity`; nur so laufen sie weiter, solange
  die Seite hydriert. `visibility`, `display` oder Maße stehen in einer eigenen Stufe am Ende. Ausnahmen sind die
  Signaturmomente: Linien, die sich zeichnen (`stroke-dashoffset`, auch auf der Übergangsblende), die Iris im
  Seitenkopf und das Aufdecken (`clip-path`).
- **Signaturmomente:** Linien zeichnen sich nach (Abläufe, Schließplan, Maße). Zahlen rollen nur bei echten,
  belegten Werten. Ein Bild öffnet sich wie eine Blende (Iris) nur im Seitenkopf.
- Einblendungen hängen von der Art des Abschnitts ab: Überschrift mit Maske nur im ersten Abschnittskopf einer
  Seite, Listen gestaffelt, Zeichnungen zeichnend, Tabellen und Text ohne Bewegung. Nie dieselbe Einblendung auf
  jedem Abschnitt.
- **Schmückende Bühnen (A-194 Ü2):** Bühnen hinter Text (Kopfbild der Startseite, dunkles Band) laden erst, wenn
  sie nahe am Bild sind und der Browser ruht (`useRuheBereit`), bei „Daten sparen“ nie. Jede Dauerschleife hängt an
  `useDauerschleife` und zeigt einen Pause-Knopf (44 px, oben rechts, außerhalb der `aria-hidden`-Ebene; auf dunkler
  Fläche `flaeche="dunkel"`); CSS-Endlosanimationen halten über `[data-schleife='aus']` an, Leinwände fordern dann
  kein Bild mehr an und zeigen ihr letztes. Zeiger-Effekte hören an der `section`, nicht am Bildgrund unter dem Text.
- Reduzierte Bewegung: `html[data-bewegung]`, ohne JavaScript ruhig; alle Animationen 0,01 ms, Inhalte sofort
  sichtbar. Hover nur bei feinem Zeiger.

## Pixelfiguren (A-187)
- Spielerischer Nebenton nur im Spiel am Schlüsselbrett und in kleinen Verweisen darauf (Lexikon, Fehlerseite):
  Figuren aus `src/components/pixel` (erzeugt aus Vorlagen, nie von Hand), als SVG mit `crispEdges` und ganzzahliger
  Zellgröße. Farben über Rollen-Tokens `--px-*` (`pixel.css`): Kontur in Tinte, Stahl im Grauton des Markenblaus,
  Signal in der Handlungsfarbe. Messing ist Werkstofffarbe und gilt nur für Pixelfiguren (dazu zählt der Pixelzeiger
  der Werkstatt-Ansicht), nie für Flächen, Text oder Knöpfe. Bedienung, Schrift und Knöpfe im Spiel bleiben die der Seite; Bewegung nur bei „an“.

## Werkstatt-Spiel (A-190)
- Pixelfiguren aus dem Atlas sind Spielteile, keine Dekoration (`pixel-werkstatt.mjs` erzeugt
  `components/pixel/werkstatt-figuren.ts`, nie von Hand). Zwei Orte, die zusammengehören: ein Rätselbrett im Kopf
  der sechs Übersichtsseiten (Portal, Ratgeber, Tutorials, Kundenservice, Branchen, KI-Berater;
  `PageHeader raetsel`) und das Werkstattregal oben im Fuß, das die Fundstücke sammelt.
- Goldener Schnitt und Symmetrie: Kopfraster Text zu Brett 1,618 : 1; das Brett ist ein goldenes Rechteck, Bühne zu
  Antworten 1,618 : 1, das Bord unter dem Teil 61,8 % breit, Konsolen bei 23,6 % von außen. Regal: sechs gleiche
  Fächer spiegelbildlich um ein Mittelfach (32 × φ), Funken spiegelbildlich an den Schnittlinien.
- Nichts schwebt: Jede Figur steht auf einem Bord mit Konsolen, jedes Fach auf dem Regalbrett; Rahmen sind
  gestufte Pixelkanten. Zellgrößen nur ganzzahlig (`round(down, …, 1px)`), damit keine Kante verschwimmt.
- Spiel: Teil erkennen, drei Antworten; falsch zeigt einen Tipp aus dem Lexikon ohne Namen, richtig den Lexikonsatz
  mit Link und legt ein Fundstück ins Regal; sechs öffnen das Werkstattschloss und führen zum Spiel am
  Schlüsselbrett. Jede Aussage wörtlich aus `content/lexikon.json`; Ansage über `aria-live`, Knöpfe 44 px.
- Stand nur im Besuch (Arbeitsspeicher), kein Speicher im Browser. Kein Regal auf Kasse, Warenkorb, Bestätigungen,
  im Kundenkonto, auf Rechtstexten und unter geführten Abläufen; gedruckt entfällt beides. Keine Uhr (R9).

## Werkstatt-Ansicht (A-191)
- Belohnung des Werkstatt-Spiels und kleines Geheimnis. Eingang: das offene Werkstattschloss im Regal (nach sechs
  Fundstücken) oder „sm24“ getippt, solange der Fokus im Regal liegt (Regal anklicken; kein Kürzel für die ganze
  Seite, WCAG 2.1.4). Schloss und Textknopf im Regal führen auch zurück; der Fokus bleibt im Regal.
- Eintauchen (`lib/werkstatt/schlagzahlen.ts`, erst beim Auslösen geladen): Eine Blende öffnet sich am Auslöser.
  Schlagzahlen fallen von oben auf die Prägestellen eines Wendeschlüssel-Rohlings, jeder Schlag setzt eine Mulde,
  wirft Funken und schreibt eine Ziffer in den Schließcode darunter. Dann wendet sich der Schlüssel, und die Blende
  schließt sich um ihn (rund 3,5 s). Jede Taste, ein Klick, ein verborgener Tab oder eine Größenänderung überspringen.
  Auftauchen: eine kurze Blende am Knopf. Ruhig: sofort umschalten, ohne Blende.
- Die Ansicht ist eine Werkstattzeichnung über der Seite (`werkstatt-ansicht.css`, `html[data-werkstatt="an"]`):
  Zeichenraster auf den äußeren Flächen (nicht auf Karten, Dialogen, Schubladen), Maßlinie 61,8 % unter dem
  Seitentitel, Lineal unter der Kopfzeile (Striche 8 und 64 px) mit Fräsfortschritt beim Lesen (Scroll-Zeitleiste,
  nur bei Bewegung „an“), Stahlnieten vor Zwischenüberschriften, Passmarken in den Bildecken, Pixelzeiger. Linien in
  der Markenfarbe, Nieten in Stahl, Messing nur im Zeiger. Keine schwebende Plakette, kein Text kommt hinzu.
- Stand nur im Besuch; Kasse, Warenkorb, Bestätigungen und Rechtstexte bleiben gewohnt (Layout-Effekt, kein
  Zwischenbild); nur am Bildschirm, nie im Druck.
- Eigenständig (R12, G-13, B-33): Motiv aus der Werkstatt (Werkzeug, Rohling, Schließcode), kein Zeichenregen, keine
  Zitate; Werke Dritter werden nirgends genannt.

## Signaturen aus der Übernahme (A-194)
Aus ceoswoods und K-Aqua übernommen und in die technische Zeichnung übersetzt; Register B-37 bis B-42 (KERN K-007); Welle Ü2 brachte die Bühnen unter dieselbe Regel (B-43 bis B-49).
- **Fräs-Szene** (`visual/szenen/`, `/schluessel-nach-code`): Der Ablauf aus den Rubrikdaten trägt je Schritt eine
  Zeichnung in Markenblau. Ab 1024 px bei „an“ klebt links eine Bühne und zeichnet das Motiv des Schritts an der
  Leselinie nach; Schritte bleiben kurz (Ausnahme zur Referenz-Regel „keine ganzen Bildschirmhöhen“: rund 40 % je
  Schritt). Orange nur am Schnitt des Fräsers im Kaufweg. Telefon, ruhig und ohne Skript: alle Schritte vollständig.
- **Fuß-Wortmarke** (`layout/fuss-wortmarke.tsx`): SCHLÜSSELMACHER24 als feine Kontur über die Inhaltsbreite am Ende
  des Fußes, zeichnet sich einmal nach (900 ms); Strichstärke in vier Stufen nach der Breite.
- **Maßleiste** (`ui/massleiste.tsx`): Lineal ohne Zahlen über der ersten Überschrift eines Ratgebers, zieht sich in
  600 ms auf; die Überschrift hängt 16 px darunter. Zwischen den Abschnitten bleibt die Profillinie der Trenner.
- **Kachel-Dämpfung** (`.kachel-raster`): Zeigt oder fokussiert man eine Kachel, treten die Bilder der übrigen zurück
  (0,55, entsättigt). Nie der Text: Titel und Hinweise behalten vollen Kontrast.
- **Hinweispunkte** (`visual/interaktiv/hinweispunkte.tsx`): 44-px-Punkte auf einer Zeichnung (nie auf Fotos) ab
  640 px; Klick oder Fokus öffnet eine Beschriftung mit gezeichneter Linie, ein zweiter Klick oder Escape schließt.
  Dieselbe Information steht immer als Liste darunter; am Telefon nur die Liste.
- **Detail-Lupe** (`bild/detail-lupe.tsx`): Nur auf echten Produktfotos und nur bei feinem Zeiger: 2× Ausschnitt um
  den Zeiger, sichtbar erst, wenn das große Bild geladen ist. Symbolbilder und Zeichnungen bekommen keine Lupe.

## Schau (A-197)
Studioaufnahmen aus der eigenen 3D-Werkstatt (`_werkstatt/film/szenen3d`), vorgerechnet. Bausteine in `src/components/schau`,
Maße in `src/app/(site)/schau.css`. Gespielt werden Filme aus `public/schau/spule-2` (gerechnet mit `folgen.sh`, verpackt mit `packen_spule.py`); Standbilder und
Ersatz ohne Videotechnik sind Einzelbilder aus denselben Filmen in `public/schau/v2` (`packen.py`, `src/lib/schau/folgen.ts`); die Studiobilder
des Schlüsselbretts bleiben in `public/schau/v1`.
- **Goldener Schnitt:** Abstände in der Reihe 1 · 1,618 · 2,618 · 4,236 · 6,854 rem (`--g0` bis `--g4`); eine Bühne teilt
  sich 61,8 zu 38,2 (Film und Aussage, Bildfeld und Textfeld), die fünf Türen 1 : 1 : 1,618 : 1 : 1. Alles steht auf der
  Mittelachse (`.sm24-mitte`); die eine Zeile, die den Bildschirm trägt, ist das Plakat (`.sm24-plakat`).
- **Nichts wird verdeckt:** Kein Text liegt auf einem Motiv. Der Halt rechnet Seitenkopf und Aktionsleiste ab (`--frei`),
  die Filme laufen in die Fläche aus und bleiben ganz im Bild.
- **Erster Bildschirm (A-199, A-201):** Oben steht der vertraute Startbereich: Haustür bei Nacht, die Frage, zwei Knöpfe, ab 1024 px der
  schwebende Autoschlüssel, darunter die sechs Aufgaben-Kacheln. Am Telefon liegen beide Knöpfe und „Alle Anliegen ansehen“ über der
  Aktionsleiste. Geprüft wird bei echten Browserhöhen (402 × 730, 390 × 664, 375 × 553), nicht bei der Gerätehöhe. Auf dem kleinsten
  davon reicht der Platz bis zum Hauptknopf, dafür bleibt die Schrift groß.
- **Startseite ohne Bühnen (A-203):** Die Startseite bleibt kurz und führt zu den Wegen. Auf ihr stehen weder Bühnen noch Filme. Alle
  Bühnen der früheren Startseite stehen vorübergehend unter `/informationsportal/technik-zum-anfassen` („noindex“), oben mit
  Sprungzielen und dem Knopf zum Film des Schlüsselschranks. Der Eingang der Startseite ist nur noch die kurze Zeichnung.
- **Schlüsselbrett (A-201, A-203):** „Sechs Haken, sechs Wege.“ steht vor dem Schloss, seine Wand läuft unten in dessen Fläche aus. Am Telefon passen beide Reihen samt Schildern zwischen Kopf und
  Aktionsleiste (`--stueck`), jeder Name ist ein helles Schild von mindestens 44 px. Die Dinge schwingen einmal an, wenn man ankommt.
- **Flüssig auf schwachen Geräten (A-200):** Dekodiert und gemalt wird im eigenen Rechenfaden (`spule.ts`); der Hauptfaden schickt nur
  die Stelle. Beim Blättern rechnet nichts in jedem Bild, was auch seltener geht: keine Maske über bewegten Flächen (Verlauf in der
  Flächenfarbe), kein `elementsFromPoint`, React nur bei einem Stationswechsel. Neue Filme heißen neuer Ordner (`spule-2`). Jede neue Folge wird
  gemessen (größter Schritt je Bild, Doppelkanten) und angesehen: Nichts springt, nichts blitzt auf, kein bewegtes Teil verlässt das Bild.
- **Je Seite höchstens eine Bühne:** Schlüssel nach Code das Schloss; Autoschlüssel der Aufbau; Schließanlagen die Türen; Schlüssel nach Vorlage die
  Werkbank. Nur „Technik zum Anfassen“ sammelt sie alle. Jede bewegt sich anders: pendeln, blättern, wählen, ziehen.
- **Aufnahme:** Studiolicht mit großer Verlaufsleuchte und warmer Kante von rechts, Werkstoffe aus Materialscans mit
  Fertigungsspuren, dunkler Grund in Markenblau oder freigestellt auf Weiß. Keine Leuchtkugeln, kein Glas, kein Text im Bild
  außer Prägungen. Neutral, ohne Herstellerzeichen (R12).
- **Kennzeichnung:** „Symbolbild“ steht ruhig unter jeder Bühne (E-19). Bilder sind Schmuck (`alt=""`); jede Aussage, jeder
  Name und jeder Zustand steht als Text daneben.
- **Ohne Bewegung** (`prefers-reduced-motion`, Schalter, ohne JavaScript) steht das Endbild mit allen Texten untereinander.
  Mit „Daten sparen“ lädt kein Film von selbst.

## Komponenten
- Knopf (`ui/button.tsx`): primary (Orange, einer je Gruppe), secondary, outline, ghost, danger; 40/44/48 px;
  Druck `scale 0.98`; Laden mit Spinner und gesperrtem Knopf; Fokusring immer sichtbar.
- Entfernen-Knopf (`ui/entfernen-knopf.tsx`): Kontur mit Papierkorb und Text, 48 px hoch, am Telefon volle Breite,
  `kompakt` 44 px; beim Zeigen rot. Nie nur ein Symbol. Der zugängliche Name nennt, was entfernt wird.
- Aufmaß-Hinweis (`forms/aufmass-hinweis.tsx`): Sprechblase aus 2-px-Linie in Markenblau auf Weiß mit Spitze unten links,
  im Lauf der Seite, nie schwebend, ohne Figur; Knopf als Kontur. Nur in Konfiguratoren an drei Stellen (Anfang, Maße,
  Ende), in einem Schritt nie zwei gleiche Titel. An den Maßen steht darunter eine Zeile mit der Telefonnummer.
- Karte (`ui/card.tsx`): default, muted, ink, outline; interaktive Karten heben sich durch Linie und Fläche, ohne
  Leuchten.
- Produktkarte (`shop/produkt-karte.tsx`): ohne Foto und Registerbild am Telefon kein Bildfeld (einspaltige Liste; in der Wischleiste bleibt es für bündige Titel);
  ab 768 px hält der ruhige Platzhalter die Karten im Raster bündig. Freisteller stehen ganz im Quadrat; Szenenfotos
  (`SZENENFOTOS` im Bildrahmen, Rand nicht weiß, per Test nachgemessen) füllen es ohne weiße Bänder.
- Abschnitt (`layout/section.tsx`): wechselnde Flächen (`wechselndeFlaechen`), nie zwei gleiche nebeneinander.
- Formulare: Beschriftung über dem Feld, Fehler unter dem Feld mit Text und Symbol, Pflicht ausgeschrieben. E-Mail und
  Telefon (`forms/kontakt-felder.tsx`) melden eine ungültige Angabe beim Verlassen des Felds; der gesperrte Knopf nennt
  sie, sobald sonst nichts fehlt.
- Zustände: Hover, Fokus, Aktiv, Gesperrt, Laden, Leer und Fehler sind für jede Komponente gestaltet
  (`ui/leerzustand.tsx`, `ui/alert.tsx`).
- Berechtigungsnachweis (R13) steht in jedem Schlüsselweg sichtbar in derselben Form (`nachweisInWorten`).
- Ablauf (`ui/schritt-liste.tsx`, `ui/schritt-pillen.tsx`): Folgt je Schritt eine Erklärung, trägt die Schrittliste
  den Ablauf auf jeder Breite allein: Zahlkreis, darunter Titel und Erklärung (Rubrik-Ablauf, Leistungsvorlage,
  Branchen). Keine Pillen darüber: Sie doppelten die Titel und brachen bei vier Schritten 3 + 1 um, am Telefon
  treppenartig. Schrittpillen mit Zahlkreis nur für Abläufe ohne Erklärung.
- Brotkrumen (`layout/breadcrumbs.tsx`): ab 768 px der ganze Pfad, umbrechend. Am Telefon eine Zeile
  „Startseite › Ebene darüber“ (Muster „collapse on mobile“): die aktuelle Seite nennt die Überschrift darunter und
  steht nur dort in der Zeile, wo es keine Ebene darüber gibt. Nie mehrere 44-px-Zeilen über der Überschrift, nie
  ein Wort am Rand angeschnitten; ein langer Name endet mit Auslassungspunkten. Zwischenebenen bleiben im HTML.
- Dunkler Seitenkopf mit Bild (`art="themenwelt"`): ab 768 px Bild als Fläche, linke Hälfte frei für den Text; am Telefon steht
  es als Streifen 3:2 unter dem Text und wächst weich aus dem Grund. Nie Text auf dem Motiv.
- Seitenkopf mit Bild (`layout/page-header.tsx`): am Telefon steht das Kopfbild 2:1, damit Überschrift, Einleitung und
  Hauptknopf in den ersten Bildschirm über der Aktionsleiste passen, bei langem Kopf (Titel und Einleitung ab 175
  Zeichen) 3:1; ab 768 px im Format der Bildstelle. Telefon quer (640 bis 1023 px breit, höchstens 500 px hoch): Bild
  rechts neben dem Text wie am Desktop, sonst füllte es den ersten Bildschirm. Ohne Brotkrumen hält der Kopf oben
  selbst Abstand (32 px, ab 1024 px 48 px). Innerhalb eines Layouts, das Spalte und Rand schon mitbringt
  (Rechtsseiten), steht statt des Seitenkopfs ein schlichter Titel.
- Geführte Abläufe (`flow/flow-shell.tsx`): Am Telefon steht „Weiter“ fest unten mit dem Hinweis, was fehlt; der
  Hinweis nennt nur Fehlendes, keine Längengrenzen (die nennt das Feld). Den Platz für die Leiste hält das
  Seitenende frei (`--untere-leiste`), nie eine Lücke zwischen Formular und den Abschnitten danach.
- Verweise im Satz (Telefon, Rückruf): 44-px-Trefferfläche als Polster mit gleich großem Gegenrand
  (`-my-3 inline-block py-3`), damit die Zeile nicht höher steht als ihre Nachbarn.
- Suchzeile am Telefon (`layout/site-header.tsx`): unter dem Kopf auf jeder Seite außer /suche, wo das Feld der
  Seite gleich darunter steht; nie zwei Suchfelder übereinander. Ihr Platzhalter passt ab 360 px ganz ins Feld
  („Produkt, Code oder Leistung“); nur der breite Kopf am Desktop trägt die lange Fassung.
- Schwebeknöpfe (`kontakt/schwebe-knoepfe.tsx`, `.sm24-schwebend`): rechts unten, höchstens zwei übereinander,
  je 52 px. Oben der KI-Berater (Fläche `surface-ink`, Glyphe Nachricht, `rounded-knopf`, nur Symbol mit Namen
  für Screenreader), darunter WhatsApp (kreisrund in der fremden Markenfarbe `whatsapp`, nur dort; lässt sich
  werfen und rastet am Rand ein, ruhig ohne Wurf). Ab 1024 px im Rand neben der Inhaltsspalte, am Telefon über der
  unteren Leiste (`--untere-leiste`); unter 1024 px (Telefon, quer, Tablet) im ersten Bildschirm langer Seiten und in
  Abläufen verborgen, ohne vorher aufzublinken (`schwebe-start.ts`). Beim Lesen (Kopf beim Runterscrollen weg) treten sie mit dem Kopf zurück und kehren mit ihm
  zurück; solange ein Feld im Inhalt den Fokus hat (sie lägen sonst auf dem rechten Feldrand) oder ein Knopf der Seite
  unter ihnen liegt (`data-schwebe-weicht`, A-197), ebenso. Nie Orange:
  der Hauptknopf der Seite bleibt der einzige.
- Berater-Leiste (`berater/berater-schublade.tsx`): ab 1024 px eine angedockte Karte rechts unten ohne Schleier,
  die Seite bleibt bedienbar und das Gespräch übersteht Seitenwechsel; darunter eine Schublade von rechts mit
  Schleier, Fokusfalle und Scroll-Sperre. Inhalt ist `/berater-fenster` im iframe (eigenes Root-Layout, noindex).

## Referenzen
Gelesen am 12.12.2026 auf awwwards.com (Detailseiten mit Noten). Übernommen werden Prinzipien, nie Identität,
Texte, Bilder oder Code.

| URL | Noten (Design/Usability/Kreativität/Inhalt · Dev) | Was meisterhaft ist | Prinzip für uns | Nicht übernehmen |
|---|---|---|---|---|
| [PDA Architecture](https://www.awwwards.com/sites/pda-architecture) (pda.archi) | 7,39/7,11/7,3/7,5 · Dev 7,79 (A11y 7,4, WPO 8,0) | Ruhige Zweifarbigkeit; neun gezielte Interaktionen (Filter, Menü, Modal mit Morph, Galerie beim Scrollen) statt Dauerbewegung | Wenige, präzise Bewegungen an Stellen mit Zweck: Filter im Shop, Bildöffnung, Menü | Beige-Grund (#ECEAE5) – bei uns Weiß |
| [Terminal Industries](https://www.awwwards.com/sites/terminal-industries) (terminal-industries.com) | 7,95/7,36/7,65/7,57 · Dev 7,89 (Animation 8,8, WPO 8,2) | Ein Industrieprozess wird als Folge erzählt, jede Stufe mit eigener Zeichnung; hohe Leistung trotz Bewegung | Abläufe (Schlüssel einschicken, Schließanlage planen) als gezeichnete Prozesslinie | Storytelling über ganze Bildschirmhöhen; bei uns kurz und scanbar |
| [Prägen Hätlen](https://www.awwwards.com/sites/pragen-hatlen) (pragenhatlen.com) | 7,38/7,06/7,38/7,59 · Dev 7,27 (WPO 6,4) | Präzisionsmechanik mit Explosionsansicht, Gravur und Ebenen; Technik wird sichtbar statt behauptet | Zylinder und Schlüssel als technische Zeichnung mit Maßen und Ebenen | Schweres 3D und Ladebildschirm – schwache Leistung (WPO 6,4) |

Ergänzend gelesen: Cartier Watches & Wonders 2025 (Animation 9,0, Barrierefreiheit 6,8). Daraus nehmen wir nur das
Prinzip, ein Produkt durch Interaktion zu begreifen, und nichts von der 3D-Inszenierung. Mustergeber im Code:
Ant Design und MUI für Zustände und Abstandsstufen. `docs/CREDITS.md` führt Übernommenes mit Lizenz.

## Meide-Liste
- Creme- oder Off-White-Grund · kursive Akzentwörter in Überschriften · Abschnittslabel 01/02/03 (Zähler nur in
  echten Schrittfolgen) · Monospace-Label und Kicker · Pillenknöpfe
- Inter, Roboto, Arial, Systemschriften, Space Grotesk als sichtbare Schrift (nur Ersatzkette beim Laden)
- Lila-Verläufe · Glasflächen und Leuchtkugeln als Selbstzweck (`.sm24-glass-pill` ist ungenutzt und fällt weg) ·
  Leuchten (`shadow-leuchten`) nur, wo es Bedienung anzeigt
- gleichförmige Kartenraster aus Icon, Titel und Text · dieselbe Einblendung auf jedem Abschnitt
- weitere schwebende Knöpfe oder Blasen (Rückruf, Gutschein, Chat-Teaser) neben den zwei Schwebeknöpfen
- Zustände, die erst nach dem ersten Bild per `useEffect` umschalten (Knöpfe blinken auf und wieder weg, der Kopf
  gleitet nach); sie gehören ins Startskript oder in einen Layout-Effekt
- Seitenwechsel als bloße Wischer, Slides oder Überblendungen der ganzen Seite (A-187, wirkten billig); der Wechsel
  zeigt auf der Blende das Handwerk der Zielrubrik
- Dauerschleifen ohne Pause-Knopf; Bühnenpakete, die schon beim Aufbau der Seite laden (A-194 Ü2)
- `content-visibility: auto` auf Listen mit Sprungzielen oder Links bis an den Rand: verschiebt Ankersprünge beim
  weichen Scrollen um Hunderte Pixel und schneidet Fokusringe ab (A-194 Ü2 gemessen und verworfen)
- `visibility`, `top` oder `height` in denselben Keyframes wie eine bewegte Fläche (Vorhang, Leiste, Seitenübergang);
  das zwingt sie auf den Hauptthread, gedrosselt stockt sie
- Pixelfiguren hinter Text, in Abläufen oder auf Bildern; schwebende oder zufällig gestreute Figuren ohne Bord
  (A-189, wirkten fehl am Platz); jede Figur ist Spielteil und steht auf Brett oder Regal
- Zeichenregen (Spalten fallender Zeichen mit hellem Kopf und Spur) und Filmzitate, auch in anderen Farben (R12,
  B-33); Code-Motive zeigen Werkzeug und Werkstoff (Schlagzahlen, Rohling, Schließcode)
- Floskeln wie „nahtlos“, „innovativ“, „rund um die Uhr“ (Erreichbarkeit nur im Wortlaut des Inhabers)
