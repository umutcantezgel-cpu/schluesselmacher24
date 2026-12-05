# 20 · Umsetzung und Abnahme

| | |
|---|---|
| **Zweck** | Arbeitspakete für die Umsetzung im Repository, Prüfkette, Prüfschritte PR und AB für CHROME, Abnahme EK-01 bis EK-15, alle Entscheidungen des Inhabers und alle offenen Fragen des Pakets in einer Liste, paketinterne Klärungen K-01 bis K-41 |
| **Leser** | CODE (Umsetzung, Abschnitte 1 bis 6, 8, 11 bis 13) · CHROME (Prüfschritte PR und AB, Abschnitt 7) · Inhaber (Entscheidungsbogen, Abschnitt 9; offene Fragen, Abschnitt 10) · Nutzer (Bestätigungen im Chat von CODE, Abschnitt 3) |
| **Abhängigkeiten** | 01 (Phasen, EK, Anhang F), 02 (Regeln, Haltepunkte, D-*), 06 bis 11 (Gestaltung, Seiten, Mobil), 12 (Bildmatrix, Anhang A), 13 bis 16 (Bildsprache, Prompts, Ablauf), 17 (Bildprüfung und Auslieferung), 18 und 19 (Fahrzeugdaten) |
| **Vorrang** | Entscheidung des Inhabers (D-*) vor Grenze G1 bis G13 und Roter Linie vor Klärung aus Abschnitt 11 vor dem fachlich zuständigen Dokument. Keine Klärung ersetzt eine Entscheidung des Inhabers. |
| **Stand** | 05.12.2026 |

---

## 1. Kurzfassung für CODE

1. Du baust auf dem Arbeitsbranch aus deinem LEITSTAND, nicht auf dem Paketbranch (Abschnitt 2.1). Startritual, Datenweiche und Schutzmodus gelten unverändert.
2. Vor dem ersten Gestaltungscommit legst du das Sicherungsnetz an: Preis-Schnappschuss, Bildsatz und Messwerte „vorher“ (AP-02).
3. Die Entscheidungen aus Abschnitt 3 fragst du früh über den Nutzer ab. Bindend wird eine Entscheidung erst durch die ausdrückliche Bestätigung des Nutzers in deinem Chat und den Eintrag in `ENTSCHEIDUNGEN.md`. Bis dahin baust du nur, was Abschnitt 3 als Vorschau erlaubt.
4. Reihenfolge: Sicherungsnetz, Tokens und Farbrollen (K-25), Bildinfrastruktur, Komponenten, Musterseiten Startseite und `/autoschluessel` mit Mobilfassung, H-6, übrige Seiten, Shop, Konfiguratoren und Kasse (nur Aussehen), Abschluss. Fahrzeugdatenbank (AP-20) und Bildannahme (AP-21) laufen parallel.
5. Jeder Projektbefehl läuft über `sicher.sh`. Prüfungen änderst du nur fachlich und gleich streng oder strenger, nie lockernd (G8).
6. Du committest nicht selbst. Der Orchestrator committet je Arbeitspaket mit Paketkennung und pusht nur auf den Arbeitsbranch (G2). Kein Deploy, keine Änderung an Vercel, Supabase, Stripe, Resend, Domain oder DNS (G3).
7. Bilder kommen nur als freigegebene Endbilder (WebP) unter `src/bilder/` ins Repository, mit Bildkarte, sichtbarem „KI-generiert“, `BILDRECHTE.md` und `BILDPROMPTS.md`. Entwürfe, Originale, Protokolle und Kontaktbögen bleiben im ignorierten Arbeitsordner oder beim Nutzer (G13).
8. Unantastbar ohne Inhaber: Preise, Rechtstexte, Firmen- und Kontaktdaten, Erreichbarkeit im Wortlaut, Wortmarke und altes Logo, Zahl-, Konto- und Einwilligungsverhalten, Fristen (G9) und der Berechtigungsnachweis in jedem Schlüsselweg (Rote Linie R13).
9. CHROME prüft ab P7 mit PR-01 bis PR-20 und schließt mit AB-01 bis AB-06 ab. Du antwortest im Format aus Dokument 02, Abschnitt 5.2.
10. Neue Punkte dieses Dokuments stehen als F-20-1 bis F-20-6 in Abschnitt 14. F-20-1 (wie CHROME die Vorschau sieht) muss vor P7 geklärt sein.

---

## 2. Vorbedingungen

### 2.1 Branch (Festlegung 9)

- Das Paket liegt auf `claude/affectionate-franklin-15l40a` im Ordner `_werkstatt/redesign-paket-2026-12/`. CHROME liest es von dort über die Rohadressen aus `PROMPT.md`, Abschnitt 2.
- CODE arbeitet nach seinem LEITSTAND auf `claude/charming-heisenberg-q4ocfc`. Paketdateien liest CODE nur: `git fetch origin`, dann `git show origin/claude/affectionate-franklin-15l40a:_werkstatt/redesign-paket-2026-12/<datei>`. Braucht ein Werkzeug den ganzen Ordner (etwa `prompts_extract.py`), legt CODE eine Kopie in den ignorierten Ordner `_werkstatt/ausbau/bilder/arbeit/paket/` (über `git archive` aus dem Paketbranch). Kein Merge des Paketbranchs, kein Push dorthin (G2).
- Das Paket gilt ab dem Start als eingefroren. Einen Bildauftrag korrigiert CODE mit `[CODE] <Schritt-ID> · korrigieren` und dem vollständigen neuen Prompttext (Dokument 02, Abschnitt 5.4). Wie das Paket nachträglich geändert werden darf, ist F-20-2.

### 2.2 Startritual und Datenweiche

- Startritual nach LEITSTAND unverändert, einschließlich Herzschlag, `PRUEFPUNKT.md`, `STATUS.md`, `KONTINGENT.md` und `plan.mjs stand`.
- Jeder Projektbefehl: `_werkstatt/ausbau/werkzeuge/sicher.sh [--json|--pg] -- <befehl>`. Selbsttest `sicher.test.sh` vor dem ersten Arbeitspaket.
- Werkzeuge aus `_werkstatt/ausbau/werkzeuge/` laufen ebenfalls über die Datenweiche, etwa `sicher.sh -- node _werkstatt/ausbau/werkzeuge/a11y.mjs --routen / --geraet beide`. Der Server für Messungen kommt aus `server.sh start` nach einem Build mit `sicher.sh --json -- npm run build`.

### 2.3 Grenzen, die jedes Arbeitspaket berühren

| Grenze | Bedeutung für die Umsetzung |
|---|---|
| G12 Next-Doku | Vor jedem Next-Code die passende Seite in `node_modules/next/dist/docs/` lesen, für Bilder `01-app/03-api-reference/02-components/image.md` und den Abschnitt zu `qualities` in `01-app/02-guides/upgrading/version-16.md`. In Next 16 ist `images.qualities` Pflicht (Standard nur `[75]`, andere Werte werden angeglichen); `priority` ist abgelöst. Das Paket setzt für das LCP-Bild `loading="eager"` und `fetchPriority="high"`. Der next-dev-Block in `AGENTS.md` bleibt. |
| G13 Schutzmodus | Das Repository ist öffentlich. Nicht committet werden Originale, Varianten, Kontaktbögen, Bild- und Fahrzeugprotokolle, Uhrzeiten, Nutzungswerte, Kontonamen, Kundendaten, Fotos des Inhabers vor Freigabe. Ablage in `_werkstatt/ausbau/bilder/arbeit/` oder `_werkstatt/ausbau/daten/` (beide ignoriert). |
| G8 Prüfungen | Jede Teständerung ersetzt eine Prüfung durch eine gleich strenge oder strengere; Begründung im Commit („fachlich: Dokument NN, Abschnitt X“). Kein neues `.skip`, `.only`, keine gesenkte Schwelle, keine neue Ausnahme in `logik-ausnahmen.json` oder `reste-ausnahmen.json`. |
| G9 Unantastbares | Nur das Aussehen ändert sich. Texte aus Rechtsseiten, Preise, Beträge, Erreichbarkeit (`src/lib/erreichbarkeit.ts`), Firmendaten und die Wortmarke bleiben wörtlich. Die „24“ wird nur nach F-04-1 orange. |
| G3 Kein Deploy | Die Vorschau ist der Stand des Arbeitsbranchs. Über einen Livegang entscheidet allein der Inhaber außerhalb des Pakets. |
| G5 Attrappen | Kasse, Formulare und Zahlung nur ansehen, nie absenden; Werkzeuge setzen die Attrappen selbst. |
| G6 Daten | Nur additive Migrationen; Seed wiederholbar; JSON-Rückfall für jeden neuen Datentyp (`content/startseite.json`, Feld `kiGeneriert`, Fahrzeugfelder). |
| G7 Bibliotheken | Keine neue Laufzeitbibliothek. Bildbearbeitung mit dem vorhandenen `sharp`, Kontaktbögen mit dem vorhandenen `kontaktbogen.mjs`, API-Skript (Plan B) mit `fetch`. |

---

## 3. Entscheidungen zuerst

Diese Entscheidungen bestimmen, was gebaut wird. CHROME legt sie an den Haltepunkten vor; CODE kann den Nutzer auch direkt im eigenen Chat fragen. **Bestätigt wird nur durch den Nutzer im Chat von CODE**, für sich oder im Auftrag des Inhabers. Eine Antwort im Seitenpanel ist eine Mitteilung (Dokument 02, Abschnitt 3.0). CODE zitiert die Bestätigung wörtlich im Eintrag in `ENTSCHEIDUNGEN.md` (A-Nummer fortlaufend). Schweigen ist nie eine Freigabe; die Folge ohne Antwort gilt erst, wenn der Nutzer ausdrücklich sagt, dass ohne Entscheidung weitergearbeitet werden soll.

**Vorschau** heißt in diesem Dokument: auf dem Arbeitsbranch gebaut, für CHROME sichtbar (F-20-1), nicht indexiert, nie deployt. Wo eine Entscheidung fehlt, hält CODE das Neue so getrennt, dass es ohne Umbau entfallen kann.

| Entscheidung | Bis zur Antwort als Vorschau erlaubt | Erst nach der Antwort | spätestens |
|---|---|---|---|
| **D-HUB** (F-01-1) | Neue Startseite unter `/vorschau/startseite` (`src/app/(site)/vorschau/startseite/page.tsx`, `noindex`, nicht in der Sitemap, auf der Live-Seite 404 über `pruefhinweiseZeigen()`, Vorschlag F-20-4). `/` zeigt weiter den Hub; `src/components/hub/hub.test.tsx` bleibt unverändert grün. | Bei „Hero und 6 Kacheln“: Eintrag nach Dokument 08, Abschnitt 22; Inhalt der Vorschau-Route nach `src/app/(site)/page.tsx`; Vorschau-Route löschen; Tests nach 3.1 ersetzen. Bei „nur Hero“ oder „Hub bleibt“ entsprechend weniger; `IntentHub` und Hub-Daten bleiben bis zum Livegang im Repository (Umkehrprobe). | H-2 |
| **D-FARBE** (F-06-1, F-13-2, F-14-3; dazu F-04-1) | Variante B (Live-Stand) mit getrennten Farbrollen nach K-25. Die Tokens der Variante A stehen nur in Dokument 06. Die zwei Vorschaubilder der Startseite in A und B erzeugt CODE aus einem lokalen, nicht committeten Arbeitsstand (Abschnitt 5, P2), weil `area-theme.test.ts` („kein Orange“) vor der Entscheidung nicht geändert werden darf. | Bei A: Block `:root[data-farbe='a']` nach Dokument 06, Abschnitt 12; Schalter an genau einer Stelle; `area-theme.test.ts` Zeilen 93, 97, 207 und 246 fachlich nach Dokument 06, Abschnitt 14 (B ohne Orange; A Orange nur in `--primary`, `--primary-hover`, `--wortmarke-24`). Die „24“ orange nur mit eigener Freigabe F-04-1. | H-2 |
| **D-NAV** (F-03-1, F-07-1) | Kopf am Desktop ohne Navigationszeile; Navigationsdaten in `src/lib/navigation.ts` so, dass eine Zeile nachrüstbar ist. | Bei „Zeile“: Zeile mit 4 bis 5 Hauptbereichen, Menü-Test ergänzt. | vor H-6 |
| **Suche** (F-03-5, F-07-3) | Index, Suchfeld und Ergebnisseite `/suche` (AP-10), `noindex`, nicht in der Sitemap, auf der Live-Seite 404. Ohne Freigabe steht im Kopf der Knopf „Code oder Fahrzeug suchen“ zu den vorhandenen Suchen (Abschnitt 11.2 b). | Bei Freigabe: Ergebnisseite regulär, weiter `noindex`; keine Speicherung der Suchbegriffe. | vor H-6 |
| **Dunkle Flächen, A-078** (F-03-2) | Genau drei dunkle Stellen: Topbar, Hero-Foto, Beratungsband; alles andere hell. Topbar und Band tragen eine Eigenschaft `flaeche` („hell“, „dunkel“), damit die helle Fassung ohne Umbau bleibt. | Bei „nein“: Topbar und Band hell; der dunkle Freiraum im Hero ist Teil des Fotos, CODE fragt dazu ausdrücklich mit. Eintrag als Ergänzung zu A-078. Neu im Test: höchstens drei dunkle Flächen je Seite (strenger). | H-6 |
| D-KACHELSTIL, D-HERO | Code ist für beide Stile und alle Motive gleich; nur die Bildkarte ändert sich. | Bildkarte und `BILDRECHTE.md`. | H-2 |
| D-BILDWEG | Mischform vorausgesetzt (AP-05). | Bei „statisch“ oder „Payload“: Anpassung AP-05 und AP-07. | H-3 |
| D-GENWEG | Weg A mit K1 vorausgesetzt. | Bei B: Plan B nach Abschnitt 5 und F-20-3. | H-1 |
| D-LEISTE, D-KATEGORIEN, D-TEXTE | Folge ohne Antwort aus Abschnitt 9; Textentwürfe stehen gesammelt im Prüfbericht zu H-6. | Umsetzung je Antwort. | vor H-6 |

### 3.1 Testanpassung zu D-HUB (gleich streng oder strenger)

Gilt erst nach dem Eintrag zu D-HUB. Quelle: Dokument 08, Abschnitt 23, und Dokument 06, Abschnitt 14.

| Stelle heute | ersetzt durch |
|---|---|
| `src/components/hub/hub.test.tsx:110-115` (einzige H1 ist die Hub-Frage) | `startseite.test.tsx` (neu): genau eine H1, im Hero |
| `hub.test.tsx`, Kacheln und 15 IDs | `aufgaben-kacheln.test.tsx` (neu): sechs Kacheln in Datenreihenfolge aus `content/startseite.json` (neu, mit JSON-Rückfall), Ziele gültig, ganze Kachel ein Link mit Namen, Ziel mindestens 48 × 48 px (Abschnitt 11.2 a), keine Schrift unter 14 px, KI-Zeile bei `kiGeneriert`, mobil 2er-Raster ohne Wischleiste |
| keine Prüfung der Hub-Ziele ohne Hub | `hub-ziele.test.ts` (neu): jedes der 15 Ziele aus `content/rubriken.json` über Kachel, Kategorie, Band, Menü, Suche oder Fuß erreichbar (Tabelle Dokument 08, Abschnitt 24) |
| `src/lib/visual/area-theme.test.ts:239` (`intent-hub.tsx` hell) | Datei der Aufgaben-Kacheln hell; Kopf hell; Hero-Text auf dem Foto ohne Überlagerung. Zeile 240 (Fuß `bg-surface-sunken`) bleibt (K-23). |
| `profilschnitt.test.tsx:160` | Startseiten-Fall entfällt, Zeile 161 (Codelinie) bleibt |
| `eingang.test.tsx`, `fraesbahn-bewegung.test.tsx` | entfallen mit den Bausteinen; Ersatz je ein Negativtest (Pfad existiert nicht, keine Einbindung, `START_KLASSE` nicht gesetzt) |
| `image-placeholder.test.tsx:109` | Ausweichform ohne Zeichnung, gleiches Seitenverhältnis |
| `_werkstatt/ausbau/werkzeuge/stil.mjs:21`, `:109` (Ausnahme Hub-Frage) | Ausnahme entfällt (strenger) |
| `ABNAHME.md` Z-04, Z-05, Z-18; Anforderungen G-01 bis G-13; `AUFTRAG.md` Abschnitt 12 „Intent-Hub und Eingang“ | Wortlaut nach Dokument 08, Abschnitt 23; Z-04 neu bei 390 × 844, 360 × 780 und 1440 × 900 |

---

## 4. Arbeitspakete

22 Arbeitspakete; AP-20 enthält die 13 Teilpakete AP-F01 bis AP-F13 aus Dokument 18, Abschnitt 9. Paketkennung im Commit: Vorschlag `RD-AP-nn` und `RD-AP-20-Fnn`, eingetragen nach den Regeln des LEITSTANDS.

| AP | Titel | hängt ab von | Phase, Haltepunkt |
|---|---|---|---|
| AP-01 | Start, Branch, Ignorierregeln, Entscheidungseinträge | | P0 |
| AP-02 | Sicherungsnetz vor dem ersten Gestaltungscommit | AP-01 | P0 bis P1 |
| AP-03 | Tokens und Farbrollen (K-25) | AP-02 | P1 bis P2 |
| AP-04 | Schrift, Abstände, Radien, Bewegung, Abbau der Zierelemente | AP-03 | P2 bis P3 |
| AP-05 | Bildablage, Bildkarte, 15:26, `next.config` | AP-01 | vor H-2 |
| AP-06 | Bildrahmen, KI-Etikett, Hero mit Art Direction | AP-03, AP-05 | vor H-2 |
| AP-07 | Payload-Feld `kiGeneriert` | AP-06 | vor H-3 |
| AP-08 | Topbar und Kopf | AP-03, AP-04 | P3 |
| AP-09 | Menü | AP-08 | P3 |
| AP-10 | Seitensuche | AP-08 | P3 |
| AP-11 | Kacheln, Karten und Bausteine | AP-04, AP-06 | P3 |
| AP-12 | Fuß und mobile Aktionsleiste | AP-04 | P3 |
| AP-13 | Hinweisfelder nach K-27 | AP-05 | P3 |
| AP-14 | Musterseite Startseite | AP-06, AP-08 bis AP-13 | P3 bis P4 |
| AP-15 | Musterseite `/autoschluessel` | AP-06, AP-11, AP-13 | P3 bis P4 |
| AP-16 | Mobilfassung und Prüfrahmen | AP-14, AP-15 | P4, P7 |
| AP-17 | Messung der Musterseiten und H-6 | AP-16, PR-01 bis PR-10 | P7, H-6 |
| AP-18 | Übrige Leistungsseiten | H-6 | nach H-6 |
| AP-19 | Shop, Konfiguratoren, Warenkorb, Kasse (nur Aussehen) | H-6, AP-02, AP-11 | nach H-6 |
| AP-20 | Fahrzeugdatenbank (AP-F01 bis AP-F13) und Annahme der Fahrzeuglose | AP-01 | P6, parallel |
| AP-21 | Bildannahme je Los und Einbau | AP-05, AP-06 | P1 bis P5, wiederkehrend |
| AP-22 | Abschluss | alle | P8, H-7 |

### AP-01 · Start, Branch, Ignorierregeln, Entscheidungseinträge

- **Dateien:** `.gitignore` im Wurzelverzeichnis um `/SM24-Bilder/` und `Gemini_Generated_Image_*` ergänzen; Arbeitsordner `_werkstatt/ausbau/bilder/arbeit/gemini/{eingang,geprueft,verworfen,endbilder}/`, `_werkstatt/ausbau/bilder/arbeit/kontaktbogen/`, `_werkstatt/ausbau/daten/bilder/`, `_werkstatt/ausbau/daten/fahrzeuge/`; `_werkstatt/ausbau/ENTSCHEIDUNGEN.md` nur nach Bestätigung.
- **Quelle:** Dokument 01, Anhang F, Festlegung 9; Dokument 02, Abschnitt 3.0; Dokument 17, Abschnitte 3.2 und 5.12.
- **Tests:** `sicher.test.sh` grün; `git check-ignore` für jeden Arbeitsordner.
- **Abnahme:** Arbeitsordner ignoriert, Branch nach LEITSTAND, Startritual protokolliert.

### AP-02 · Sicherungsnetz vor dem ersten Gestaltungscommit

- **Dateien:** `src/lib/preis-schnappschuss.test.ts` und `src/lib/__snapshots__/preis-schnappschuss.json` (neu, Fälle nach Dokument 10, Abschnitt 8.2, mit erfundenen Beispieldaten); Bildsatz „vorher“ mit `bildsatz.mjs`; Messwerte „vorher“ mit `leistung.mjs --marke vorher` und `slopscan.mjs`; Ablage der Protokolle nach LEITSTAND.
- **Quelle:** Dokument 10, Abschnitte 8.1 und 8.2; EK-05, EK-11.
- **Tests:** die Kassentests aus Dokument 10, Abschnitt 8.1, ohne Änderung grün; Preis-Schnappschuss und Test der gerenderten Beträge grün.
- **Abnahme:** Schnappschuss committet vor jedem Gestaltungscommit. Ein späterer Unterschied ist ein Haltepunkt; der Schnappschuss wird nie aktualisiert, um einen roten Test grün zu machen.

### AP-03 · Tokens und Farbrollen (K-25)

- **Dateien:** `src/app/(site)/globals.css`, `tailwind.config.ts`, `src/lib/visual/area-theme.ts` und alle Dateien mit `primary`-Klassen. Dokument 06, Abschnitt 13, Schritt 2 zählt `text-primary` in 403 Fundstellen und 127 Dateien außerhalb der Tests, dazu `border-primary`, `primary-soft`, `decoration-primary`, `ring-primary` und `bg-primary` (einzeln entscheiden).
- **Inhalt:** Tokens nach Dokument 06, Abschnitt 12, zunächst nur Variante B. Jede Verwendung von `primary` einordnen: Links und Markierungen auf `--accent`, nur Handlungen auf `--primary`. Danach steht `primary` nur noch in `button.tsx`, Aufgaben-Kachel, Schrittpillen, Sprunglink und Kaufleiste. Erst dann ist die Farbvariante an einer Stelle umschaltbar.
- **Quelle:** Dokument 06, Abschnitte 2, 12, 13 (Schritte 1 und 2) und 14; Dokument 04, Abschnitt 13; K-25.
- **Tests:** `area-theme.test.ts` fachlich nach Dokument 06, Abschnitt 14 (Teil B; Teil A erst nach D-FARBE); neu `src/lib/visual/farbrollen.test.ts` (`primary`-Klassen nur in der Erlaubnisliste); Kontrastpaare aus Dokument 06, Abschnitt 2.6, für alle hellen Flächen, neu `--input` und `--border-strong` mindestens 3:1; kein Farbwert gleich einem Tailwind-Standardton; `schriftstufen.test.ts` grün.
- **Abnahme:** Liste der `primary`-Fundstellen vorher und nachher im Commit-Text; in Variante B keine sichtbare Änderung der Handlungsfarbe; EK-10 im Test belegt.

### AP-04 · Schrift, Abstände, Radien, Bewegung, Abbau der Zierelemente

- **Dateien:** `globals.css`, `src/fonts/schriften.ts`, `src/lib/bewegung.ts`; Fundstellen von `.eyebrow`, `font-mono`, `tracking-label`, `.buehne`, `rounded-lg`, `rounded-md`; Abbau nach Dokument 06, Abschnitt 10 (Profillinie, Inszenierung, dekorative Glyphen, Lichthof nach F-04-6).
- **Quelle:** Dokument 06, Abschnitte 3 bis 8, 10, 11 und 13 (Schritte 3 bis 7); K-11, K-12.
- **Tests:** `schriftstufen.test.ts` grün; `font-mono` nur in einer Erlaubnisliste in `farbrollen.test.ts` (die Liste wird nur kürzer); je entfallenem Baustein ein Negativtest (Pfad existiert nicht, keine Einbindung); `globals.css` ohne `linear-gradient` und `radial-gradient` (strenger).
- **Abnahme:** keine Kicker in Sektionsköpfen, auf Karten nur die Themenzeile 14 px / 600 in `--accent` (K-11); Karten 16 px, Kategorie- und Fahrzeugklassen-Kacheln 12 px (K-12); S1 bis S8 ohne neuen Befund, kein Radius auf mehr als 40 % der Flächen.

### AP-05 · Bildablage, Bildkarte, Seitenverhältnis 15:26, `next.config`

- **Dateien:**
  - Ablage `src/bilder/<ordner>/` mit den Ordnern `hero`, `aufgaben`, `fahrzeugklassen`, `kategorien`, `leistungen`, `karten`, `ratgeber`, `baender`; Dateien `sm24-<id>-<slug>.webp`.
  - Bildkarte `src/bilder/bildkarte.ts` mit dem Typ `KartenBild` (`id`, `datei`, `mobil?`, `alt`, `kiGeneriert`, `symbolbild`, `ziel`, `fokus?`, `variante`, `freigestellt?`). Der Alt-Text steht dort ohne Zusatz; den Zusatz hängt die Komponente an.
  - `src/lib/types.ts:21` additiv um `'15/26'`; `src/components/ui/bild-flaeche.tsx` entsprechend. 21/9 gibt es schon (K-26).
  - `next.config.ts` additiv: `images: { formats: ['image/avif', 'image/webp'], qualities: [60, 75, 85] }`; `deviceSizes`, `imageSizes` und die Content-Security-Policy bleiben.
  - `_werkstatt/ausbau/BILDRECHTE.md` und `_werkstatt/ausbau/BILDPROMPTS.md` (neu) mit den Spalten aus Dokument 17, Abschnitt 5.11: nur Kürzel und Datum, keine Uhrzeiten, keine Download-Zeiten, keine Nutzungswerte, keine Kontonamen außer K1 bis K5 oder `API`.
- **Quelle:** Dokument 17, Abschnitte 5.5 bis 5.7, 5.11 und 8; Dokument 01, Anhang F, Festlegungen 6 und 7; K-03, K-26; D-BILDWEG.
- **Tests:** `src/bilder/bildkarte.test.ts` (neu) mit den zehn Prüfungen aus Dokument 17, Abschnitt 5.7 (IDs nur aus Dokument 12, Anhang A; keine verwaiste und keine fehlende Datei; nur `.webp`; höchstens 800 KB; Maße je Familie mit 1 % Toleranz; Hero mit `mobil` in 15:26; Regeln für `alt`; `kiGeneriert` wahr bei H, A, K, F, L, C, R, B; `symbolbild` bei K19 bis K21; Import nur durch Bildrahmen und Hero; kein Bild in `opengraph-image.tsx` oder Strukturdaten); `bildkarte-matrix.test.ts` (neu, EK-01: Seiten der Matrix aus Dokument 12, Abschnitt 2, gegen die Bildkarte; Ausnahmen E01 bis E08 und Zeilen ohne Bild als Liste im Test); Prüfung „jede Datei unter `src/bilder/` hat eine Zeile in `BILDRECHTE.md`“.
- **Abnahme:** Build mit leerer Karte grün; Zeile 1 bis 3 der Prüfung „Vor jedem Commit“ aus Dokument 17, Abschnitt 5.12, automatisiert.

### AP-06 · Bildrahmen, KI-Etikett, Hero mit Art Direction

- **Dateien:** `src/components/ui/bildrahmen.tsx` (neu: `bildId`, `ratio`, `sizes` Pflicht, `lcp`, `einpassen`, `radius`, `etikett`); `src/components/ui/ki-hinweis.tsx` (neu, mit `altMitHinweis(alt, ki, kaufweg)` nach Dokument 05, Abschnitt 4.7); `src/components/start/hero.tsx` (neu: `getImageProps` je Fassung, `<picture>` mit Umschaltung bei 768 px, Skizze in Dokument 17, Abschnitt 5.6).
- **Quelle:** Dokument 07, Abschnitte 6, 19 und 20; Dokument 17, Abschnitte 5.6, 5.8 und 5.9; Dokument 05, Abschnitt 4; K-09, K-28.
- **Tests:**
  - `bildrahmen.test.tsx`: höchstens ein `lcp` je Seite; immer `sizes`; `loading="eager"` und `fetchPriority="high"` nur bei `lcp`; kein `priority`; Rangfolge Echtfoto vor KI-Bild vor Funktionszeichnung, sonst `null` und Fassung ohne Bild.
  - `ki-hinweis.test.tsx`: Wortlaut genau „KI-generiert“ oder „KI-generiert · Symbolbild“; Alt-Zusatz „(KI-generiert)“ oder „(KI-generiert, Symbolbild)“; Etikett im Bild nur ab 240 px Breite und 160 px Höhe der Darstellung, sonst Zeile im Kachelfuß mit 14 px; Kontrast mindestens 4,5:1; nie „echtes Foto“ oder „nicht KI-generiert“; nie an einem Echtfoto.
  - `hero.test.tsx`: zwei Quellen, Umschaltung bei 768 px, genau ein LCP-Bild, Etikett 128 px über der Unterkante, mobil 72 px.
- **Abnahme:** EK-02 und EK-06 im Code belegt; kein KI-Bild kann ohne Etikett auf eine Seite kommen.

### AP-07 · Payload-Feld `kiGeneriert`

- **Dateien:** `src/payload/collections/Medien.ts` (Checkbox `kiGeneriert`, Standard „Nein“); additive Migration (neue Spalte mit Standardwert, kein `DROP`, kein `ALTER TYPE`); `src/payload-types.ts` über `sicher.sh -- npm run generate:types`; JSON-Rückfall: fehlendes Feld gilt als „Nein“; der Bildrahmen liest das Feld bei Medien.
- **Konflikt mit `mitWortmarke`:** Ist `kiGeneriert` „Ja“, ist `mitWortmarke` gesperrt (Validierung am Feld). Ein KI-Bild trägt nie die Wortmarke; die Wortmarkenfassung ist nur für eigene Fotos (heutige Feldbeschreibung). Bestehende Medien sind eigene Fotos und bleiben „Nein“.
- **Quelle:** Dokument 01, Anhang F, Festlegung 12; Dokument 17, Abschnitte 5.8 und 5.9; G6.
- **Tests:** `src/lib/data/medien.test.ts` erweitert (Feld vorhanden, Standard „Nein“, Kombination mit `mitWortmarke` abgelehnt, `medienFuerSeite` liefert bei KI-Bild keine Wortmarkenfassung); DB-Test mit `sicher.sh --pg -- npm run test:db`; Seed zweimal hintereinander mit gleichem Ergebnis.
- **Abnahme:** Migration additiv; JSON-Modus ohne Datenbank unverändert lauffähig; Feldbeschreibung als Entwurf (D-TEXTE).

### AP-08 · Topbar und Kopf

- **Dateien:** `src/components/layout/topbar.tsx` (neu), `src/components/layout/site-header.tsx`, `src/app/(site)/layout.tsx`.
- **Inhalt:** Topbar am Desktop 36 px, mobil 44 px (K-13), Erreichbarkeit nur im Wortlaut aus `src/lib/erreichbarkeit.ts`, Telefonlink aus den Einstellungen. Kopf am Desktop: Menüknopf, Wortmarke, Suchfeld (oder Ersatzknopf), drei beschriftete Symbole, nicht fixiert. Mobil: Wortmarke vollständig, zwei Symbole „Warenkorb“ und „Menü“ (K-14), Suchzeile nach dem Kopf (K-15); der Kopf scrollt weg und kommt beim Hochscrollen kompakt wieder (Dokument 11, Abschnitt 3).
- **Quelle:** Dokument 07, Abschnitte 1 und 2; Dokument 11, Abschnitte 2 und 3; K-13 bis K-15; D-NAV; F-03-2.
- **Tests:** `src/app/(site)/layout.test.ts` (die Erwartung `fixed` steht heute in Zeile 50) fachlich nach Dokument 11, Abschnitt 16, helle Fläche weiter geprüft; `kopf-verhalten.test.ts` (neu: Zustände voll, weg, kompakt; Schwelle; aus in Abläufen; ohne Übergang bei reduzierter Bewegung); `area-theme.test.ts:245-250` für die „24“ bleibt ohne Freigabe F-04-1.
- **Abnahme:** Wortmarke bei 320 px vollständig; kein Layoutsprung durch Höhenwechsel (CLS); Erreichbarkeit wörtlich.

### AP-09 · Menü

- **Dateien:** `src/components/layout/menue.tsx` (neu), `src/lib/navigation.ts`.
- **Inhalt:** Desktop als Flyout in drei Spalten; mobil als Vollbild-Dialog (K-16) mit Suche oben, fünf Gruppen ohne Fach-Icons und ohne Mono, Hauptknopf, „Anrufen“, drei Erreichbarkeitszeilen im Wortlaut; Fokusfalle, Escape, Rückgabe des Fokus an den Menüknopf.
- **Quelle:** Dokument 07, Abschnitt 3; Dokument 11, Abschnitt 4; Menügruppen nach Dokument 08, Abschnitt 24.
- **Tests:** `menue.test.tsx` (neu, nach Dokument 11, Abschnitt 16); `a11y.mjs` ohne Verstoß „critical“ oder „serious“.
- **Abnahme:** jedes der 15 Hub-Ziele im Menü erreichbar.

### AP-10 · Seitensuche

- **Dateien:** `src/lib/suche/index.ts`, `src/components/suche/seitensuche.tsx`, `src/app/(site)/suche/page.tsx` (alle neu).
- **Inhalt:** Index beim Build aus Leistungsseiten, Ratgeber, Code-Serien und Fahrzeugmarken; Vorschläge ab drei Zeichen; keine Datenbank, keine Speicherung und keine Weitergabe der Suchbegriffe; Ergebnisseite `noindex`, nicht in der Sitemap; vor der Freigabe nur in der Vorschau. Die Fahrzeugsuche nach Dokument 18 (S1 bis S8) kommt erst mit AP-F05.
- **Quelle:** Dokument 07, Abschnitt 4; F-03-5, F-07-3.
- **Tests:** `seitensuche.test.tsx` (Combobox: Pfeiltasten, Enter, Escape, `aria-activedescendant`); `suche-index.test.ts` (Abdeckung, keine Preise im Index, Größe gemessen); `src/app/sitemap.test.ts` und `src/app/(site)/seitenstruktur.test.ts` grün.
- **Abnahme:** „zyl“ liefert die Zylinder-Seiten; eine Fahrzeugmarke liefert ihre Seite; ohne Freigabe der Ersatzknopf.

### AP-11 · Kacheln, Karten und Bausteine

- **Dateien:** `src/components/start/aufgaben-kacheln.tsx`, `src/lib/start/aufgaben.ts`, `content/startseite.json` (neu, JSON-Rückfall), `src/components/ui/kategorie-kachel.tsx`, `src/components/autoschluessel/fahrzeugklassen.tsx`, Karte 16:10 nach Dokument 07, Abschnitt 9 (Dateiname nach Abschnitt 11.2 i), `src/components/shop/produkt-karte.tsx`, `src/components/ui/schritt-pillen.tsx`, `src/components/ui/wischleiste.tsx`, `src/components/layout/band-dunkel.tsx`, `src/components/layout/section.tsx` (Sektionskopf ohne Kicker), `src/components/ui/accordion.tsx`, `src/components/ui/badge.tsx`, `src/components/ui/alert.tsx` (Hinweiskasten `nachweis`), `src/components/forms/controls.tsx`, `src/components/ui/button.tsx`.
- **Quelle:** Dokument 07, Abschnitte 5 und 7 bis 22; Dokument 06, Abschnitt 5; K-09 bis K-12. Die versetzte dunkle Fläche (Dokument 07, Abschnitt 14) wird nicht gebaut, solange F-05-2 nicht anders beantwortet ist.
- **Tests:** `aufgaben-kacheln.test.tsx` (Teil von 3.1), Tests je Baustein (`kategorie-kachel`, Karte 16:10, `schritt-pillen`, `wischleiste` als Region mit `tabindex="0"` und Namen), Test des Hinweiskastens (Text der Roten Linie R13 unverändert aus den Daten), Feldtest (Schrift mindestens 16 px, `--input` mindestens 3:1).
- **Abnahme:** KI-Hinweis nach K-09 an jeder Kachel; Badges nur nach F-04-4 und höchstens eines je Karte; S5 und S6 ohne Befund.

### AP-12 · Fuß und mobile Aktionsleiste

- **Dateien:** `src/components/layout/site-footer.tsx`, `src/components/layout/mobile-action-bar.tsx`.
- **Inhalt:** Fuß auf `--surface-sunken` (K-23), Spalten nach Dokument 07, Abschnitt 24; mobil „Leistungen“ und „Service“ zugeklappt, „Werkstatt und Kontakt“ und „Rechtliches“ offen (F-11-3); Widerrufsknopf sichtbar; Pflichtangaben wörtlich. Aktionsleiste nach D-LEISTE, nie zusammen mit Ablauf-, Warenkorb- oder Kaufleiste.
- **Quelle:** Dokument 07, Abschnitte 24 und 25; Dokument 11, Abschnitte 5 und 9.
- **Tests:** `area-theme.test.ts:240` bleibt; `mobile-action-bar.test.tsx` (neu: zwei oder vier Einträge nach D-LEISTE, 48 px, `tel:` aus den Einstellungen, Ausblendpfade); `funktionsliste.mjs` Fall F-11, mobiler Teil grün.
- **Abnahme:** Spalte „Leistungen“ führt alle Rubriken; nichts verdeckt das Seitenende.

### AP-13 · Hinweisfelder nach K-27

- **Dateien:** `src/app/(site)/autoschluessel/page.tsx:66`, `src/components/autoschluessel/key-kinds.tsx:67` und alle weiteren Bildplatz-Hinweise (`note` an Objekten mit `motif`) in `src/` und `content/*.json` ohne `content/startwerte/`, die ein eigenes Werkstattfoto versprechen. Ein Suchlauf am 05.12.2026 fand rund 30 solche Stellen in `src/` und rund 64 in `content/` (Heuristik, nicht einzeln geprüft).
- **Inhalt:** Der Hinweis beschreibt, was die Stelle zeigen wird, ohne eine Herkunft zu versprechen: Echtfoto (E01 bis E08) oder gekennzeichnetes KI-Bild nach K-28. Sichtbare Texte (geprüft über die Stellen, die `note` ausgeben, etwa `service-article.tsx:175` und `photo-upload.tsx:310`) sind Entwürfe unter D-TEXTE; reine Redaktionshinweise ändert CODE direkt.
- **Quelle:** K-27, K-28; Dokument 12.
- **Tests:** `bildplatz-hinweise.test.ts` (neu): kein Bildplatz-Hinweis enthält „Eigene Werkstattaufnahme“, „Eigene Aufnahme“ oder „aus der Werkstatt“, solange die Bildkarte dort ein KI-Bild führt; Seed zweimal gleich.
- **Abnahme:** 0 Fundstellen; keine Leistungsbeschreibung, kein Preis, kein Rechtstext geändert (G9).

### AP-14 · Musterseite Startseite

- **Abhängig von:** AP-06, AP-08 bis AP-13; Bilder der Priorität 1 (H, A, K01 bis K04, K07 bis K09, F) und für die vollständige Seite K05, K06, K10 bis K14 und R01 bis R04 aus P4 (Dokument 01, Abschnitt 5.3); D-HUB für den Wechsel auf `/`.
- **Dateien:** vor D-HUB `src/app/(site)/vorschau/startseite/page.tsx` (neu); danach `src/app/(site)/page.tsx`; `content/startseite.json`.
- **Inhalt:** Seitenplan nach Dokument 08, Abschnitte 1 bis 21: Topbar, Kopf, Hero mit H1 (Entwurf F-08-1), einem Hauptknopf und einem Textlink, sechs Aufgaben-Kacheln, Kategorieraster (K11 nach K-20), Fahrzeugklassen, Konfiguratoren, Messhilfe, Direkt bestellen (F-08-2), Beratung, Ratgeber (Spaltenzahl nach Dokument 08, K-30), FAQ mit fünf Bestandsfragen (sechste nach F-08-6), Fuß. Nicht bauen: Band „Beliebte Produkte“ (F-03-4), Bewertungen und Siegel ohne Beleg (F-03-6), Zahlarten außerhalb von Fuß und Kasse (F-03-7). Lücken zeigt CODE sichtbar markiert, nie mit fremden oder erfundenen Bildern.
- **Tests:** Abschnitt 3.1; `startseite.test.tsx` (Reihenfolge der Abschnitte, eine H1, genau ein LCP-Bild, KI-Zeilen); `hub-ziele.test.ts`; `seitenstruktur.test.ts`, `canonical.test.ts`, `seo-canonical.test.ts` grün; keine FAQ-Strukturdaten auf der Startseite (F-08-7, R8).
- **Abnahme:** PR-01 bis PR-06, PR-09 und PR-10 ohne offenen Befund B1 bis B3; EK-05 (LCP unter 2,5 s, CLS unter 0,1, mobil, Median aus drei Läufen).

### AP-15 · Musterseite `/autoschluessel`

- **Abhängig von:** AP-06, AP-11, AP-13; Bilder L01 bis L14 (Prioritäten 1 und 2).
- **Dateien:** `src/components/layout/page-header.tsx`, `leistungs-vorlage.tsx` (neu, Ort nach Dokument 09, Abschnitt 2), `src/app/(site)/autoschluessel/page.tsx`, `src/app/(site)/autoschluessel/nachmachen/page.tsx` (zweite Musterseite nach Dokument 09, Abschnitt 6).
- **Inhalt:** Vorlage Leistungsseite nach Dokument 09, Abschnitt 2; Kopfbild L01 (Abschnitt 11.2 e); Hinweiskasten zur Roten Linie R13 direkt unter dem Kopf mit dem Bestandstext (`autoschluessel/page.tsx:230-231`); Ablauf als Schrittpillen; Preise unverändert; Zeichnungen nach Dokument 09, Abschnitt 4 nur, wo sie eine Funktion haben.
- **Tests:** `src/components/layout/page-header.test.tsx` nach Dokument 06, Abschnitt 14; `leistungs-vorlage.test.tsx` (neu: Reihenfolge, eine H1, kein FachIcon, keine Augenbraue, kein `sm24-nummer`, höchstens ein dunkles Band, höchstens ein `fetchPriority="high"`, Hinweiskasten auf allen Routen der Liste in Dokument 09, Abschnitt 3, einschließlich `/service-und-termin/vor-ort`); Preis-Schnappschuss grün.
- **Abnahme:** PR-07 und PR-08 ohne offenen Befund B1 bis B3; EK-05.

### AP-16 · Mobilfassung und Prüfrahmen

- **Dateien:** Komponenten aus AP-08 bis AP-12; `src/app/(pruefung)/pruefrahmen/page.tsx` mit eigenem schlichtem Layout (neu, F-11-6), `noindex`, nicht in der Sitemap, auf der Live-Seite 404 über `pruefhinweiseZeigen()` (Abschnitt 11.2 g).
- **Inhalt:** Dokument 11, Abschnitte 1 bis 15: Raster und Ränder, Sicherheitsabstände, `sizes` je Familie, Trefferflächen 44 px, Schrift mindestens 14 px, Felder mindestens 16 px, kein waagerechter Überlauf.
- **Tests:** `bildsatz.mjs`, `a11y.mjs` und `slopscan.mjs` zusätzlich bei 320, 375 und 414 px; `pflichttests.mjs --geraete iphone,android`; Tests der Ablaufleiste nach Dokument 11, Abschnitt 16; `sitemap.test.ts` und `seitenstruktur.test.ts` mit dem Prüfrahmen grün (Folgen unsicher, prüfen).
- **Abnahme:** EK-04 auf allen geprüften Seiten; PR-10.

### AP-17 · Messung der Musterseiten und H-6

- **Inhalt:** Messwerte zu EK-05, EK-06, EK-10 und EK-12 (Abschnitt 8); Bildschirmfotos mit `bild.mjs <pfad> --ganz` bei 390 und 1440 px als Ersatz und Beleg; Prüfbericht für H-6 mit Befundliste, Textentwürfen (D-TEXTE) und den offenen Punkten D-NAV, D-LEISTE, D-KATEGORIEN, F-03-2 und F-03-5.
- **Abnahme:** EK-07 (Freigabe im Seitenpanel und Bestätigung im Chat von CODE); Eintrag in `ENTSCHEIDUNGEN.md`.

### AP-18 · Übrige Leistungsseiten (nach H-6)

- **Reihenfolge** nach Dokument 09, Abschnitt 6: übrige Autoschlüssel-Leistungen und Assistent; Fahrzeugklassen; Gehäuse und Customizing; Code, Vorlage, Einschicken; Zylinder und Schließanlagen; Zutritt; Tür; Sicherheit; Service, Kontakt, Partner, Beratung; Ratgeber, Tutorials, Standorte; Rechtliches (nur Aussehen, Text wörtlich); 404.
- **Tests:** `leistungs-vorlage.test.tsx` auf allen Routen; `page-header.test.tsx`; Negativtests beim Abbau; die Eigenschaften `eyebrow`, `bereich`, `rubrik`, `visual` aus `PageHeader` erst entfernen, wenn kein Suchlauf mehr eine Verwendung findet.
- **Abnahme:** PR-11, PR-16, PR-17 und PR-19 je Gruppe ohne offenen Befund B1 bis B3; EK-01 und EK-09 je Gruppe.

### AP-19 · Shop, Konfiguratoren, Warenkorb, Kasse (nur Aussehen)

- **Dateien:** Dokument 10, Abschnitte 2 bis 7 (Shop-Übersicht, Artikellisten, Artikelseite, fünf Konfiguratoren, Warenkorb, Kasse). Keine der Logikdateien aus Dokument 10, Abschnitt 1.
- **Tests:** Kassentests aus Dokument 10, Abschnitt 8.1, ohne Änderung grün; Preis-Schnappschuss und gerenderte Beträge gleich; Darstellungstests nur fachlich (Texte, Rollen, `aria-live`, Ziele, Beträge und Sperrzustände bleiben wörtlich).
- **Abnahme:** PR-13, PR-14, PR-15; K07 und K19 bis K21 mit „KI-generiert · Symbolbild“; kein generiertes Bild eines bestimmten Herstellermodells; Kasse nie abgesendet (G5).

### AP-20 · Fahrzeugdatenbank und Annahme der Fahrzeuglose

Teilpakete aus Dokument 18, Abschnitt 9. Projektbefehle über die Datenweiche; Prüfungen nie gelockert.

| AP-F | Inhalt | hängt ab von | Tests | Abnahme | Entscheidung |
|---|---|---|---|---|---|
| AP-F01 | Entscheidungseintrag zu Dokument 18; Branch nach LEITSTAND | | | Eintrag vorhanden | D-FZ-01 bis D-FZ-14 vorgelegt |
| AP-F02 | Datenmodell additiv: Typen, Felder in `src/payload/collections/Fahrzeugreihen.ts`, Migration, Versionen | F01 | Schematest: neue Felder optional außer `kennung` und `belege`; Migration ohne `DROP` und `ALTER TYPE` | alter Katalog lädt unverändert; Reihen-IDs vorher gleich nachher | D-FZ-07, D-FZ-10 |
| AP-F03 | Prüfskript P1 bis P12, Import mit `--trocken`, Seed-Abgleich | F02 | Fixture: 5 Beispielzeilen aus Dokument 19 bestehen; je Fehlerregel eine Negativzeile scheitert mit Regelnummer; je Warnfall aus P11 eine Warnung; zweiter Lauf ergibt gleiches JSON | 100 % der Negativzeilen abgelehnt; Import idempotent; nie `bestaetigt` aus dem Import | |
| AP-F04 | Handelsnamen aus FZ 2 als `suchbegriffe` statt verwerfen (`scripts/fahrzeuge-import-fz2.mjs:916-922`); Spalte „Typ-Schl.-Nr.“ prüfen und berichten | F02 | `scripts/fahrzeuge-import-fz2.test.ts:270` fachlich: der Name bleibt als Suchbegriff | Bericht an den Inhaber | D-KBA, D-FZ-03 |
| AP-F05 | Suche nach S1 bis S8; vorhandene Logik `entsprichtReihe` und Wortlisten aus `fahrzeuge-import-fz2.mjs` wiederverwenden | F02, F04 | Teil A der Testliste; `src/lib/fahrzeuge/fahrzeuge.test.ts` grün | alle 76 Anfragen aus Teil A unter den ersten 3, die mit „Platz 1“ auf Platz 1 | D-FZ-14 |
| AP-F06 | Index und Route (S9) | F05 | Index enthält Generationen nur für sichtbare, geprüfte Einträge | Größe gemessen; höchstens 100 KB gzip oder Aufteilung je Marke | |
| AP-F07 | Suchfeld als Combobox (S7) | F05 | Pfeil, Pfeil, Enter wählt Treffer 2; Escape schließt; `aria-activedescendant` | `a11y.mjs --routen /autoschluessel/anfrage --geraet beide`: 0 „critical“, 0 „serious“ | |
| AP-F08 | Klickpfad und Baujahr; Kappung `Math.max` in `src/app/(site)/autoschluessel/anfrage/assistent.tsx:478` entfernen | F02 | Test über den echten Katalog; Baujahrliste Golf IV beginnt 1997 trotz `yearFrom` 2003 | alle 1.004 Pkw-Reihen im Klickpfad, alle 72 Marken, die 12 häufigsten oben | D-FZ-13 |
| AP-F09 | „Mein Fahrzeug fehlt“ mit freiwilliger HSN und TSN | F02 | HSN genau 4 Ziffern, TSN 3 bis 10 Zeichen; Werte im PDF-Zusammenfassungsblock | Fahrzeugschein-Upload bleibt Pflicht (Rote Linie R13, bestehender Test grün) | D-FZ-02, D-KBA |
| AP-F10 | Klassen `nutzfahrzeug`, `leichtfahrzeug`, Klassenübergriff in der Suche | F05 | Tests A71 und A72 fachlich | nur nach D-FZ-04 | D-FZ-04, D-FZ-12 |
| AP-F11 | Admin: Spalten, Filter, Rechte für Schlüsseldaten | F02 | Rolle Team kann `bestaetigt` nicht setzen | Zugriffstest grün | D-FZ-06 |
| AP-F12 | Teil B der Testliste je Los aktivieren | F03, F05, je Los | passende B-Zeilen | jede aktivierte B-Anfrage unter den ersten 3 | D-FZ-01 |
| AP-F13 | Quellenvermerk nach Dokument 18, Abschnitt 5.2 | F02 | `src/components/autoschluessel/fahrzeug-ziel.test.ts` | nur nach D-FZ-05 | D-FZ-05 |

**Annahme je Fahrzeuglos (P6):** CODE liest die CSV-Datei (`fahrzeuge-generationen-<los>-<JJJJMMTT>.csv`, K-08) vom Übergabeweg, legt sie unter `_werkstatt/ausbau/daten/fahrzeuge/` ab (ignoriert), prüft mit dem Prüfskript aus AP-F03 (P1 bis P12, Dokument 19, Abschnitt 6.2), nennt für die Stichprobe zufällig 10 % der Zeilen, mindestens 3, und antwortet `[CODE] F19-nn · angenommen · …` oder `[CODE] F19-nn · zurück · <Regel> in Zeilen …`. Erstes Los (F19-01a, F19-01) vollständig, danach Takt nach Dokument 02, Abschnitt 5.3. Committet wird nur der abgeleitete Katalog, nie die CSV. Ohne D-FZ-01 nur Import mit `--trocken` (F-20-5).

### AP-21 · Bildannahme je Los und Einbau

Wiederkehrend ab P1; Einzelheiten in Abschnitt 5 und Dokument 17, Abschnitte 1, 2, 4, 5 und 7.

- **Tests je Einbau:** `bildkarte.test.ts`, `bildkarte-matrix.test.ts`, `bildrahmen.test.tsx`, `ki-hinweis.test.tsx`; Abnahme EA-1 bis EA-7 nach Dokument 17, Abschnitt 7.2.
- **Abnahme:** je Familie ein Commit mit Endbildern, Bildkarte, `BILDRECHTE.md` und `BILDPROMPTS.md`; kein Entwurf im Commit.

### AP-22 · Abschluss

- **Inhalt:** Abbau verbliebener Altbausteine nur, wenn kein Suchlauf eine Einbindung mehr findet; `IntentHub` und Hub-Daten bleiben bis zum Livegang (Umkehrprobe). `BILDRECHTE.md` vollständig; Protokollabgleich; Liste fehlender Echtfotos; Restbefunde; Slop-Audit S1 bis S9 über alle Hauptansichten; `reste.mjs`, `onpage.mjs`, `konsole.mjs`; Abnahmekette `abnahme.sh`.
- **Abnahme:** AB-01 bis AB-06; EK-12 bis EK-15; H-7.

---

## 5. Aufgaben von CODE im Bildablauf

| Phase | CODE tut | Ergebnis, Antwort |
|---|---|---|
| **P0 Einrichtung** | Übergabeweg mit CHROME festlegen (Rang 1 Ordner-Verbindung, Rang 2 Upload in den Chat, Rang 3 Drive-Ordner, Dokument 17, Abschnitt 3); Arbeitsordner anlegen (AP-01); Einrichtungsbericht lesen. | `[CODE] E-08 · bestätigt` nur als Rückmeldung; H-0 gibt der Nutzer frei. |
| **P1 Probelauf** | Drei Dateien (A01a, A01b, einmal „Mit Pro wiederholen“, K-07) und die Übergabeprobe mit zwei Dateien annehmen; SHA-256 vor und nach der Übergabe vergleichen (PL-10); Dateiformat, Pixelmaße, Größe (PL-03); Seitenverhältnis gegen höchstens 1 % Abweichung (K-06); sichtbares Zeichen (PL-04); C2PA im Original und nach `sharp` (PL-09). Bericht `probelauf-h1.md` mit Hochrechnung nach Dokument 16, Abschnitt 3.3, und Empfehlung zu D-GENWEG. | `[CODE] PL-10 · Antwort · Bericht liegt in pruefung · Empfehlung …`; H-1. |
| **P2 Musterrunde** | M-01 bis M-12 annehmen und nach Dokument 17, Abschnitt 1.2, prüfen (A01 und A02 nach K-01, H01a, H02a, H03a je Desktop und Mobil). Kontaktbogen mit `sicher.sh -- node _werkstatt/ausbau/werkzeuge/kontaktbogen.mjs --bilder <ordner> --ziel _werkstatt/ausbau/bilder/arbeit/kontaktbogen/h2.jpg --spalten 4 --titel "Musterrunde"`. **Zwei Vorschaubilder der Startseite:** lokaler, nicht committeter Stand der Vorschau-Route mit den Mustern (A02 im jeweiligen Akzent, Hero H01a), einmal Variante A, einmal Variante B; je erster Bildschirm bei 1440 px mit `bild.mjs /vorschau/startseite --geraet desktop` (zusätzlich 390 px, wenn vorhanden). Danach Arbeitsstand verwerfen. Ist die Vorschau-Route noch nicht so weit, genügt der erste Bildschirm aus Kopf, Hero und Kacheln (AP-06, AP-08, AP-11). | Kontaktbogen und Bilder im eigenen Chat und in `~/SM24-Bilder/pruefung/`; `[CODE] M-12 · Antwort · …`; H-2. |
| **P3 bis P5 Lose** | Je Los nach Dokument 17, Abschnitt 7.1: Dateien zählen, SHA-256, Zuordnung über Download-Zeit, Pixelmaße und Merkmale (Abschnitt 4), Prüfung je Bild (Abschnitt 1.2): Format höchstens 1 %, kein Zeichen, keine Schrift, keine Marke, kein Gesicht; Hero mit MS-1 in der Textzone (Desktop links, mobil obere 65 %, K-04, K-05). Antwort `bestätigt` oder `korrigieren` mit Bild-ID und Grund. Erstes Los jeder Phase vollständig, danach höchstens ein Los ohne Antwort (K-24). Nach dem letzten Los: Kontaktbogen je Familie mit Alt-Text-Entwurf und Empfehlung je Motiv (F-17-2). | `[CODE] G-P1-nn · bestätigt` oder `· korrigieren · …`; H-3, H-4, H-5. |
| **Einbau nach Auswahl** | Erst nach Bestätigung der Auswahl im Chat von CODE: umbenennen (Endname aus Dokument 12, Anhang A, und Spalte `datei_final` in `auftraege.csv`), Zuschnitt mit Bildschwerpunkt, Freistellen der K-Bilder, Export von Master und Auslieferungsbreiten mit `sharp`, Ablage in `src/bilder/<ordner>/`, Eintrag in Bildkarte, `BILDRECHTE.md`, `BILDPROMPTS.md`; Prüfkette; Übergabe an den Orchestrator zum Commit je Familie. Motive mit „neu“ kommen als Nachbesserungslos vor die nächste Phase. | AP-21. |
| **Plan B (API)** | Nur bei D-GENWEG = B und Ausnahme nach F-20-3. Paket-Kopie nach Abschnitt 2.1; Prompts neu erzeugen und abgleichen: `python3 -I _werkstatt/ausbau/bilder/arbeit/paket/werkzeuge/prompts_extract.py _werkstatt/ausbau/bilder/arbeit/paket _werkstatt/ausbau/bilder/arbeit/prompts-abgleich`, dann Prüfsummen gegen `prompts/` und `auftraege.csv` des Pakets (müssen gleich sein). Skript unter `_werkstatt/ausbau/werkzeuge/` mit `fetch`, dieselben Prompttexte aus `prompts/`, Reihenfolge und Lose aus `auftraege.csv`, Seitenverhältnis als Parameter. Schlüssel nur als Netzwerk-Geheimnis, das der Inhaber selbst hinterlegt; nie in Datei, `.env`, Chat oder Repository (G4). Kostenbremse unter der Obergrenze (F-16-3), Stand in jeder Losmeldung. Ausgaben nur im ignorierten Arbeitsordner; Protokoll mit Konto `API`. Danach wie P3 bis P5. | Losmeldungen von CODE an den Nutzer; CHROME arbeitet an P6 und P7. |
| **P6** | Annahme der Fahrzeuglose (AP-20). | `angenommen` oder `zurück`. |
| **P7** | Vorschau nach F-20-1 bereitstellen; auf PR-Meldungen antworten; bei `blockiert` zuerst beheben. | `[CODE] PR-nn · bestätigt` oder `· korrigieren`. |
| **P8** | AB-01 bis AB-06 mit CHROME. | Abschlussbericht; H-7. |

---

## 6. Prüfkette

### 6.1 Reihenfolge je Arbeitspaket

Nur vorhandene Skripte aus `package.json`:

1. `sicher.sh -- npm run typecheck`
2. `sicher.sh -- npm run lint`
3. `sicher.sh -- npm run test:unit`
4. `sicher.sh --pg -- npm run test:db` (bei Änderungen an Payload, Migration, Seed oder Datenzugriff; sonst in Schritt 8)
5. `sicher.sh --json -- npm run build`
6. `_werkstatt/ausbau/werkzeuge/server.sh start` (nach neuem Build `server.sh neu`)
7. Seitenwerkzeuge für die betroffenen Routen über die Datenweiche: `a11y.mjs`, `slopscan.mjs`, `stil.mjs`, `konsole.mjs`, `bildsatz.mjs`; für die Musterseiten zusätzlich `lighthouse.mjs --routen /,/autoschluessel --laeufe 3 --profil mobil` oder `leistung.mjs`
8. Vor der Übergabe zum Commit: `bash _werkstatt/ausbau/werkzeuge/abnahme.sh <kennung>` (Typprüfung, Lint, Unit-Tests, Datenbanktests, Build; Rückgabe 0 nur, wenn alles grün ist)

### 6.2 Commit und Push

- Agenten committen nie. Der Orchestrator committet je Arbeitspaket mit Paketkennung und pusht nur auf den Arbeitsbranch (und `rettung/*`), nie auf `main`, nie mit force, ohne Änderung der Git-Konfiguration (G2).
- Jede Teständerung steht mit „fachlich: Dokument NN, Abschnitt X“ im Commit-Text.
- Vor jedem Commit: `git status` und `git diff --cached --stat`; unter `src/bilder/` nur `.webp`; kein Dateiname mit `_v1_`, `Gemini_` oder Kontokürzel; keine PNG- oder JPEG-Datei aus der Bildproduktion; keine Uhrzeit, kein Nutzungswert, kein Kontoname in `BILDRECHTE.md` oder `BILDPROMPTS.md`; keine CSV der Fahrzeuglose (G13).

### 6.3 Slop-Audit S1 bis S9

Werkzeuge: `slopscan.mjs` (S1 bis S8, beide Geräte), `stil.mjs --quellen` (S9). Bericht vorher und nachher je Hauptansicht und Gerät unter `_werkstatt/ausbau/berichte/` nach LEITSTAND.

| Regel | Inhalt | Ziel |
|---|---|---|
| S1 | Schriften aus der Standardliste | 0; nur IBM Plex Sans, Plex Mono nur für Codes und Maße |
| S2 | Farben außerhalb der Tokens, Lila und Indigo, Tailwind-Farbklassen | 0 |
| S3 | Verlauf, Verlaufstext, Glas, Blur über 20 px, Canvas | 0 |
| S4 | Icon-Klassen, Emojis | 0 |
| S5 | mehr als 40 % gleicher Radius, Standardschatten, Vergrößerung beim Überfahren | 0; Abwägung nach Dokument 06, Abschnitt 5 |
| S6 | zweites Raster gleich gebauter Icon-Karten | 0; Bildkacheln sind keine Icon-Karten, Abwägung im Bericht |
| S7 | Zier-SVG über die ganze Breite | 0 |
| S8 | Einblendungen auf mehr als einem Drittel der Sektionen | 0 |
| S9 | Schreiben: Gedankenstrich, Ausrufezeichen, Emoji und weitere Merkmale | keine neuen Befunde; Bestandstexte nach F-08-3 vermerkt |

---

## 7. Prüfschritte für CHROME (P7) und Abschluss (P8)

### 7.1 Rahmen

- Vorschau-Zugang nach F-20-1. Fragt die Seite nach Zugangsdaten: `blockiert`.
- Breite einstellen nach Dokument 11, Abschnitt 17.2 (Prüfrahmen oder Gerätesymbolleiste); in jeder Meldung `innerWidth × innerHeight` aus dem Lese-Skript nennen.
- Vor jeder Messung einmal bis zum Seitenende scrollen und zurück. Lese-Skript aus Dokument 11, Abschnitt 17.4, Kopfskript aus 17.5, Checkliste aus 17.6.
- Nichts absenden (G5). Einwilligung mit der ablehnenden Wahl schließen. Felder nur mit erkennbar erfundenen Werten und nur, wenn der Schritt es verlangt.
- Meldung: `[CHROME] PR-nn · erledigt | blockiert | Frage · Seite, Breite, Befund · Screenshots`. Screenshots heißen `pr-nn-<breite>-<teil>.png`. Nach jeder Meldung mit Befund wartest du auf `[CODE]`.

**Befundarten**

| Art | Bedeutung | Meldung | bis H-6 |
|---|---|---|---|
| B1 | Rote Linie, Grenze oder Recht verletzt: Nachweis fehlt (Rote Linie R13), Erreichbarkeit nicht im Wortlaut, KI-Bild ohne Kennzeichnung, Preis oder Rechtstext anders, ein Formular würde senden | sofort `blockiert` | muss behoben sein |
| B2 | Abnahmekriterium verfehlt: Überlauf, Kontrast, Schrift unter 14 px, Ziel unter 44 px, mehr als ein Vorrangbild, Element der Wegfall-Liste sichtbar | `erledigt` mit Befund | muss behoben sein |
| B3 | Abweichung vom Paket: Maß, Reihenfolge, Bild, Text, Zustand | `erledigt` mit Befund oder `Frage` | beheben oder begründen |
| B4 | Hinweis oder Vorschlag | `erledigt` mit Hinweis | nein |

### 7.2 Prüfschritte PR-01 bis PR-20

PR-01 bis PR-10 gehören zu den Musterseiten und gehen in den Prüfbericht für H-6. PR-11 bis PR-20 folgen nach H-6.

| PR | Seite | Breite | was prüfen | bestanden, wenn | Befundart |
|---|---|---|---|---|---|
| PR-01 | Startseite (vor D-HUB `/vorschau/startseite`), erster Bildschirm | 390 | Topbar 44 px mit Erreichbarkeit und Telefonlink; Kopf mit vollständiger Wortmarke und zwei Symbolen; Suchzeile; Hero im Hochformat; H1 ganz lesbar; ein Hauptknopf und ein Textlink; Oberkante der Kacheln sichtbar | Lese-Skript: `ueberlauf` false, `schriftUnter14` und `kiOhneHinweis` leer, `eager` und `fetchHigh` je 1 | B2, B3 |
| PR-02 | Startseite, erster Bildschirm | 1440 | Topbar 36 px; Kopf mit Menüknopf, Wortmarke, Suchfeld, drei beschrifteten Symbolen; keine Navigationszeile (D-NAV); Hero mit Text links auf dem dunklen Teil des Fotos; Kacheln überlappend | wie PR-01; nichts verdeckt die H1 | B2, B3 |
| PR-03 | Startseite, ganze Seite | 390 und 1440 | Reihenfolge der Abschnitte nach Dokument 08; Kategorien 2 × 6 mobil; Wischleisten mit Anschnitt; Bänder; FAQ; Fuß; kein Element der Wegfall-Liste (EK-03); keine Bewertungsbox, kein Siegel, kein schwebender Knopf | Lese-Skript ohne Befund auf allen Ausschnitten; Lücken sichtbar markiert, nie fremde Bilder | B2, B3 |
| PR-04 | Kopf, Menü, Suche | 390 und 1440 | Kopfverhalten mit dem Kopfskript (voll, weg, kompakt); Menü mobil als Vollbild-Dialog, Desktop als Flyout in drei Spalten; jede Gruppe öffnen; Escape schließt; Suche mit „zyl“ | Kopfskript liefert die erwarteten Zustände; Vorschläge erscheinen; `/suche` vorhanden oder Ersatzknopf nach Abschnitt 3 | B2, B3 |
| PR-05 | Aufgaben-Kacheln und KI-Etikett | 390 und 1440 | sechs Kacheln (mobil 2 × 3); ganze Kachel ein Link; kein Titel abgeschnitten; Zeile „KI-generiert“ mit 14 px an jeder Kachel; Etikett an großen Bildern; kein Etikett an Echtfotos; Alt-Text endet auf „(KI-generiert)“ | jedes KI-Bild mit sichtbarem Hinweis; `kiOhneHinweis` leer | B1 (Hinweis fehlt), sonst B3 |
| PR-06 | Hero-Kontrast und Erreichbarkeit | 390 und 1440 | H1 und Lead über die ganze Länge lesbar, ohne Überlagerung; KI-Etikett frei; Erreichbarkeit in Topbar, Menü und Fuß genau „24 Stunden erreichbar“, „Notdienst rund um die Uhr“, „Werkstatt und persönliche Beratung nach Terminvereinbarung“; nichts deutet einen rund um die Uhr geöffneten Laden an | Lese-Skript `erreichbarkeit` dreimal true; Text überall lesbar; Wortlaut gleich | B1 (Wortlaut), B2 (Kontrast) |
| PR-07 | `/autoschluessel`, ganze Seite | 390 | Kopfbild; Hinweiskasten Berechtigungsnachweis direkt unter dem Kopf (Rote Linie R13); Schrittpillen; Preise wie vorher; Lese-Skript | Kasten sichtbar und wörtlich; Preise gleich; Lese-Skript ohne Befund | B1, B2 |
| PR-08 | `/autoschluessel`, ganze Seite | 1440 | wie PR-07 am Desktop; ein Vorrangbild; dunkles Band höchstens einmal; dazu `/autoschluessel/nachmachen` als Stichprobe | wie PR-07 | B1, B2 |
| PR-09 | Tastatur und Fokus auf Startseite und `/autoschluessel` | 1440 | nur mit Tab, Umschalt+Tab, Enter, Leertaste, Escape: Sprunglink, Kopf, Menü, Suche, Kacheln, Akkordeon, Fuß; sichtbarer Fokusring; Fokusfalle im Menü; Fokus kehrt zurück | jedes Bedienelement erreichbar und sichtbar fokussiert; kein Fokus hinter einem Dialog | B2 |
| PR-10 | Umbruch Startseite und `/autoschluessel` | 360, 375, 320 | Lese-Skript je Breite; Wortmarke vollständig; Titel nicht abgeschnitten; Knöpfe volle Breite | `ueberlauf` false und `rechtsHinaus` leer bei allen drei Breiten | B2 |
| PR-11 | Rote Linie R13 in jedem Schlüsselweg | 390 | Kasten vor der ersten Eingabe auf: `/autoschluessel` mit Unterseiten und `/autoschluessel/anfrage`, `/motorradschluessel`, `/roller-und-kleinstfahrzeuge`, `/e-scooter`, `/seniorenmobile`, `/fahrradschluessel`, `/schluessel-nach-code`, `/schluessel-nach-vorlage`, `/schluessel-einschicken`, `/gleichschliessende-zylinder`, `/schliessanlagen` mit Konfigurator, `/bks-pz-88`, `/abus-magtec`, `/service-und-termin/vor-ort` (Bestandstext `vor-ort/page.tsx:179-183`) | Nachweis auf jeder Route sichtbar, Wortlaut aus den Daten | B1 |
| PR-12 | Fahrzeugauswahl `/autoschluessel/anfrage` | 390 und 1440 | „vw golf“, „Volkswagn Glf“, „audi a4 avant“, „bmw 320d“ in die Suche; Klickpfad Marke, Reihe; Baujahrliste; „Mein Fahrzeug fehlt“; nichts absenden | jede Anfrage findet das genaue Modell unter den ersten 3, „vw golf“ auf Platz 1; Golf IV ab 1997, sobald Generationen importiert sind; Fahrzeugschein bleibt Pflicht | B2, B3 (B1, wenn der Nachweis fehlt) |
| PR-13 | Shop: `/shop`, eine leere Kategorie, eine Artikelseite | 390 und 1440 | Kacheln und Leerzustand nach Dokument 10; Kaufleiste; „KI-generiert · Symbolbild“ in Kaufwegen; kein Bild eines bestimmten Herstellermodells ohne Echtfoto | Kennzeichnung vollständig; Beträge gleich | B1, B3 |
| PR-14 | Konfiguratoren | 390 | alle fünf Konfiguratoren bis zur Zusammenfassung; Nachweis vor der Auswahl; Preise wie vorher; Bauformbilder gekennzeichnet | Zusammenfassung erreichbar; Kasten sichtbar; Beträge gleich | B1, B2 |
| PR-15 | Warenkorb und Kasse | 390 und 1440 | Warenkorb mit drei Positionsarten; Kasse bis vor den Knopf „Zahlungspflichtig bestellen“; Links zu AGB, Widerruf, Datenschutz; **nie absenden** | Ansicht vollständig; nichts abgesendet; Wortlaut der Pflichttexte gleich | B1 |
| PR-16 | übrige Leistungsseiten, je Gruppe eine Seite nach Dokument 09, Abschnitt 6 | 390, Stichprobe 1440 | Vorlage, Kopfbild oder ruhiger Kopf ohne Bild, Nachweis, Ablauf, Ratgeber-Hinweis | je Gruppe ohne Befund B1 bis B3 | B1 bis B3 |
| PR-17 | `/ratgeber` mit einem Artikel, `/tutorials`, `/standorte`, `/partner-werden`, `/beratung`, `/service-und-termin/kontakt` | 390 | Karten 16:10, Etiketten, Köpfe ohne Bild nach F-09-4 | ohne Befund B1 bis B3 | B2, B3 |
| PR-18 | Fuß und Rechtliches: `/rechtliches/impressum`, `/rechtliches/datenschutz`, `/rechtliches/agb`, `/rechtliches/widerruf`, `/rechtliches/versand-und-zahlung`, `/rechtliches/cookie-einstellungen` | 390 und 1440 | Fuß auf allen Seitenarten; Widerrufsknopf sichtbar; mobil „Werkstatt und Kontakt“ und „Rechtliches“ offen; Texte nur neu gesetzt, nicht geändert | Wortlautvergleich ohne Abweichung; Pflichtangaben vollständig | B1 |
| PR-19 | Umbruch-Stichprobe übrige Seiten | 320, 360, 375 | eine Seite je Gruppe aus PR-11 bis PR-18 mit dem Lese-Skript | kein Überlauf, keine Schrift unter 14 px, Felder mindestens 16 px | B2 |
| PR-20 | Nachprüfung | wie der Befund | jeden Befund B1 bis B3 aus PR-01 bis PR-19 erneut prüfen | 0 offene Befunde B1 und B2; B3 behoben oder vom Nutzer hingenommen | wie ursprünglich |

### 7.3 Abschlussschritte AB-01 bis AB-06 (P8)

| AB | wer | was | bestanden, wenn |
|---|---|---|---|
| AB-01 | CHROME, CODE | Protokollabgleich: Blatt „Bildprotokoll“ der Tabelle „SM24-Protokoll“ gegen die Ordner (K-08) | eine Zeile je Generierung; Zahl der Downloads gleich Zahl der neuen Dateien; jede Datei mit Konto, Modell, Prompt-Kennung, Download-Zeit, Pixelmaßen, SHA-256 und Prüfergebnis (EK-13) |
| AB-02 | CODE, CHROME sieht ein | Rechte-Liste: `BILDRECHTE.md` gegen `src/bilder/` und gegen Payload-Medien | jedes Bild auf der Seite mit Herkunft: KI-generiert, Echtfoto des Inhabers oder Herstellerbild mit nachgewiesenem Recht (EK-14) |
| AB-03 | CODE | Liste fehlender Echtfotos E01 bis E08 mit Platz, heutigem Zustand (ohne Bild) und Kaufweg ja oder nein | jede Lücke benannt; nirgends ein KI-Ersatz für ein bestimmtes Herstellermodell |
| AB-04 | CODE, CHROME | Restbefunde: offene PR-Befunde, offene D-* und F-* mit Folge ohne Antwort | Liste vollständig, je Punkt Zuständigkeit und nächster Schritt |
| AB-05 | CODE | Stand der Fahrzeugdaten: Lose übergeben, angenommen, zurück, offen; Stichprobenergebnisse | jede gelieferte Reihe mit Quelle und Abrufdatum oder leer (EK-15) |
| AB-06 | CHROME, CODE, Nutzer | Paket-Abschluss: Abschlussbericht, Hinweis auf F-02-5 (Gemini-Chats) und F-17-1 (Aufbewahrung), Arbeitsordner bleibt bis zur Antwort | Nutzer bestätigt H-7; CHROME löscht nichts |

---

## 8. Abnahme

### 8.1 Erfolgskriterien EK-01 bis EK-15

| EK | Messweg | Prüfer | Zeitpunkt | Bezug |
|---|---|---|---|---|
| EK-01 Bildzuordnung | `bildkarte-matrix.test.ts` gegen Dokument 12, Abschnitt 2; PR-03, PR-16, PR-17 je Bereich | CODE, CHROME | P7, P8 | H-6 für die Musterseiten, H-7 vollständig |
| EK-02 Kennzeichnung | `bildkarte.test.ts` (Tests 6 bis 9), `ki-hinweis.test.tsx`; Lese-Skript `kiOhneHinweis`; PR-05, PR-13 | CODE, CHROME | P7 | H-6 |
| EK-03 Wegfall-Liste | Negativtests der abgebauten Bausteine; `slopscan.mjs`; PR-03, PR-16 | CHROME, CODE | P7 | H-6 |
| EK-04 kein Überlauf | Lese-Skript `seitenbreite` höchstens Fensterbreite; `bildsatz.mjs` Überlaufprüfung bei 320 bis 414 px; PR-01, PR-10, PR-19 | CHROME, CODE | P7 | H-6 |
| EK-05 LCP und CLS | `lighthouse.mjs --routen /,/autoschluessel --laeufe 3 --profil mobil`, Median; Vergleich mit AP-02 | CODE | P7 | H-6 |
| EK-06 ein Vorrangbild, immer `sizes` | `bildrahmen.test.tsx`, `hero.test.tsx`; Lese-Skript `eager`, `fetchHigh`, `ohneSizes` | CODE | P7 | H-6 |
| EK-07 Freigabe Musterseiten | wörtliche Freigabe im Seitenpanel und Bestätigung im Chat von CODE; Eintrag in `ENTSCHEIDUNGEN.md` | Inhaber über Nutzer | H-6 | H-6 |
| EK-08 Bildinhalt | Prüfung je Bild nach Dokument 17, Abschnitt 1.2; Kontaktbögen; Ziel 0 Funde | CHROME, CODE | P3 bis P5, P8 | H-3 bis H-5, H-7 |
| EK-09 nur echtes Angebot | Abgleich von Menü, Kacheln, Bildkarte gegen Dokument 12, Abschnitt 4; PR-13 | CHROME, CODE | P7 | H-6, H-7 |
| EK-10 eine Handlungsfarbe, Kontrast | `area-theme.test.ts`, `farbrollen.test.ts`; `a11y.mjs` ohne Kontrastverstoß; `slopscan.mjs` S2 | CODE | P7 | H-6 |
| EK-11 Unverändertes | Preis-Schnappschuss und Kassentests grün; keine Wertänderung im Diff; `reste.mjs --nur kontakt,erreichbarkeit`; PR-06, PR-15, PR-18 | CODE, CHROME | P7 | H-6, H-7 |
| EK-12 Prüfkette grün | `abnahme.sh`; Diff-Prüfung auf `.skip`, `.only`, gesenkte Schwellen, neue Ausnahmen | CODE | P7, P8 | H-6, H-7 |
| EK-13 Bildprotokoll | AB-01 | CHROME, CODE | P8 | H-7 |
| EK-14 Rechte-Liste | AB-02; Test „jede Datei unter `src/bilder/` hat eine Zeile in `BILDRECHTE.md`“ | CODE | P8 | H-7 |
| EK-15 Fahrzeugdaten | Prüfskript P1 bis P12, Stichprobe 10 % je Los; AB-05 | CODE | P6 je Los | H-7 (Stand) |

### 8.2 Prüfseiten

Mindestens diese Seiten prüft CHROME in der Vorschau; CODE deckt alle übrigen mit Tests und `bildsatz.mjs` ab: Startseite, `/autoschluessel`, `/autoschluessel/nachmachen`, `/autoschluessel/anfrage`, eine Fahrzeugklasse (`/motorradschluessel`), `/autoschluessel/gehaeuse`, `/schluessel-nach-code`, `/schluessel-nach-vorlage`, `/schluessel-einschicken`, `/gleichschliessende-zylinder`, `/schliessanlagen`, `/elektronische-zutrittsloesungen`, `/tuer-und-schliesstechnik`, `/sicherheitstechnik`, `/service-und-termin/vor-ort`, `/service-und-termin/kontakt`, `/beratung`, `/partner-werden`, `/ratgeber` mit einem Artikel, `/tutorials`, `/standorte`, `/shop`, eine Kategorie, eine Artikelseite, `/warenkorb`, `/kasse` (nur ansehen), die Seiten unter `/rechtliches/` und eine unbekannte Adresse (404).

### 8.3 Bezug zu H-6 und H-7

- **H-6** setzt voraus: PR-01 bis PR-10 ohne offenen Befund B1 und B2; EK-02 bis EK-06 und EK-09 bis EK-12 für die Musterseiten erfüllt; Prüfbericht mit Screenshots bei 390 und 1440 px; offene Entscheidungen vorgelegt. Vollständig sind die Musterseiten erst mit Bildern der Priorität 2; realistisch liegt H-6 nach H-4.
- **H-7** setzt voraus: PR-11 bis PR-20 abgeschlossen; AB-01 bis AB-06 erledigt; EK-01, EK-08, EK-13 bis EK-15 erfüllt oder als Restbefund benannt.
- Weder H-6 noch H-7 ist ein Livegang (G3).

---

## 9. Entscheidungsbogen

Alle Entscheidungen aus Dokument 02, Abschnitt 7, und D-FZ-01 bis D-FZ-14 aus Dokument 18, Abschnitt 10. D-FZ-08 ist dieselbe Entscheidung wie D-KBA: 27 Einträge, 26 Entscheidungen. Keine trifft ein Agent.

### 9.1 Gestaltung, Bilder, Texte

| D | Frage in einfachen Worten | Optionen | Empfehlung | Folge ohne Antwort | Haltepunkt |
|---|---|---|---|---|---|
| D-HUB | Soll der große Überblick „Wobei können wir Ihnen helfen?“ oben auf der Startseite einem Foto mit sechs Bildkacheln weichen? | Foto und 6 Kacheln · nur Foto, danach Kategorien · Überblick bleibt | Foto und 6 Kacheln | Überblick bleibt auf `/`; neue Startseite nur in der Vorschau | spätestens H-2 |
| D-FARBE | Sollen die wichtigsten Knöpfe orange werden oder blau bleiben? | A Blau und Orange · B nur Blau | am Bild entscheiden (A02 in beiden Farben, zwei Bilder der Startseite) | B; A02 mit blauem Akzent | H-2 |
| D-KACHELSTIL | Sollen die sechs Kachelbilder wie feine Zeichnungen oder wie Fotos aussehen? | Zeichnung · fotoähnliches Render | Zeichnung | Zeichnung; Serie erst nach ausdrücklicher Bestätigung | H-2 |
| D-HERO | Welches große Bild steht oben auf der Startseite? | H01 Haustür in der blauen Stunde · H02 Schlüsselfräse (nur mit geändertem Lead nach D-TEXTE oder als Echtfoto, sonst K.-o. K11 neben „in unserer Werkstatt“) · H03 Schlüssel-Stillleben | H01 | H01 | H-2 |
| D-GENWEG | Wie entstehen die Bilder? | A Gemini-App mit einem Konto, weitere nur nach Bestätigung je Wechsel · B Gemini-API mit Schlüssel und Budget des Inhabers | der Probelauf entscheidet; reicht K1, dann A | A mit nur K1 | H-1 |
| D-BILDWEG | Wo liegen die Bilder: im Code, in der Medienverwaltung oder gemischt? | statisch · Payload · Mischform | Mischform | Mischform | spätestens H-3 |
| D-NAV | Soll am Computer zusätzlich eine Zeile mit den Hauptbereichen im Kopf stehen? | nur Menüknopf und Suche · zusätzlich Zeile | nur Menüknopf und Suche | ohne Zeile, nachrüstbar | vor H-6 |
| D-LEISTE | Wie sieht die feste Leiste unten am Telefon aus? | wie heute mit vier Einträgen · nur „Anrufen“ und „Termin anfragen“ | verschlanken | vier Einträge im neuen Aussehen | vor H-6 |
| D-KATEGORIEN | Sollen Panikschlösser, Türgarnituren und Sicherheitsbeschläge im Shop als Kachel stehen, obwohl es noch keine Artikel gibt? | zeigen mit „Individuelle Anfrage“ · ausblenden | zeigen | zeigen | vor H-6 |
| D-SORTIMENT | Gehören Hebelzylinder, elektrische Türöffner, Panzerriegel, Schließbleche, Fenstergriffe und Schlüsselsafes zum Angebot? | je Teil ja oder nein | nur aufnehmen, was Sie bestätigen | keine eigene Kachel, kein eigenes Bild | vor P4 |
| D-KBA (= D-FZ-08) | Sollen die Nummern aus dem Fahrzeugschein (HSN, TSN) mit dem Verzeichnis des Kraftfahrt-Bundesamts verknüpft werden? | beim KBA Zustimmung oder Lizenz anfragen · ohne | anfragen; bis dahin freiwillige Angabe des Kunden | freiwillige Kundenangabe; keine Erhebung | spätestens H-7 |
| D-TEXTE | Geben Sie die neuen Texte frei (Überschrift, Kacheltitel, Abschnitte, Bildbeschreibungen)? | gesammelt · je Bereich | Kacheltitel an H-2, Musterseiten an H-6, danach je Bereich | Entwürfe nur in der Vorschau; bestehende Texte bleiben | H-2, H-6 |
| D-ECHTFOTOS | Liefern Sie eigene Fotos (E01 bis E08)? | ja · teilweise · nein | E03, E04 und E01 zuerst | Plätze bleiben ohne Bild; kein KI-Ersatz | jederzeit, Stand an H-7 |

### 9.2 Fahrzeugdaten

| D | Frage in einfachen Worten | Optionen | Empfehlung | Folge ohne Antwort | Zeitpunkt (kein Haltepunkt) |
|---|---|---|---|---|---|
| D-FZ-01 | Woher kommen die Modellgenerationen (etwa Golf IV, Golf V)? | freie Erhebung aus öffentlichen Quellen · lizenzierte Datenbank | freie Erhebung nach Dokument 19; Vertrag nur, wenn sie nach Welle 1 unter 90 % bleibt | Struktur gebaut, Generationen leer, Baujahr wie bisher; Erhebung läuft, Import nur trocken (F-20-5) | vor Import von Los 01 |
| D-FZ-02 | Welche Angaben verlangen wir bei Kleinstfahrzeugen und wenn ein Fahrzeug nicht gefunden wird? | Baujahr Pflicht oder frei · Fahrzeugart abfragen oder nicht | Baujahr Pflicht; keine eigene Fahrzeugart im Fehlt-Formular | vorläufige Liste gilt | vor AP-F09 |
| D-FZ-03 | Wie behandeln wir neue Marken ohne Preisseite und MINI? | Anfrage · eigene Seite; MINI eigenständig oder unter BMW | Anfrage; MINI-Reihen unter MINI zusammen zeigen | auffindbar, nur Anfrage | vor AP-F04 |
| D-FZ-04 | Was gilt für Fahrzeuge ohne Datenquelle und seltene Marken? | Modellliste · Freitext; seltene Marken mit oder ohne Reihen | keine Modellliste für E-Scooter, Seniorenmobil, Fahrrad; seltene Marken ohne Reihen direkt zu „Mein Fahrzeug fehlt“; Nutzfahrzeugklasse prüfen | Freitext; seltene Marken fehlen | vor AP-F10 |
| D-FZ-05 | Wie lautet der Quellenvermerk zur KBA-Statistik? | heutiger Vermerk · neuer Wortlaut | Vermerk anwaltlich prüfen lassen (Rote Linie R10) | heutiger Vermerk | vor AP-F13 |
| D-FZ-06 | Welche Fahrzeuge und Transponder lassen sich klonen? | Bogen ausfüllen · offen lassen | Bogen je Top-100-Reihe und Generation nach Welle 1 | „klonbar“ unbekannt, nichts angezeigt | nach Welle 1 |
| D-FZ-07 | Sollen neue Schlüsselarten (Karte, digital, mechanisch mit Transponder) wählbar werden? | aufnehmen · nicht | als Anfrage ohne Preis aufnehmen (berührt Leistung und Preis, G9) | nur die fünf heutigen Arten | vor der Erweiterung in AP-F02 |
| D-FZ-08 | siehe D-KBA | | | | |
| D-FZ-09 | Kaufen wir kommerzielle Fahrzeugdaten? | ja · nein | vorerst nein; Angebot nur bei Lücke nach Welle 1 | freie Erhebung | nach Welle 1 |
| D-FZ-10 | Brauchen Generationen später eine eigene Sammlung in der Datenbank? | eigene Sammlung · Feld in den Reihen | erst bei Bedarf | Feld in `fahrzeugreihen` (additiv) | jederzeit |
| D-FZ-11 | Darf CHROME die Abfrageseite QLever nutzen? | ja, höchstens 1 Abruf je Sekunde · nein | ja | nur Einzelseiten, deutlich langsamer | vor F19-01 |
| D-FZ-12 | Wird das Paket Kleinstfahrzeuge und Marken A bis Z freigegeben? | freigeben · warten | nach D-FZ-02 und D-FZ-04 | wartet | nach D-FZ-02, D-FZ-04 |
| D-FZ-13 | Soll die Karosserie ein eigener Auswahlschritt sein? | ja · nein | nur je Generation auf Wunsch | Schritt entfällt | vor AP-F08 |
| D-FZ-14 | Gilt die BMW-Nummernregel (318i, 320d führt zur Reihe)? | bestätigen · nicht | bestätigen | Regel nur mit Marke BMW aktiv; Tests A16 bis A19 gelten | vor AP-F05 |

---

## 10. Offene Fragen F-01-1 bis F-17-6

107 Fragen aus den Dokumenten 01 bis 17 in 86 Zeilen; Dokumente 18 und 19 führen ihre Punkte als D-FZ (Abschnitt 9.2). Gleiche Fragen sind zusammengefasst, alle Nummern stehen in der Spalte Nr. „Vorgabe K-nn“ heißt: Die Klärung legt die Folge ohne Antwort fest, die Frage an den Inhaber bleibt. Die neuen Fragen F-20 stehen in Abschnitt 14.

| Nr | Dok. | Frage kurz | Empfehlung | Folge ohne Antwort | D-…, Haltepunkt | Status |
|---|---|---|---|---|---|---|
| F-01-1 | 01 | Weicht der Hub für Hero und sechs Bildkacheln? | ja | Hub bleibt; Startseite nur als Vorschau-Route | D-HUB, H-2 | offen |
| F-01-2, F-07-5, F-13-1, F-14-2 | 01, 07, 13, 14 | Kachelbilder als Zeichnung oder Render? | Zeichnung, am Muster entscheiden | Zeichnung; Serie erst nach Bestätigung | D-KACHELSTIL, H-2 | offen; Vorgabe K-02 |
| F-01-3 | 01 | Gelten EK-01 bis EK-15 und LCP 2,5 s? | ja | gelten | Abschnitt 8, H-6 | offen |
| F-01-4, F-16-1 | 01, 16 | Konten K1 bis K5 betriebseigen, einzeln bezahlt, nicht geteilt? | nur solche; zuerst K1 | nur K1 | D-GENWEG, H-0 | offen |
| F-01-5, F-10-6, F-13-7 | 01, 10, 13 | Wann kommen die Echtfotos E01 bis E08? | E03, E04, E01 zuerst, vor der Shop-Musterrunde | Plätze ohne Bild, nie KI-Ersatz | D-ECHTFOTOS, H-7 | offen |
| F-01-6 | 01 | Wann ist der Inhaber für Haltepunkte erreichbar? | feste Zeitfenster | warten, P6 | alle Haltepunkte | offen |
| F-02-1 | 02 | Wer schaltet „Wasserzeichen für Medien“ aus? | Nutzer, CHROME prüft | Nutzer in P0 | H-0 | offen |
| F-02-2 | 02 | Gemini-Verlauf bis H-7 an? | ja | an | H-0 | offen |
| F-02-3, F-05-4 | 02, 05 | Fachanwaltliche Prüfung der Kennzeichnung (KI-Verordnung, UWG) vor einem Livegang? | ja | vorsichtige Fassung gilt; Livegang entscheidet der Inhaber | Rote Linie R10, H-7 | offen |
| F-02-4 | 02 | Alle Konten ruhen: warten oder API? | warten und P6; bei wiederholt mehr als einem Tag Weg B prüfen | warten | D-GENWEG | offen |
| F-02-5 | 02 | Was geschieht nach H-7 mit Chats und Einstellungen? | Chats löschen lassen, Wasserzeichen aus lassen | bleibt | H-7 | offen |
| F-02-6 | 02 | Genügt die Auswahl im Seitenpanel? | als Mitteilung ja; Commit erst nach Bestätigung im Chat von CODE | wie empfohlen | D-BILDWEG, H-3 bis H-5 | offen |
| F-03-1, F-07-1 | 03, 07 | Navigationszeile im Desktop-Kopf? | nein | ohne Zeile, nachrüstbar | D-NAV, vor H-6 | offen |
| F-03-2 | 03 | Drei dunkle Stellen trotz A-078? | ja | Vorschau mit drei dunklen Stellen; Bestand hell bis H-6 | A-078, H-6 | offen |
| F-03-3, F-06-2 | 03, 06 | Kicker über Überschriften? | Sektionsköpfe ohne; Karten mit Themenzeile | keine Kicker; Themenzeile 14 px / 600, `--accent` | D-TEXTE | offen; Vorgabe K-11 |
| F-03-4 | 03 | Band „Beliebte Produkte“? | weglassen bis zu echten Artikeln | weglassen | | offen |
| F-03-5, F-07-3 | 03, 07 | Neue Seitensuche mit Ergebnisseite `/suche`? | freigeben, ohne Datenbank und Speicherung | nur Vorschau; Ersatzknopf „Code oder Fahrzeug suchen“ (11.2 b) | eigene Freigabe, vor H-6 | offen |
| F-03-6 | 03 | Echte Bewertungen, Siegel, Mitgliedschaften mit Nachweis? | nur mit Quelle und Nachweis | entfallen | R5, H-6 | offen |
| F-03-7 | 03 | Zahlarten auf der Startseite? | nur Fuß und Kasse | nur Kasse wie heute | G9 | offen |
| F-04-1 | 04 | „24“ der Wortmarke in Variante A orange? | nur mit ausdrücklicher Freigabe; beide Fassungen zeigen | bleibt Grafikblau | D-FARBE, G9, H-2 | offen |
| F-04-2, F-06-3 | 04, 06 | Grautöne fast farblos oder Stahlblau? | Stahlblau für Text und Linien; helle Flächen fast farblos (#F4F6F8) | so (11.2 c) | H-6 | offen; vereinbar gelesen |
| F-04-3 | 04 | Wortlaut der Verfügbarkeits- und Zustandsanzeigen? | nur Zustände aus den Daten | keine neuen Zustände | D-TEXTE | offen |
| F-04-4 | 04 | Sachliche Badges auf Karten? | ja, höchstens eines, nur aus Daten | keine Badges; Nachweiskasten bleibt | D-TEXTE | offen |
| F-04-5 | 04 | Gibt es einen festgelegten Orangeton? | falls ja, Ausgangspunkt für A | Wert aus Dokument 06 (Weiß darauf mindestens 4,5:1) | D-FARBE | offen |
| F-04-6 | 04 | Lichthof beim Überfahren entfällt? | ja | entfällt in der Vorschau | H-6 | offen |
| F-05-1 | 05 | Wortlaut „KI-generiert“, „KI-generiert · Symbolbild“ und Alt-Zusatz? | freigeben | Vorschau mit diesem Wortlaut | D-TEXTE, H-6 | offen; Schwelle K-09 |
| F-05-2, F-07-4 | 05, 07 | Versetzte dunkle Fläche hinter einem Foto? | nein | wird nicht gebaut | | offen |
| F-05-3 | 05 | Hinweis in jeder kleinen Kachel oder Sammelhinweis? | in jeder Kachel | in jeder Kachel | D-TEXTE | offen; Vorgabe K-09 |
| F-05-5 | 05 | KI-Bilder als Vorschaubild in sozialen Netzwerken? | nein | nein | D-BILDWEG | offen |
| F-05-6 | 05 | Mitgliedschaften und Herstellerlogos mit schriftlicher Freigabe? | nur mit Beleg | keine Verbands- und Herstellerlogos, keine Herstellerbilder | Rote Linie R12 | offen |
| F-06-1, F-13-2, F-14-3 | 06, 13, 14 | Variante A oder B; Akzent in A02? | am Bild entscheiden | B; A02 blau | D-FARBE, H-2 | offen |
| F-06-4 | 06 | „24“ in B mit #2E62C9 in Kopf und Fuß? | ja | Fuß wie heute (#123780); Angleichung nur nach Freigabe | G9 | offen |
| F-06-5 | 06 | Hauptknopf auf dunklem Grund hell? | ja | heller Ton | | offen |
| F-07-2, F-11-1 | 07, 11 | Mobile Aktionsleiste verschlanken? | ja | vier Einträge, neues Aussehen | D-LEISTE, vor H-6 | offen |
| F-07-6 | 07 | Kategorie- und Fahrzeugklassen-Kacheln 12 px? | ja | 12 px | | erledigt durch K-12 |
| F-08-1 | 08 | H1 der Startseite? | „Schlüssel und Autoschlüssel aus Wetzlar“ | Vorschau mit Empfehlung | D-TEXTE, H-6 | offen |
| F-08-2 | 08 | Zylinder-Karte „Direkt bestellen“ bis zu Produktfotos? | ja | bleibt in der Vorschau | | offen |
| F-08-3 | 08 | Texte mit Bindestrich („Gehäuse-Reparatur“, Knopftext)? | Kachel „Reparatur von Gehäusen“; Knopftext lassen | wie Bestand, Befund im Slop-Audit | D-TEXTE | offen |
| F-08-4 | 08 | A03 mit Untertitel „Ein Schlüssel für alle Türen“? | ja | ja | | erledigt durch K-21 |
| F-08-5 | 08 | Mobilbild mit mehr Freiraum neu erzeugen? | ja | | | erledigt durch K-04 |
| F-08-6 | 08 | Sechste FAQ „Wann erreiche ich Sie?“ mit Erreichbarkeit im Wortlaut? | ja | fünf Bestandsfragen | D-TEXTE | offen |
| F-08-7 | 08 | Eigene FAQ-Strukturdaten auf der Startseite? | nein | keine | R8 | offen |
| F-08-8 | 08 | Bild für die Partnerleiste? | keines | ohne Bild | | offen |
| F-09-1 | 09 | Kopf `/autoschluessel`: L01 oder H03? | L01 | L01 (11.2 e) | D-HERO, H-6 | offen; Widerspruch zu D-HERO-Empfehlung |
| F-09-2 | 09 | Schnittzeichnung auf `/gleichschliessende-zylinder` behalten? | ja | bleibt ruhig ohne Bewegung | | offen |
| F-09-3 | 09 | Nachweistext für Seiten ohne eigenen Text (etwa Customizing)? | Entwurf freigeben | Kurzfassung der Rubrik | Rote Linie R13, D-TEXTE | offen |
| F-09-4 | 09 | Seiten ohne Kopfbild so lassen? | ja | Kopf ohne Bild | | offen |
| F-09-5 | 09 | Hinweis auf die Sicherungskarte bei Profilzylindern? | ja, Bestandstext | kein Kasten | Rote Linie R13 | offen |
| F-09-6 | 09 | Marken- und Modellseiten ohne Kopfbild bis E08? | ja | ohne Kopfbild | D-ECHTFOTOS | offen |
| F-09-7 | 09 | Motorrad: L47 im Kopf, F02 als Kachel? | ja | so | | offen |
| F-10-1, F-12-1, F-14-6 | 10, 12, 14 | Kategorien ohne Artikel zeigen; Bilder K10 bis K12 erzeugen? | zeigen; Bilder erzeugen | zeigen; Bilder nur sichtbar mit Kategorie | D-KATEGORIEN, vor H-6 | offen |
| F-10-2 | 10 | K07 im Warenkorb mit „KI-generiert · Symbolbild“? | ja | so | D-TEXTE | offen |
| F-10-3 | 10 | Satz „Abbildung ähnlich, Ausführung je Hersteller“? | ja | entfällt; Etikett bleibt | D-TEXTE | offen |
| F-10-4 | 10 | Kurztexte „Auf Anfrage“, „Foto folgt“, „Zur Auswahl“? | ja | Vorschau mit Entwürfen | D-TEXTE | offen |
| F-10-5 | 10 | Leerzustand: Anfrage als Hauptknopf, Beratung als Textlink? | ja | so | | offen |
| F-11-2 | 11 | Mobiler Kopf nur „Warenkorb“ und „Menü“? | ja | zwei Symbole | | erledigt durch K-14 (Suchzeile K-15) |
| F-11-3 | 11 | Fuß mobil teilweise zugeklappt? | ja | so | | offen |
| F-11-4 | 11 | Hero mobil mit mindestens 1125 px Breite? | ja | | | erledigt durch K-03 (Master 1170 × 2028) |
| F-11-5 | 11 | Sichtprobe an echten Geräten vor H-6? | ja, etwa 10 Minuten | nur Emulation, Restrisiko im Bericht | H-6 | offen |
| F-11-6 | 11 | Prüfseite `/pruefrahmen` nur in der Vorschau? | ja | Weg B mit Gerätesymbolleiste | F-20-1 | offen |
| F-12-2, F-15-4 | 12, 15 | Grenzfälle im Sortiment; L42 und L43 nur auf Leistungsseiten? | nur Bestätigtes; L42, L43 nur als Bild der Beratungsleistung | keine Kachel, kein Kaufweg | D-SORTIMENT, vor P4 | offen |
| F-12-3, F-14-1 | 12, 14 | Hero-Motiv der Startseite? | H01 | H01 | D-HERO, H-2 | offen |
| F-12-4 | 12 | Titel und Untertitel der sechs Kacheln? | freigeben | Vorschau mit Entwürfen | D-TEXTE, H-2 | offen |
| F-13-3 | 13 | Eigener Stilblock, falls H02 oder H03 Hero wird? | nur bei dieser Wahl | kein Block | D-HERO | offen |
| F-13-4 | 13 | L46 und R06 bei Tageslicht? | ja | Tageslicht | | offen |
| F-13-5, F-14-4 | 13, 14 | F02 Motorrad in Dreiviertelansicht? | ja, Variante b | Dreiviertelansicht (11.2 d) | H-3 | offen; Widerspruch in der Folge |
| F-13-6 | 13 | Nähe zur Bildwelt von sicher24 rechtlich prüfen? | ja, vor einem Livegang | Umsetzung wie beschrieben | Rote Linie R10, Rote Linie R11 | offen |
| F-14-5 | 14 | Echte Fotos der Zylinder für K19 bis K21? | ja, sobald verfügbar | Symbolbilder mit „KI-generiert · Symbolbild“ | D-ECHTFOTOS | offen |
| F-14-7 | 14 | Welche Customizing-Ausführungen gibt es? | Bild K06 anpassen | K06 wie geschrieben, keine Farbzusage im Text | D-SORTIMENT | offen |
| F-15-1 | 15 | Hände im Bild (angeschnitten, ohne Ringe)? | ja | Bilder entstehen | D-ECHTFOTOS | offen |
| F-15-2 | 15 | Leere Anhänger in C01 und B01? | leer | leer | | offen |
| F-15-3 | 15 | L36 mit oder ohne Rettungszeichen? | Variante b | Variante b | H-4 | offen; Vorgabe K-29 |
| F-15-5 | 15 | R11 und R18 für unveröffentlichte Tutorials? | in P5 erzeugen, mit Veröffentlichung einbinden | nicht einbinden | D-ECHTFOTOS | offen |
| F-15-6 | 15 | L52 und R18 alt neben neu als Symbolbild? | ja, neutrale Bildunterschrift | so | D-ECHTFOTOS | offen |
| F-15-7 | 15 | B02 (Beratungstisch, KI-generiert) im Beratungsband, bis E02 vorliegt? | nur mit Freigabe | Band ohne Bild | D-ECHTFOTOS | offen |
| F-15-8, F-17-2 | 15, 17 | Wie werden Alt-Texte freigegeben? | Entwurf im Kontaktbogen, Freigabe gesammelt an H-6 | Entwürfe in der Vorschau | D-TEXTE, H-6 | offen |
| F-16-2 | 16 | Zweites Konto nach Bestätigung je Wechsel? | höchstens K2, nur bei Bedarf | nur K1 | D-GENWEG, H-1 | offen |
| F-16-3 | 16 | Budgetobergrenze für die API? | Obergrenze nach Vorschlag in Dokument 16 | kein API-Weg | D-GENWEG, H-1 | offen |
| F-16-4 | 16 | Kann der Nutzer rund 330 Downloads bestätigen? | Arbeitsblöcke von höchstens 2 Stunden | nur bei Erreichbarkeit, längere Kalenderzeit | D-GENWEG | offen |
| F-16-5 | 16 | H02 und H03 in Varianten b und c? | nur bei Wahl und geklärtem Block | zurückgestellt | D-HERO, H-2 | offen |
| F-16-6 | 16 | Eigenes SM24-Bild als Stilreferenz hochladen? | ja, nur auf Bitte von CODE | kein Upload | D-GENWEG | offen |
| F-17-1 | 17 | Aufbewahrung von Originalen und Entwürfen? | Originale dauerhaft beim Nutzer, Entwürfe bis H-7 | alles bleibt | D-BILDWEG | offen |
| F-17-3 | 17 | Motiv misslingt: ohne Bild oder Seite zurückhalten? | ohne Bild | ohne Bild | D-ECHTFOTOS | offen |
| F-17-4 | 17 | Nutzungsbedingungen und Urheberrecht prüfen lassen? | ja, mit F-05-4 | Einordnung als Entwurf in `BILDRECHTE.md` | D-BILDWEG, Rote Linie R10 | offen |
| F-17-5 | 17 | KI-Bilder in Produktdaten-Feeds? | nein | nein | D-BILDWEG | offen |
| F-17-6 | 17 | Nach dem Einbau eine andere geprüfte Variante einsetzen? | ja, über den Nutzer mit Bestätigung | nur an H-6 oder H-7 | D-BILDWEG | offen |

---

## 11. Paketinterne Klärungen

### 11.1 K-01 bis K-41

Diese Klärungen lösen Widersprüche zwischen den Dokumenten 01 bis 19. Sie ändern keine Entscheidung des Inhabers, keine Grenze G1 bis G13 und keine Rote Linie.

| Nr | Thema | Widerspruch | Verbindliche Klärung | betrifft |
|---|---|---|---|---|
| K-01 | Musterrunde Familie A | alte Festlegung: A01 und A03 in zwei Akzenten | A01 als Zeichnung und als Render (M-01, M-02); A02 als Zeichnung und als Render, je Orange und Blau (M-03 bis M-06). Nur A02 trägt Farbe. A03 ist nicht Teil der Musterrunde. | 01, 02, 03, 04, 13, 14, 16 |
| K-02 | Stil Familie A | altes Schema: A als Render mit blauem Akzent | Vorgabe STIL-A-ZEICHNUNG; STIL-A-RENDER nur in der Musterrunde und nur, wenn der Inhaber die Zeichnung ablehnt (D-KACHELSTIL). Ohne Antwort: Zeichnung. | alle |
| K-03 | Hero mobil, Format | alt: Zuschnitt 4:5 | Mobil eigenes Hochformat, erzeugt in 9:16, Endverhältnis 15:26 (Anzeigebasis 750 × 1300). Master-Datei 1170 × 2028 px (Dokument 17). F-11-4 ist damit erledigt. „750 × 1300“ in 07, 08, 11, 13 bezeichnet Verhältnis und Anzeigebasis, nicht die Dateigröße. | 07, 08, 11, 13, 14, 17 |
| K-04 | Hero mobil, Textzone | STIL-H mobil lässt obere 40 % frei, der Text reicht bei 390 px bis etwa 64 bis 68 % der Höhe | Obere 65 % frei für den Text. Der mobile STIL-H-Satz und die Lage der Motivgruppe sind durch K-31 ersetzt (zwischen etwa 66 und 92 % der Bildhöhe); gültig bleiben aus K-04: Messzone mobil (MS-1) = obere 65 %. Prüfpunkte „Mobil die oberen 65 %“. F-08-5 ist damit erledigt; Lead mobil bleibt höchstens drei Zeilen. | 06, 08, 11, 13, 14, 17 |
| K-05 | Helligkeit der Hero-Textzone | 06, 13 und 17 nennen verschiedene Schwellen | Verbindlich ist MS-1 in Dokument 17: Mittelwert höchstens 45, kein Punkt über 110, höchstens 5 % der Punkte mit relativer Luminanz über 0,183. 06 und 13 verweisen darauf. | 06, 13, 17 |
| K-06 | Format-Toleranz | 02: über 2 %; 13, 15, 16, 17: 1 % | Höchstens 1 % Abweichung vom bestellten Seitenverhältnis. 1 bis 2 % nur, wenn CODE ein festes Ausgaberaster von Gemini bestätigt hat (Dokument 16, Abschnitt 10.1). Darüber Fehlerfall FB-04. | 02, 15, 16, 17 |
| K-07 | Probelauf, Anzahl | 16: drei Generierungen; andere Stellen: zwei | Drei Generierungen und drei Downloads in K1: A01a, A01b und einmal „Mit Pro wiederholen“ an A01b nur zur Messung. Die Übergabeprobe mit zwei Dateien und SHA-256 bleibt. | 01, 02, 16, 17 |
| K-08 | Protokoll-Ablage | 02: eine Tabelle; 19: je Los eine neue | Eine Google-Tabelle „SM24-Protokoll“, angelegt vom Nutzer in E-07 im Betriebskonto. Blätter „Bildprotokoll“, „Konten“, „F19-Fortschritt“ (Übersicht der Fahrzeuglose nach Dokument 19) und je Fahrzeuglos „F19-<los>“. Abgabe eines Loses als CSV dieses Blatts, Dateiname `fahrzeuge-generationen-<los>-<JJJJMMTT>.csv`, über den Übergabeweg nach `~/SM24-Bilder/eingang`. Keine weiteren Tabellen. Ersatzweg: CSV-Zeilen als Block in der Nachricht an CODE, höchstens 40 Zeilen je Nachricht. | 02, 16, 17, 19 |
| K-09 | KI-Etikett, Schwelle | 05 und 13: unter 240 px Zeilenform; 07: Etikett ab 160 px kürzester Kante | Etikett im Bild nur bei mindestens 240 px Breite und 160 px Höhe der Darstellung; sonst Zeile „KI-generiert“ im Kachelfuß (14 px, echter Text). Wortlaut „KI-generiert“, in Kaufwegen „KI-generiert · Symbolbild“ (F-05-1). | 05, 07, 08, 13, 17 |
| K-10 | Kachelfläche hinter Freistellern | 13: eigener Hexwert; 06: Token | 13 nennt das Token `--surface-muted` (Wert nach Dokument 06, je nach F-06-3). Erzeugt wird immer auf reinem Weiß (STIL-K), dargestellt nach Dokument 17. | 13, 17 |
| K-11 | Kicker | F-03-3 gegen F-06-2 | Ohne Antwort: keine Kicker in Sektionsköpfen; auf Karten nur eine Themenzeile in normaler Schreibung, 14 px / 600, Farbe `--accent`; keine Versalien mit Laufweite. | 03, 06, 07, 08 |
| K-12 | Radius der Kacheln | 03: 16 px für alle; 06, 07: 12 px für Kategorie- und Fahrzeugklassen-Kacheln | Karten 16 px; Kategorie- und Fahrzeugklassen-Kacheln 12 px (`--radius-bild`). 03 behält die Messung von sicher24 und verweist für SM24 auf 06. | 03, 06, 07, 18 |
| K-13 | Topbar-Höhe | 07: 36 px; 11: 44 px | Desktop 36 px; mobil 44 px (Zielgröße des Telefonlinks). | 07, 11 |
| K-14 | Mobiler Kopf | 07: drei Symbole; 11: zwei | Mobil zwei Symbole „Warenkorb“ und „Menü“ (drei laufen bei 360 und 375 px über). „Anrufen“ steht in Topbar, Aktionsleiste und Menü; die Suche als Zeile nach dem Kopf und im Menü. | 07, 11 |
| K-15 | Suchzeile mobil | 07: im klebenden Kopf; 11: nach dem Kopf | Nach dem Kopf (kein Höhenwechsel im kompakten Zustand, kein CLS). | 07, 11 |
| K-16 | Mobiles Menü | 07: unter dem Kopf; 11: Vollbild-Dialog | Eigener Vollbild-Dialog nach 11. | 07, 11 |
| K-17 | Rote Linien gegen Bild-IDs | Rote Linien R10 bis R13 und Ratgeberbilder R10 bis R13 tragen dieselben Kürzel | Bild-IDs bleiben (R01 bis R18, immer zweistellig, im Bildzusammenhang). Jede Rote Linie R10 bis R13 steht als „Rote Linie R1x“, in engen Tabellen „RL R13“. R1 bis R9 dürfen kurz bleiben. | alle |
| K-18 | Interne Verweise | Verweise auf interne Arbeitsunterlagen, die Analysen vom 04./05.12.2026, Belegordner und Pfade im Notizbereich | „Festlegung N“ verweist auf Dokument 01, Anhang F. Die Bildliste ist Dokument 12, Anhang A. Analysen und Belege gehören nicht zum Paket: „(Analyse vom 04./05.12.2026, nicht im Paket)“ oder Verweis auf die Live-Seite. Kein Pfad aus dem Notizbereich bleibt stehen. | 03, 04, 05, 12, 13, 18, 19 |
| K-19 | Nachmessen | keine Schritt-ID | `REF-<Dokument>-<nn>` (etwa REF-03-01), nur auf Bitte von CODE; aufgenommen in 02, Abschnitt 5.2. | 02, 03 |
| K-20 | Kategorie-Bild | 12: „K11 oder K12“ | K11 (wie Dokument 08). | 12 |
| K-21 | Unterzeile A03 | 12 weicht vom Bestand ab | Bestehender Zusatz „Ein Schlüssel für alle Türen“ (G-09). | 12 |
| K-22 | Bänder B | Zuschnitte vorläufig | Formate und Zuschnitte von B01 bis B05 folgen Dokument 08 und 09; 15, 17 und Anhang A übernehmen sie. | 12, 15, 17 |
| K-23 | Fuß-Fläche | 03 zuerst `--surface-muted` | `--surface-sunken` (Test `area-theme.test.ts:240`). | 03, 06, 07, 08 |
| K-24 | Takt | ältere Regel: vor jedem Schritt auf [CODE] warten | Es gilt 02, Abschnitt 5.3: warten in P0 bis P2, nach Prüfschritten mit Befund in P7 und an Haltepunkten; erstes Los jeder Phase vollständig prüfen lassen; danach höchstens ein Los ohne Antwort. | PROMPT, 16, 19 |
| K-25 | Schaltbarkeit der Farbe | alte Festlegung: „an einer Stelle umschaltbar“ | Vorher ordnet CODE jede Verwendung von `primary` ein (Links und Markierungen auf `--accent`, nur Handlungen auf `--primary`; Dokument 04, Abschnitt 13, Dokument 06). Erst danach ist die Variante an einer Stelle umschaltbar. | 04, 06, 20 |
| K-26 | Seitenverhältnis 21/9 | alte Festlegung: 21/9 fehlt | 21/9 gibt es schon (`src/lib/types.ts:21`, `bild-flaeche.tsx`); neu ist nur 15:26 für den mobilen Hero. | 01 Anhang F, 13 |
| K-27 | Hinweisfelder im Code | `src/app/(site)/autoschluessel/page.tsx:66` und `src/components/autoschluessel/key-kinds.tsx:67` beschreiben Bildstellen als echte Werkstattfotos | CODE ändert die Hinweistexte so, dass sie nichts versprechen, was das Bild nicht ist (AP-13); Bilder dort sind nur Echtfotos (E01 bis E08) oder gekennzeichnete KI-Bilder. | 12, 20 |
| K-28 | Echtfoto vor KI-Bild | | Rangfolge an jeder Bildstelle: Echtfoto des Betriebs vor generiertem Bild vor funktionaler Zeichnung. Echtfotos werden nie generiert. | 12, 13, 17 |
| K-29 | L36 | Piktogramm im Bild gegen Globalblock (keine Zeichen) | Variante b ohne Zeichen ist die empfohlene Fassung; Variante a nur, wenn das Piktogramm ohne Schrift und ohne Normzeichen gelingt. | 15 |
| K-30 | Zahl der Ratgeber- und Konfiguratorkarten | 12: vier Ratgeberkarten; sicher24: drei | Dokument 08 entscheidet die Spaltenzahl; 12 übernimmt sie. | 08, 12 |
| K-31 | Hero mobil, sichtbarer Bildausschnitt | Fläche 390 × 614 mit `object-position: center top` und 56 px Überlappung durch die Kacheln zeigt nur y 0 bis etwa 558 von 676; ein Motiv im unteren Drittel würde angeschnitten | Die mobile Hero-Fläche zeigt das ganze Bild: `aspect-ratio: 15/26` (390 × 676 bei 390 px), wächst nur, wenn H1 oder Lead bei 320 px mehr Zeilen brauchen (dann `object-position: center bottom`). Die Kacheln überlappen höchstens die unteren 56 px. Motivgruppe zwischen etwa 66 und 92 % der Bildhöhe, darunter ein schmaler ruhiger Bodenstreifen; obere 65 % frei. Mobiler STIL-H-Satz: `The subject group sits low in the frame, between about 66 and 92 percent of the image height, above a narrow calm dark floor strip; the upper 65 percent is an empty, very dark blue-anthracite surface with fine texture and no objects, as calm negative space for white headline text.` Z-04 bleibt erfüllt (390 × 844: Oberkante der Kacheln bei etwa 776 px). Kürzt der Inhaber H1 oder Lead (D-TEXTE), darf die Motivgruppe in einer Nachbesserung höher reichen. | 03, 08, 11, 13, 14, 17 |
| K-32 | Seitenverhältnisse im Code | 06/07 führen `8/3`, `16/10` und einen Schlüssel `hero-mobil` ein, 13 nennt `15/26`; K-26 sagte „neu nur 15:26“ | Additiv neu sind drei Verhältnisse: `8/3` (Hero Desktop), `16/10` (Karten C und R), `15/26` (Hero mobil). Schlüssel heißen wie die vorhandenen nach dem Verhältnis (`'8/3'`, `'16/10'`, `'15/26'`), kein Schlüssel `hero-mobil`. K-26 und Festlegung 7 sind damit ergänzt. | 01 Anhang F, 06, 07, 12, 13, 17, 20 |
| K-33 | F02 Ansicht | Bildliste und Variante a: Seitenansicht; STIL-F und F-13-5: Dreiviertelansicht | Variante a von F02 ist Dreiviertelansicht wie alle Fahrzeugklassen; die Seitenansicht ist Variante b (in Dokument 14 getauscht). Alt-Text ohne Ansicht. F-13-5 und F-14-4 erledigt. | 12, 13, 14 |
| K-34 | Musterrunde in 16 | 16 Abschnitt 4.2 nennt die A-Muster „M1 bis M6“ nach Dokument 13 | Die Muster heißen überall M-01 bis M-12 (13 ist angepasst); Spalte und Satz in 16 Abschnitt 4.2 entsprechend. | 16 |
| K-35 | C06 Kartengröße | 07: kleine Karte; 09: große Karte | C06 ist eine große Karte (etwa 1,3:1) wie in Dokument 09; 15 folgt 09; 07 gleicht an. | 07, 09, 15 |
| K-36 | `sizes` der Bänder und Karten | 08: `100vw`; 11: `calc(…)` | Maßgeblich sind die `sizes`-Werte aus Dokument 11 (mobil) und 08 (ab 768 px) als ein gemeinsamer Ausdruck; 17 verweist darauf und nennt keine eigenen. | 08, 11, 17 |
| K-37 | Auslieferungsbreite Hero mobil | 17 nennt 1170, `deviceSizes` von Next 16 enthält 1170 nicht | Keine Änderung an `deviceSizes`. Bei dreifacher Pixeldichte wählt der Browser die Stufe 1200; Next vergrößert nicht und liefert die Masterbreite 1170. 17 formuliert das so. | 17 |
| K-38 | Kopfbilder mobil | 09: Kopfbilder behalten mobil ihr Format; 13/15: engerer mobiler Zuschnitt | Es gilt 09 (gleiches Format mobil). Die Zuschnittreserve in 13 und 15 bleibt als Sicherheitsabstand, nicht als zweiter Zuschnitt. | 09, 13, 15 |
| K-39 | Marken- und Modellseiten | 12: L54 oder F01 als Bild; 09 F-09-6: ohne Kopfbild bis E08 | Ohne Kopfbild bis zu echten Werkstattfotos (E08); 12 ist angepasst. | 09, 12 |
| K-40 | Kacheltitel der Aufgaben-Kacheln | Anhang A nennt Arbeitstitel, die von 12 Abschnitt 3.1 und 08 abweichen | Maßgeblich sind 12 Abschnitt 3.1 und 08 (Entwurf, D-TEXTE); die Spalte in Anhang A ist nur ein Arbeitstitel. | 08, 12 |
| K-41 | K.-o.-Kriterien gegen Bild-IDs | Die K.-o.-Kriterien K10 bis K13 in 13 tragen dieselben Kürzel wie die Bild-IDs K10 bis K13 | K.-o.-Kriterien stehen immer als „K.-o. K10“ usw.; ein nacktes „K10“ ist immer die Bild-ID. | 13, 15, 17 |

### 11.2 Weitere Klärungen dieses Dokuments

Ohne eigene K-Nummer; sie betreffen nur die Umsetzung.

- **a) Zielgröße der Aufgaben-Kachel:** Dokument 06, Abschnitt 14 nennt 44 × 44 px, Dokument 08, Abschnitt 23 nennt 48 px. Es gilt 48 px (strenger, G8).
- **b) Ersatz ohne Suchfreigabe:** F-03-5 nennt einen Link „Suchen“ zur Übersicht der Wege, F-07-3 einen Knopf „Code oder Fahrzeug suchen“ zu den vorhandenen Suchen. Es gilt F-07-3, weil es ohne Hub keine Übersicht der Wege mehr gibt.
- **c) Grautöne:** F-04-2 empfiehlt Stahlblau, F-06-3 fast farblose helle Flächen. Vereinbar gelesen: Text, Linien und Ränder in der Stahlblau-Familie, nur die hellen Flächen fast farblos (#F4F6F8), bis der Inhaber anders entscheidet.
- **d) F02 Motorrad:** erledigt durch K-33. Variante a von F02 ist die Dreiviertelansicht wie bei allen Fahrzeugklassen; die Seitenansicht ist Variante b. Dokument 14 ist angepasst.
- **e) Kopfbild `/autoschluessel`:** Dokument 02 (D-HERO), 12 (F-12-3) und 14 (F-14-1) empfehlen H03 als Kopfbild, Dokument 09 (F-09-1) L01. Bis zur Antwort baut CODE L01, weil alle Leistungsseiten dieselbe helle Kopf-Familie tragen; an H-6 zeigt CODE beide Fassungen.
- **f) Zeilennummer im Kopf-Test:** Die Erwartung `fixed` steht in `src/app/(site)/layout.test.ts` heute in Zeile 50 (Dokument 08, Abschnitt 23 und Dokument 11, Abschnitt 16 nennen Zeile 66).
- **g) Abschaltung von Vorschau-Routen:** `/vorschau/startseite`, `/suche` (vor Freigabe) und `/pruefrahmen` liefern auf der Live-Seite 404 über `pruefhinweiseZeigen()` aus `src/lib/umgebung.ts`, nicht über `VERCEL_ENV` (Dokument 11, Abschnitt 17.2), weil die heutige Vorschau mit Verwaltung selbst als Vercel-Produktion läuft. Ob das in jeder Umgebung trägt, prüft CODE (unsicher).
- **h) Kontaktbögen:** Statt eines neuen Skripts (Dokument 17, Abschnitt 2.2) nutzt CODE das vorhandene `kontaktbogen.mjs`; Ausgabe nur im ignorierten Arbeitsordner (G7).
- **i) Namensgleichheit „Bildkarte“:** Die Bilddaten heißen `src/bilder/bildkarte.ts` (Dokument 17), der Kartenbaustein 16:10 `src/components/ui/bildkarte.tsx` (Dokument 07). Vorschlag: Der Baustein heißt `src/components/ui/karte-mit-bild.tsx`, damit die Importprüfung (Test 9 in Dokument 17, Abschnitt 5.7) eindeutig bleibt.
- **j) R13 ohne Zusatz:** Ein nacktes „R10“ bis „R13“ ist immer eine Bild-ID (K-17), etwa in Dokument 09 das Ratgeber- oder Tutorialbild R13. Die Rote Linie steht immer als „Rote Linie R13“ oder in Tabellen als „RL R13“.
- **k) Zweite Musterseite:** Dokument 09, Abschnitt 6 nennt zusätzlich `/autoschluessel/nachmachen`. Sie wird mit `/autoschluessel` gebaut und in PR-08 als Stichprobe geprüft; EK-05 und EK-07 gelten für Startseite und `/autoschluessel`.
- **l) Prüfnummern für H-6:** Dokument 02, Abschnitt 5.5 zeigt als Beispiel „PR-01 bis PR-08“ für die Musterseiten; verbindlich sind PR-01 bis PR-10 aus Abschnitt 7.2.
- **m) Vorschaubilder A und B:** aus einem nicht committeten Arbeitsstand (Abschnitt 5, P2), weil der Test „kein Orange“ vor D-FARBE nicht geändert werden darf.

---

## 12. Was nicht angefasst wird

| Bereich | Grund |
|---|---|
| Preise, Preisregeln, Staffeln, Versandkosten, Beträge | G9; Preis-Schnappschuss (AP-02) |
| Rechtstexte unter `/rechtliches/`, Pflichtangaben, Widerrufsknopf, Prüfhinweise | G9, Rote Linie R10; nur neues Aussehen |
| Firmen- und Kontaktdaten, Erreichbarkeit (`src/lib/erreichbarkeit.ts`, `content/settings.json`) | G9, R9 |
| Wortmarke und altes Logo; die „24“ nur nach F-04-1 | G9 |
| Kasse, Warenkorb, Zahlung, Konto, Einwilligung, Aufbewahrungsfristen | G9, G5 |
| Konfigurator-Logik, Anfrage und PDF, Logikdateien aus Dokument 10, Abschnitt 1 | 01 Anhang F, Festlegung 10 |
| Berechtigungsnachweise (Fahrzeugschein, Vollmacht, Sicherungskarte), Fahrzeugschein-Upload | Rote Linie R13 |
| Strukturdaten nur für Sichtbares; keine KI-Bilder in Strukturdaten, `opengraph-image.tsx` oder Feeds | R8, F-05-5, F-17-5 |
| Vercel, Supabase, Stripe, Resend, Domain, DNS, Suchmaschinen; kein Deploy | G3 |
| `.env` und Schlüssel; API-Schlüssel nur als Netzwerk-Geheimnis des Inhabers | G4 |
| Branch `main`, Git-Konfiguration, Claude-Code-Einstellungen | G2, G10 |
| next-dev-Block in `AGENTS.md` | G12 |
| `content/startwerte/` (Stand vom 25.10.2026) | Bestand und Herkunft |
| bestehende Migrationen; nur additive neue | G6 |
| `IntentHub` und Hub-Daten bis zum Livegang | Umkehrprobe nach Dokument 08, Abschnitt 22 |
| Paketbranch und Paketdateien | Abschnitt 2.1, F-20-2 |

---

## 13. Unsicheres und Risiken

| Nr | Risiko oder Unsicherheit | Wirkung | Gegenmaßnahme |
|---|---|---|---|
| U-01 | CHROME erreicht die Vorschau des Arbeitsbranchs nicht ohne Deploy | P7 nicht interaktiv prüfbar | F-20-1; Ersatz Bildschirmfotos mit `bild.mjs`, Tastatur über `pflichttests.mjs` und `a11y.mjs`, Restrisiko im Bericht |
| U-02 | Neue Vorschau-Routen verletzen `seitenstruktur.test.ts` oder `sitemap.test.ts` | rote Tests | Folgen vor dem Bau prüfen; Tests nur fachlich ergänzen |
| U-03 | Abschaltung über `pruefhinweiseZeigen()` trägt nicht in jeder Umgebung | Vorschau-Route öffentlich sichtbar | `noindex`, nicht in der Sitemap; Test der Abschaltung |
| U-04 | Testanpassung zu D-HUB wird als Lockerung gelesen | Streit über G8 | Tabelle 3.1, Begründung je Commit, Bezug Dokument 08 und 06 |
| U-05 | LCP über 2,5 s durch das Hero-Bild | EK-05 verfehlt | AVIF, `sizes="100vw"`, Qualität 75, ein Vorrangbild, Master mobil 1170 px; Messung als Median |
| U-06 | Gemini liefert ein Raster mit mehr als 1 % Formatabweichung | viele Neuversuche | K-06; Bestätigung eines festen Rasters im Probelauf |
| U-07 | C2PA geht bei der Optimierung verloren | Herkunft nur beim Original | Originale beim Nutzer (F-17-1); sichtbares Etikett maßgeblich |
| U-08 | Kontingent eines Kontos reicht nicht | Zeitplan länger | Hochrechnung nach dem Probelauf; D-GENWEG; F-16-2, F-16-3 |
| U-09 | Plan B verlangt schreibende Aufrufe an einen fremden Dienst | Konflikt mit G1 | F-20-3; nur nach ausdrücklicher Ausnahme |
| U-10 | Echtfotos E01 bis E08 kommen spät | Lücken in Kaufwegen | Fassung ohne Bild, nie KI-Ersatz; Liste in AB-03 |
| U-11 | Bildplatz-Hinweise sind teils sichtbar | Textänderung berührt Kundentexte | sichtbare Texte als Entwurf unter D-TEXTE (AP-13) |
| U-12 | Generationen ohne D-FZ-01 | Erhebung umsonst oder Daten sichtbar ohne Entscheidung | Import nur trocken (F-20-5) |
| U-13 | Dokumente des Pakets wurden parallel nachgezogen; einzelne Stellen widersprechen noch | falsche Umsetzung | Vorrang nach dem Kopfblock; Klärungen 11.1 und 11.2 |
| U-14 | Inhaber nicht erreichbar an Haltepunkten | Stillstand | P6 und unabhängige Arbeitspakete; Schweigen ist nie Freigabe |
| U-15 | Darstellung auf echten Geräten (Kerbe, Tastatur, Berührung) | Fehler nur am Gerät | F-11-5; `pflichttests.mjs --geraete iphone,android` |

---

## 14. Neue Fragen F-20

| Nr | Frage kurz | Empfehlung | Folge ohne Antwort | Haltepunkt | Status |
|---|---|---|---|---|---|
| F-20-1 | Wie sieht CHROME die Vorschau des Arbeitsbranchs, ohne dass deployt wird (G3)? Wege: (a) nur Bildschirmfotos von CODE; (b) eine Vorschau, die beim Push ohnehin entsteht, falls es sie gibt (unsicher, keine Änderung an Vercel durch CODE); (c) der Nutzer startet den Arbeitsstand auf seinem Rechner | (c) für die interaktiven Prüfschritte, (a) als Rückfall; (b) nur nach Entscheidung des Inhabers | (a): CHROME prüft Bildschirmfotos; PR-04 und PR-09 prüft CODE mit Werkzeugen; Restrisiko im Bericht | vor P7, spätestens H-3 | offen |
| F-20-2 | Darf das Paket nach dem Start geändert werden, und von wem? | Paket eingefroren; Korrekturen als `[CODE] … · korrigieren`; Änderungen am Paketbranch nur durch den Nutzer | eingefroren | P0 | offen |
| F-20-3 | Weg B (API) bedeutet schreibende Aufrufe an einen fremden Dienst aus der CODE-Sitzung; G1 erlaubt fremde Seiten nur lesend. Ausnahme erteilen? | nur zusammen mit D-GENWEG = B, eng: nur der Host der Gemini-API, nur Aufträge aus `prompts/`, Kostenbremse, Eintrag in `ENTSCHEIDUNGEN.md` | kein Weg B | H-1 | offen |
| F-20-4 | Darf die neue Startseite bis D-HUB unter `/vorschau/startseite` entstehen (`noindex`, nicht in der Sitemap, Live-Seite 404)? | ja | ja; sie wird nach D-HUB gelöscht | H-2 | offen |
| F-20-5 | Werden Generationen sichtbar, bevor D-FZ-01 beantwortet ist? | nein; D-FZ-01 vor F19-01 beantworten, bis dahin nur Import mit `--trocken` | Daten bleiben im ignorierten Ordner, Katalog unverändert | vor Los 01 | offen |
| F-20-6 | Was geschieht mit `IntentHub`, Hub-Daten und abgebauten Zierbausteinen nach H-7? | bis zum Livegang im Repository lassen, danach entfernen | bleiben | H-7 | offen |

---

## Prüfliste

- [ ] Kopfblock mit Zweck, Lesern, Abhängigkeiten, Vorrang und Stand 05.12.2026.
- [ ] Branch nach Festlegung 9: Paket auf `claude/affectionate-franklin-15l40a`, Umsetzung auf `claude/charming-heisenberg-q4ocfc`; kein Merge, kein Push auf den Paketbranch.
- [ ] Startritual, Datenweiche `sicher.sh`, Schutzmodus G13, G12 Next-Doku, G8, G9 und G3 genannt.
- [ ] D-HUB mit gleich strenger Testanpassung (3.1), D-FARBE, D-NAV, Suche und dunkle Flächen (A-078) mit erlaubter Vorschau; Bestätigung nur durch den Nutzer im Chat von CODE.
- [ ] AP-01 bis AP-22 mit Abhängigkeiten, Dateien, Quelle, namentlichen Tests und Abnahme; AP-F01 bis AP-F13 in AP-20.
- [ ] Alle `primary`-Verwendungen nach K-25 eingeordnet; `--input` mindestens 3:1.
- [ ] Bildinfrastruktur: `src/bilder/<ordner>`, `bildkarte.ts` mit `kiGeneriert`, Alt-Text-Zusatz, 15:26, `next.config` mit `formats` und `qualities`, `getImageProps`, `BILDRECHTE.md` und `BILDPROMPTS.md` ohne Uhrzeiten, Payload-Feld `kiGeneriert` mit Sperre für `mitWortmarke`.
- [ ] Bildablauf je Phase mit Probelauf, Musterrunde (Kontaktbogen, zwei Vorschaubilder A und B), Losannahme, Einbau nach Freigabe, Plan B mit `prompts_extract.py`.
- [ ] Prüfkette nur mit vorhandenen Skripten; Commit je Arbeitspaket durch den Orchestrator; Slop-Audit S1 bis S9.
- [ ] PR-01 bis PR-20 mit Seite, Breite, Prüfung, Bestehen und Befundart; AB-01 bis AB-06.
- [ ] EK-01 bis EK-15 mit Messweg, Prüfer, Zeitpunkt und Bezug zu H-6 und H-7.
- [ ] Entscheidungsbogen mit allen D-* und D-FZ-01 bis D-FZ-14.
- [ ] Alle 107 Fragen F-01-1 bis F-17-6 in einer Tabelle, Doppel zusammengefasst, Status nach K-Klärungen.
- [ ] K-01 bis K-41 vollständig; weitere Klärungen in 11.2.
- [ ] Rote Linien R10 bis R13 als „Rote Linie R1x“; keine internen Quellen; keine E-Mail-Adressen, Personennamen, Kundendaten oder internen Zahlen.
- [ ] Neue Fragen F-20-1 bis F-20-6.
