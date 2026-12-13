# Bericht · SCHLÜSSELMACHER24 fertigstellen (Endstand 13.12.2026)

Auftrag vom 12.12.2026: den Ausbau von www.schluesselmacher24.de fortsetzen und die Website fertigstellen,
mit Livegang ohne Rückfrage, sobald alle Prüfungen grün sind. Darin lief die Mission „Portal und Sortiment“
(`.mission/`). Dieser Bericht fasst das Ergebnis gegen die Ziele in `docs/ziele.json` und die Abnahme in
`.mission/ABNAHME.md` zusammen. Einzelheiten und Belege stehen in `_werkstatt/ausbau/ENTSCHEIDUNGEN.md`
(A-135 bis A-161, Livegang 38 bis 49); Livegang 35 bis 37 stehen in `_werkstatt/ausbau/STATUS.md`.

## Endstand

- **Auftrag abgeschlossen am 13.12.2026:** „Alles finalisieren und live schalten“ (A-161). Der letzte
  Code-Stand ist A-160 (Livegang 48). Livegang 49 (main 8a262bc1) hat nur diesen Bericht und
  die Akten gebracht. Danach waren alle 244 Seiten erreichbar mit Status 200 und überall noindex, der sichtbare Text auf
  allen 245 verglichenen Seiten gleich und die Nebendomains leiten weiter (308).
- **Zustand der Mission: wartet.** `mc.py` lehnt „abgeschlossen“ ab, solange ein Kriterium offen ist; offen
  sind vier der Stufen 1 und 2 (Z-04, Z-05, Z-09, Z-12). Keines davon ist zur Ausnahme umgedeutet. Jedes braucht eine Antwort des Inhabers oder
  die Bereit-Meldung der Sitzung „Lokal“.
- **Anker entfernt:** `.claude/rules/mission.md` ist gelöscht. Neue Sitzungen arbeiten die Mission also nicht mehr
  von selbst weiter. Fortsetzen: Fragen unter „Für dich“ in `docs/FORTSCHRITT.md` beantworten, dann dort bei
  „Als Nächstes“ weiter. `mc.py uninstall` war nicht nötig: Die Mission hatte weder einen Block in `CLAUDE.md` noch
  Hooks in `.claude/settings.json` eingetragen, und die Einstellungen bleiben unberührt (G10).

## Was „live“ heute heißt

www.schluesselmacher24.de zeigt den vollen Stand dieses Branches; alle Seiten der Sitemap antworten mit 200.
Die Produktion läuft aber weiter mit dem Schaufenster-Schalter (`scripts/schaufenster.json`, `"aktiv": true`):
Suchmaschinen sollen nichts aufnehmen (noindex), und Bestellungen, Zahlungen, Mails und Formulare sind aus.
In Vercel (Production) sind die Variablen für Datenbank, Dateiablage, Zahlung und Mail eingetragen (am 13.12. nur
die Namen gelesen, keine Werte, A-161); `docs/LIVEGANG.md` und MA-23 beschreiben noch den Stand ohne Datenbank.
Ein Build mit Schalter aus nähme deshalb Bestellungen an, startete Zahlungen über den eingetragenen Anbieter und
verschickte Mails. Ob der Zahlungsschlüssel ein Test- oder Live-Schlüssel ist, ist nicht gelesen. Vorher fehlen nach `docs/LIVEGANG.md` noch:

- Freigabe der Rechtstexte durch Anwalt oder Rechtstexte-Dienst (Entwürfe, R10, MA-87);
- Auftragsverarbeitungsverträge mit Vercel, Supabase, Stripe und Resend;
- Registrierung im Verpackungsregister LUCID vor dem ersten Versand;
- Freigabe von Preisen, Anzahlung, Erreichbarkeit, Terminzeiten und Lieferzeiten;
- Herstellerangaben (GPSR) der Codelinien;
- Entscheidung zur Barrierefreiheit (BFSG);
- Search Console;
- Testzahlung im Stripe-Testmodus, danach Live-Schlüssel.

Den Schalter legt nur der Inhaber um (MA-23, G9).

## Ziele (`docs/ziele.json`)

| Ziel | Ergebnis | Beleg |
|---|---|---|
| Z1 KI-Berater vollständig | erledigt | A-141: Wissen aller Seiten, Themen mit Quelle, Zugänge aus Suche, Kundenservice und Portal |
| Z2 Livegang 37 | erledigt | Livegang 37: main 25055082, lauf.sh ohne Mangel, Berater-Probe 0 Mängel |
| Z3 Runde 7 zuordnen, Signaturmotive | erledigt | A-142: 94 Bilder zu GE001–GE100, neun Signaturmotive im dunklen Band |
| Z4 DESIGN.md, Meide-Liste | erledigt | A-143: Maske nur im ersten Abschnittskopf, keine Pillenknöpfe |
| Z5 Signaturmomente | erledigt | A-157 Ladebewegung (CLS 0, ruhig ohne Animation), A-158 Momente GE097–GE100, beide in Produktion |
| Z6 Vertiefung dünner Seiten (M2) | offen | wartet auf MA-89 (Praxisangaben) und MA-90 (ABUS-Datenblätter) |
| Z7 Funktionsliste ohne Lockerung | erledigt | A-138: 19 von 19 gegen den Build, Tastatur 4 von 4 |
| Z8 Fragen an den Inhaber gebündelt | erledigt | „Für dich“ in `docs/FORTSCHRITT.md`, MA-79 bis MA-90 in `MENSCHEN.md` |

## Abnahme der Mission (`.mission/ABNAHME.md`): 8 von 12 erfüllt

| Kriterium | Ergebnis | Beleg |
|---|---|---|
| Z-01 Kachel „Elektronische Zutrittslösungen“ im Hub | erfüllt | Unit-Test, Produktion: Ziel /elektronische-zutrittsloesungen, 0× alte Bezeichnung |
| Z-02 Informationsportal mit 6 Unterseiten | erfüllt | Menü, Fußzeile und Suche führen hin, Status 200 in Produktion |
| Z-03 Kundenservice, jede Aussage mit Quelle | erfüllt | 227 Aussagen mit Quelle (`.mission/RECHERCHE-Z03.md`), 7 ohne Quelle gestrichen, 0 neue Rechtsaussagen (A-160) |
| Z-04 kein Thin Content | offen | Median 822 Wörter, 36 Seiten unter 300; der Rest braucht MA-88, MA-89, MA-90 |
| Z-05 Hersteller und Schlüssel als Kacheln | offen | Kacheln, Sortieren und Filtern stehen; ohne gepflegte Codelinien keine Herstellerliste (R4, MA-34) |
| Z-06 Branchenrecherche und Branchenseiten | erfüllt | Reihung mit Quelle und Datum, 9 Branchenseiten, je eine Prüfliste als PDF |
| Z-07 Sortiment in eigenen Worten, Importbeweis | erfüllt | 9 Rubriken mit Artikeln, Import mit Testdatei bewiesen, 20 Ansichten ohne Mangel |
| Z-08 geprüfte Bilder ohne fremde Zeichen | erfüllt | 20 Inhaltsseiten mit passendem Bild, 0 kaputte Bilder, keine Herstellerzeichen im generierten Bild |
| Z-09 Prüfkette, Livegang, LCP ≤ 2,5 s | offen | Prüfkette und Livegang grün; LCP simuliert 2,90 s (vorher 3,27 s), mit Drosselung 1,82 s |
| Z-10 12 Selbermach-Dokumente als PDF | erfüllt | 17 PDFs, getaggt, Sprache de-DE, mit Titel |
| Z-11 Lexikon mit 120 Begriffen | erfüllt | 126 Begriffe, 56 interne Ziele mit Status 200 |
| Z-12 Städteseiten der Sitzung „Lokal“ | offen | Die Sitzung hat noch keine Welle als bereit gemeldet |

## Vorführpfad

1. Startseite www.schluesselmacher24.de bei voller Bewegung öffnen: Unter der Frage zeichnet sich das
   Schlüsselprofil, danach erscheinen die sechs Aufgaben-Kacheln. Mit „Bewegung reduzieren“ steht alles sofort.
2. „Schlüssel nach Code“: Sortierung, Umschalter Liste/Galerie und der ehrliche Weg „Code anfragen“. Hersteller-
   kacheln und Herstellerseiten erscheinen von selbst, sobald die ersten Codelinien gepflegt sind (A-046, A-152).
3. Informationsportal → Lexikon (126 Begriffe) und Dokumente (17 PDFs), danach ein Ratgeber mit „Normen und
   Fachbegriffe“.
4. KI-Berater mit „Wie bestelle ich einen BKS PZ 88 mit Sperrschließung?“: Antwort mit Quelle und Link zum Konfigurator.
5. Eine Adresse, die es nicht gibt, etwa /gibt-es-nicht: Fehlerseite mit dem Moment „verlorener Schlüssel“
   und allen Bereichen; leerer Warenkorb und Suche ohne Treffer zeigen ihre eigenen Momente.

## Schnellstart

```bash
npm install
SM24_DATA=json npm run dev
```

Prüfungen laufen über die Datenweiche (`AGENTS.md`), vor jedem Commit nach dem Skill `verify`. Der Livegang
folgt `docs/LIVEGANG.md` und `_werkstatt/ausbau/werkzeuge/livegang/lauf.sh`.

## Architektur in Kürze

- Next.js 16 (App Router), React 19, Payload 3 mit JSON-Rückfall aus `content/*.json`, Tailwind 3.4.
- Seiten unter `src/app/(site)`, Bausteine unter `src/components`, Fachlogik unter `src/lib`, Bilder im
  Register `src/bilder/register.ts` und als feste Motive (`src/bilder/signatur`, `src/bilder/momente`).
- Bewegung nur über CSS mit `html[data-bewegung]` und `prefers-reduced-motion`; Ladebewegung allein im Hero.
- Werkzeuge der Prüfung unter `_werkstatt/ausbau/werkzeuge` (Funktionsliste, Livegang, Onpage, a11y).

## Bekannte Grenzen

- **Dünne Seiten (Z6, Z-04):** 36 indexierbare Seiten liegen unter 300 Wörtern, der Median aller indexierbaren
  Seiten liegt bei 822. Der Rest braucht Angaben, die nur der Inhaber hat: Praxis der Anleitungen (MA-89), technische
  Daten der ABUS-Artikel (MA-90) und eigene Texte für acht Leistungsseiten (MA-88).
- **Schlüssel nach Code (Z-05):** Ohne öffentliche Codelinien gibt es keine Herstellerliste. Eine erfundene Liste
  verbietet R4. Gebraucht wird der eBay-Export oder die gepflegten Linien (MA-34).
- **Ladezeit (Z-09):** Gemessen mit der Lighthouse-Simulation (Messregel A-032) braucht die Startseite mobil 2,90 s
  bis zum größten Element, das Budget sind 2,5 s. Mit echter Drosselung im Browser sind es 1,82 s (Leistung 89).
  Ursache: Die Simulation rechnet jedes Skript ein, das vor dem ersten Zeichnen geladen ist. A-160 hat das
  Bildregister aus dem Bündel genommen (vorher 3,27 s, jetzt 18 statt 21 Skripte). Fast die Hälfte der übrigen
  842 KB (roh) sind React (234 KB) und der Router von Next (162 KB), gemessen in Produktion am 13.12. (A-161); der
  Rest sind Kopf, Suche, Warenkorb und die Bewegung, die auf jeder Seite stehen. Das Budget bleibt, wie es ist (G8).
- **Städteseiten (Z-12):** Die Sitzung „Lokal“ hat noch keine Welle als bereit gemeldet.
- **Schaufenster:** siehe „Was „live“ heute heißt“; den Schalter legt der Inhaber um (MA-23).
- **Bilder:** 16 Symbolbilder der Runde 8 (K29a bis K44a) und 23 Elemente der Runde 7 fehlen; an diesen Stellen
  steht der ruhige Platzhalter oder gar nichts. Auf der Startseite betrifft das die Hub-Kachel „Schließanlage“ (A04,
  im ersten Bildschirm) und die Kachel „Motorradschlüssel“ (F02). Die Aufträge liegen als
  `_werkstatt/redesign-paket-2026-12/gemini-json/prompts/14-A04-*.json` und `14-F02-*.json` bereit.

## Nächste Schritte (L4-Ideen)

- Startseite mit weniger JavaScript: Warenkorb-Schublade und Suchvorschläge erst bei Bedarf laden, die Bühne mit
  framer-motion nur ab 1024 px. Danach mit beiden Maßstäben messen (A-076: zählt nur, was insgesamt weniger lädt).
- Runde 8 über `_werkstatt/redesign-paket-2026-12/gemini-json/runde8/START-CHROME.md` erzeugen und einlesen.
- M2 abschließen, sobald MA-88 bis MA-90 beantwortet sind; danach Fakten-Prüfung und Livegang (M2-T07).
- Codelinien aus dem eBay-Export einlesen (MA-34); Herstellerkacheln und Herstellerseiten entstehen dann von selbst.
- Wellen der Sitzung „Lokal“ zusammenführen, sobald sie bereit sind (Z-12).
- Echter Livegang für Kunden durch den Inhaber: Indexierung, Zahlung, Mails und Formulare nach `docs/LIVEGANG.md`.
