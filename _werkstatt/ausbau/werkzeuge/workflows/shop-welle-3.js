export const meta = {
  name: 'shop-welle-3',
  description: 'Shop-Umbau Welle 3: Produktsuche mit Code-Schnellsuche, /shop als Sortimentsseite, Startseiten-Kaufeinstieg; umsetzen, gegenprüfen, nachbessern',
  phases: [
    { title: 'Umsetzen', detail: 'Haiku setzt je Paket um', model: 'haiku' },
    { title: 'Gegenprüfen', detail: 'Opus prüft gegen Auftrag und rote Linien', model: 'opus' },
    { title: 'Nachbessern', detail: 'Haiku setzt bestätigte Befunde um', model: 'haiku' },
  ],
}

const GEMEINSAM = `Du arbeitest im Repo /home/user/schluesselmacher24 (Next.js 16.4, React 19, Tailwind 3.4, Vitest, zustand) am Shop-Umbau von schluesselmacher24.de (Entscheidung A-110). Auftrag des Nutzers: Die Seite soll wie ein Onlineshop wirken und verkaufen. Aufbau, Bausteine und Abläufe eines großen Fachhandels-Shops werden im EIGENEN Erscheinungsbild übernommen: Handlungsfarbe primary nur über Button/ButtonLink aus '@/components/ui/button', Markenblau accent für Links und Auswahl, IBM Plex, eigene Glyphen aus src/components/visual/glyphen. Keine fremden Farben, Schriften, Logos, Texte oder Fotos.

Verbindliche Regeln:
- Befehle im Projekt NUR über die Datenweiche: \`_werkstatt/ausbau/werkzeuge/sicher.sh -- <befehl>\`, z. B. \`_werkstatt/ausbau/werkzeuge/sicher.sh -- npx vitest run <pfade>\`, \`_werkstatt/ausbau/werkzeuge/sicher.sh -- npx tsc --noEmit\` und \`_werkstatt/ausbau/werkzeuge/sicher.sh -- npx eslint <dateien>\`. Kein dev-Server, kein Build, kein npm install.
- Kein git add/commit/stash/checkout/reset/restore. Keine .env lesen oder ändern.
- Nur die Dateien deines Pakets ändern. Gleichzeitig arbeiten ein zweites Paket (Suche ODER /shop und Startseite) und der Orchestrator (Artikelliste src/app/(site)/artikel/artikel-liste.tsx, Warenkorb-Schublade, Ordner src/app/(site)/schluessel-nach-code, src/components/shop/produkt-karte.tsx). tsc- oder Testfehler in fremden Dateien ignorierst du und nennst sie im Bericht.
- Fertig und nur zu VERWENDEN (nicht ändern): src/components/shop/produkt-karte.tsx (ProduktKarte mit Slot handlung), src/components/shop/in-den-warenkorb.tsx, src/components/shop/kauf-leiste.tsx, ArtikelKachel und Typ ListenArtikel aus src/app/(site)/artikel/artikel-liste.tsx, zuListenArtikel aus src/app/(site)/artikel/artikel-ansicht.tsx, src/lib/store/cart.ts, src/lib/types.ts, src/components/recht/preis-hinweis.tsx, src/components/ui/verfuegbarkeit.tsx.
- Vor Next-spezifischem Code die passende Anleitung unter node_modules/next/dist/docs/ lesen (Next 16: params und searchParams sind Promises; useSearchParams in statischen Seiten erzwingt eine Suspense-Grenze; Route Handler und ihr Caching).
- Tests nie abschwächen, überspringen oder löschen (G8). Ändert sich Markup absichtlich, passe nur den Selektor an und behalte die Stärke der Aussage. Neue Logik bekommt neue Tests. ESLint muss auf deinen Dateien 0 Probleme melden.
- Preise, Staffeln, Beträge, Rechtstexte, Zahlarten, Fristen, Firmendaten nie ändern oder erfinden (G9, R4, R9). Jeder sichtbare Betrag ist ein echter Wert aus den Daten und steht mit Pflichtzusatz (PreisHinweis) in der Nähe. PreisHinweis enthält einen Link: Liegt er in einer Karte, deren Titel-Link die ganze Karte überdeckt (after:absolute inset-0), muss sein Behälter \`relative z-10\` haben, damit der Link klickbar bleibt.
- Nichts erfinden (R4): keine Lagerstückzahlen, keine Bewertungen oder Sterne, kein Bestseller, keine Beliebtheit, keine Lieferzeit ohne Datenfeld; Anzahlen nur aus Daten, nie gerundet. Beispiel-Inhalte (example) erscheinen nur, wo sie heute auch erscheinen (oeffentlicheEintraege/ohneBeispiele aus '@/lib/beispiele'). Texte sachlich, Sie-Form, ohne Floskeln, ohne Gedankenstrich als Stilmittel.
- Berechtigungsnachweis (R13): Schlüssel nach Code und Schließsysteme nie ohne Code und Nachweis in den Warenkorb; Wege für Codeschlüssel führen in die Liste oder Produktseite mit Nachweis, nie direkt in den Warenkorb.
- Strukturdaten (R8): keine neuen Product-Daten für Kategorien oder auf der Startseite.
- Gestaltung: keine Schatten als Schmuck, kein Hover-Vergrößern neu einführen, keine neuen Animationen (vorhandene Klassen und Bausteine dürfen bleiben), Bewegung nur mit der Variante ruhig: (kein motion-reduce:), Ziele mindestens 44 px (in Vorschlagslisten 48 px), Fokus sichtbar, Farbe nie allein als Träger, Beträge mit tabular-nums, Mono nur für Codeangaben. Mobil ab 360 px Breite ohne Überlauf. Nur ein Kachelraster je Ansicht.
- Barrierefreiheit: echte Buttons und Links, aria-live für Änderungen, Labels für Felder, keine verschachtelten interaktiven Elemente.
- Kommentare deutsch im Stil der Datei; in neuen Kommentaren die Kennung A-110 nennen.`

const PAKETE = [
  {
    id: 'P8-suche',
    dateien: [
      'src/lib/suche/index.ts',
      'src/lib/suche/index.test.ts',
      'src/components/suche/seitensuche.tsx',
      'src/components/suche/seitensuche.test.tsx',
      'src/app/(site)/suche/page.tsx',
      'src/app/(site)/suche/page.test.tsx',
      'src/app/(site)/suche/index-daten/route.ts',
    ],
    tests: 'src/lib/suche src/components/suche src/app/(site)/suche',
    auftrag: `Paket P8 · Produktsuche mit Code-Schnellsuche (Plan E1-10).
Dateien (nur diese, plus deren Tests und neue Testdateien): src/lib/suche/index.ts, src/components/suche/seitensuche.tsx, src/app/(site)/suche/page.tsx, NEU src/app/(site)/suche/index-daten/route.ts. NICHT ändern: den Ordner src/app/(site)/schluessel-nach-code (die Liste liest ?code= dort schon selbst, Paket P5), src/lib/code-pattern.ts, die Navigation.
1. Index (src/lib/suche/index.ts, reine Funktionen bleiben rein): SucheQuellen bekommt additiv \`artikel?\` (Standardartikel, Typ aus '@/lib/types'). Öffentliche Standardartikel kommen in den Bereich „Produkte“: Titel = Name, Ziel = artikelPfad(slug) aus '@/lib/artikel', Suchtext mit Name, Artikelnummer, Hersteller (nur gepflegt, gepflegt() aus '@/lib/codelinie') und Schlagworten. SucheEintrag bekommt additiv optionale Felder: \`typ\` (sichtbares Typ-Label: „Artikel“, „Schlüssel nach Code“, „Kategorie“, „Leistung“, „Ratgeber“), \`id\` (bei Artikeln die Artikel-ID), \`bildUrl\` (nur ein echtes Foto aus den Daten mit eigener Adresse, die mit „/“ beginnt und nicht mit „//“; sonst leer) und \`verfuegbarkeit\` (bei Artikeln artikelVerfuegbarkeit aus '@/lib/varianten'). Bestehende Einträge behalten Titel, Bereich und Ziel; vorhandene Tests bleiben grün, neue Tests decken Artikel, Typ, Bild-Regel und Beispiel-Ausschluss ab.
2. Index-Route NEU: src/app/(site)/suche/index-daten/route.ts nach dem Muster von src/app/(site)/autoschluessel/anfrage/fahrzeuge/route.ts (lies sie): \`export const dynamic = 'force-static'\`, GET liefert Response.json(index, { headers: { 'X-Robots-Tag': 'noindex' } }). Der Index kommt aus der Datenschicht ('@/lib/data': getRubriken, getKategorien, getCodeLines, getGuides, getCollection('standardArticles')), Codelinien und Artikel über oeffentlicheEintraege, also live ohne Beispiele, genau wie /suche heute. Nur die Felder des SucheEintrag gehen hinaus, keine internen Daten. Prüfe in den Next-Docs und in src/payload/hooks/revalidate.ts, dass die Route mit den Shopdaten neu erzeugt wird (revalidatePath('/', 'layout')); nenne das Ergebnis im Bericht, ändere den Hook nicht.
3. ladeIndex(): lädt einmal je Seite per fetch('/suche/index-daten') (ohne Suchbegriff, gesucht wird im Browser; Suchbegriffe werden nie gesendet oder gespeichert). Bei Fehler oder nicht-OK fällt es wie heute auf die Standarddaten (dynamischer Import von '@/lib/data/defaults', ohne Beispiele) zurück. Tests für beide Wege (fetch gemockt).
4. Code-Schnellsuche: Erkennt istSchluesselCode die Eingabe (Regel unverändert), steht oben der Vorschlag mit dem Titel „Schlüssel nach Code: <Code>“ und der Zeile „Passende Produkte anzeigen“; Ziel \`/schluessel-nach-code?code=<encodeURIComponent(Code)>#codelinien\`. Kommentar „liest heute keinen Adressparameter“ korrigieren. Die Schnellsuche legt nichts in den Warenkorb (R13).
5. Vorschläge in seitensuche.tsx (Combobox nach WAI-ARIA 1.2 bleibt: Rollen, aria-activedescendant, Tasten, Statusmeldung): je Option links eine Miniatur 40 × 40 px (echtes Foto aus bildUrl, sonst eine passende vorhandene Glyphe je Typ, z. B. Schlüssel für Codes), rechts der Titel mit fett markiertem Treffer (vorhandene Funktion markiere) und darunter klein Typ-Label und, falls vorhanden, das Verfügbarkeitswort (VERFUEGBARKEIT_LABEL aus der Datenschicht der Verfügbarkeit; mit Glyphe oder Wort, nie Farbe allein). KEINE Preise in Vorschlägen (R9). Mobil volle Breite unter der Suchzeile, jede Option mindestens 48 px hoch. Platzhalter des Feldes: „Produkt, Schlüsselcode oder Leistung suchen“ (das Feld behält sein Label). Nur die vorhandene Einblendung der Optionen, keine neue Bewegung.
6. Ergebnisseite /suche (page.tsx; noindex bleibt, searchParams als Promise wie heute): Trefferzahl oben. Danach zuerst „Produkte“: Artikel-Treffer als Kaufkarten-Raster mit ArtikelKachel (Daten über zuListenArtikel; ArtikelKachel bringt Preis mit Pflichtzusatz, Verfügbarkeit und Handlung selbst mit), Raster 1 Spalte mobil, 2 ab 768 px, 4 ab 1280 px; Codelinien- und Kategorie-Treffer als Liste mit Typ-Label. Danach „Leistungen“ und „Ratgeber“ als Listen wie heute. Ohne Treffer ein Leerzustand mit einem Satz und genau zwei Wegen: „Anrufen“ (Telefon aus den Einstellungen, telefonLink aus '@/lib/telefon'; ohne Telefon entfällt der Knopf) und „Kontakt“ (wie heute). Lies src/app/(site)/artikel/artikel-liste.tsx, um ArtikelKachel richtig zu füttern.
Nicht: kein Umschalter „Suche/Schnellerfassung“, keine Suchbegriffe in Analytics oder Speicher, keine eigenen Suchseiten für Bots, keine Preise in Vorschlägen.`,
  },
  {
    id: 'P9-shop-start',
    dateien: [
      'src/app/(site)/shop/page.tsx',
      'src/app/(site)/shop/page.test.tsx',
      'src/app/(site)/shop/kategorie-weg.ts',
      'src/components/ui/kategorie-kachel.tsx',
      'src/components/layout/section.tsx',
      'src/components/start/direkt-bestellen.tsx',
      'src/app/(site)/page.tsx',
      'src/lib/preis-schnappschuss-darstellung.test.tsx',
      'src/lib/__snapshots__/preis-schnappschuss-darstellung.json',
    ],
    tests: 'src/app/(site)/shop src/components/ui src/components/layout src/components/start src/lib/preis-schnappschuss-darstellung.test.tsx src/app/(site)/page.test.tsx src/app/(site)/start',
    auftrag: `Paket P9 · /shop als Sortimentsseite mit Kaufwegen (Plan E1-11), Kaufeinstieg der Startseite direkt nach dem Hub (E1-12), Zähler in Abschnittslinks (E2-07).
Dateien (nur diese, plus deren Tests und neue Testdateien): src/app/(site)/shop/page.tsx, src/app/(site)/shop/kategorie-weg.ts (nur additiv, falls nötig), src/components/ui/kategorie-kachel.tsx (nur additiv), src/components/layout/section.tsx (nur additiv), NEU src/components/start/direkt-bestellen.tsx, src/app/(site)/page.tsx (Startseite), src/lib/preis-schnappschuss-darstellung.test.tsx und src/lib/__snapshots__/preis-schnappschuss-darstellung.json (nur der Eintrag '/shop', siehe Punkt 4). Lies zuerst: src/app/(site)/shop/page.tsx, kategorie-weg.ts, src/lib/shop/kategorie-bild.ts, src/lib/zylindersystem/kern.ts (abPreisCents, preiseBestaetigt, PREISE_IN_ABSTIMMUNG), src/app/(site)/bks-pz-88/page.tsx und src/app/(site)/abus-magtec/page.tsx (wie dort der ab-Preis entsteht und wie unbestätigte Preise gekennzeichnet sind), src/components/ui/kategorie-kachel.tsx, src/components/ui/wischleiste.tsx, src/components/layout/section.tsx.
1. E2-07 Zähler: SektionsLink in section.tsx bekommt additiv \`anzahl?: number\`; ist sie gesetzt, lautet der Linktext „<label> (<Zahl>)“ (formatNumber), in Section (mobil unter dem Inhalt) und SectionHeading (Desktop rechts) gleich. Ohne anzahl bleibt alles wie heute. Test dazu.
2. /shop (page.tsx), Aufbau von oben: (a) Seitenkopf wie heute. (b) Abschnitt „Direkt bestellen“: ein Kachelraster (KategorieKachel, 2 Spalten mobil, 4 ab 1024 px) aus den Hauptkategorien mit Kaufweg nach kategorieWeg (Codeprodukte und Artikel nur mit Produkten, Konfigurator immer) und den eigenen Einstiegen BKS PZ 88 und ABUS Magtec (PZ88_POSITION, MAGTEC_POSITION wie heute in SYSTEM_EINSTIEGE). Jede Kachel: Bild der Familie K über die vorhandene Zuordnung (kategorie-bild.ts) mit kaufweg (Zeile „Symbolbild“), Titel, Anzahl aus anzahlJeKategorie („8 Produkte“, „1 Produkt“, bei Artikeln „Artikel“) nur bei Zahl > 0, und für BKS PZ 88 und ABUS Magtec der ab-Preis = Math.min über abPreisCents(daten, a) aller Ausführungen (Daten über getBksPz88 und getAbusMagtec aus '@/lib/data'), formatCents, mit PreisHinweis. Ist preiseBestaetigt(daten) falsch (heute ABUS Magtec), steht KEIN Preis, sondern der Satz PREISE_IN_ABSTIMMUNG. KategorieKachel bekommt dafür additiv Props (z. B. \`zusatz?: ReactNode\` unter dem Titel); der Kopfkommentar „keine erfundenen Artikelzahlen“ bleibt sinngemäß wahr (Zahlen nur aus Daten). PreisHinweis in der Kachel mit \`relative z-10\`. (c) Band „Sofort lieferbar“: bis zu acht ArtikelKachel aus öffentlichen, bestellbaren Standardartikeln (oeffentlicheEintraege, istBestellbar aus '@/lib/data/shop', ohne Fahrzeugteile) in der Reihenfolge der Daten; Kopf mit Sektionslink „Alle Artikel“ und anzahl = Zahl dieser Artikel, Ziel die Artikelliste (artikelListePfad oder ARTIKEL_PFAD wie die Kategorie). Mobil eine Wischleiste (Wischleiste, spalten 4), ab 768 px Raster. Ohne solche Artikel entfällt das Band ganz (keine Platzhalter). (d) „Auf Anfrage“: alle übrigen Hauptkategorien als ruhige Liste wie die heutigen Zeilen (Name, Beschreibung, Hinweis, Unterlinks, Knopf mit kategorieWeg), damit Kauf und Anfrage getrennt lesbar sind. (e) Hinweis zum Autoschlüssel-Termin, „So bestellen Sie im Shop“ und Abschlussband wie heute. Ob Kaufweg oder Anfrage, entscheidet nur kategorieWeg mit der Anzahl, keine Handpflege im Code. Die Anker id={kategorie.slug} bleiben für jede Kategorie erhalten (Kachel oder Listenzeile).
3. Startseite (src/app/(site)/page.tsx): Der heutige Abschnitt „Direkt bestellen“ (Zylinderkarte nach drei anderen Abschnitten) wird durch den neuen Baustein src/components/start/direkt-bestellen.tsx ersetzt, der DIREKT nach dem Abschnitt mit den AufgabenKacheln steht (vor „Leistungen und Produkte“). Hub und Aufgaben-Kacheln bleiben unverändert im ersten Bildschirm (D-HUB). Inhalt nur aus Daten, in dieser Reihenfolge: Karten (ProduktKarte: Bild, Titel, Preis mit PreisHinweis, Handlung als ButtonLink) für BKS PZ 88 und ABUS Magtec mit ab-Preis wie auf /shop (ohne Preis und mit PREISE_IN_ABSTIMMUNG, solange preiseBestaetigt falsch ist), Gleichschließende Zylinder (Konfigurator, ohne Preis, Handlung „Zusammenstellen“), „Schlüssel nach Code“ nur wenn öffentliche lieferbare Codelinien existieren, mit dem ab-Preis der günstigsten (kleinster priceCents) und Ziel der Liste /schluessel-nach-code (R13); danach bis zu vier öffentliche bestellbare Standardartikel als ArtikelKachel. Kopf: SectionHeading „Direkt bestellen“ mit Link „Alle Kategorien im Shop“ zu /shop und anzahl = Zahl der sichtbaren Hauptkategorien. Desktop Raster 4 Spalten, mobil Wischleiste mit Anschnitt. Keine Product-Strukturdaten. Der Link „Alle Kategorien im Shop“ des Abschnitts „Leistungen und Produkte“ bekommt dieselbe anzahl. Entferne nicht mehr gebrauchte Importe.
4. Preis-Schnappschuss (G8, Haltepunkt bewusst geöffnet durch A-110): /shop zeigt danach Beträge (ab-Preis BKS PZ 88, ggf. Schlüssel nach Code, Artikel des Bands). Ersetze in src/lib/preis-schnappschuss-darstellung.test.tsx die Zeile \`expect(soll['/shop']).toEqual([]);\` durch einen Vergleich mit der EXAKTEN neuen Liste als Literal und setze im JSON genau diese Liste als Sollwert für '/shop'; Kommentar mit A-110 und dem Grund (ab-Preise der verbindlichen Preisliste A-085, bisher schon auf den Systemseiten sichtbar). Alle anderen Sollwerte und Prüfungen bleiben unverändert und grün. Keine Lockerung (kein toBeDefined, kein Entfernen der Prüfung).
5. Mobil (360 px) ohne Überlauf; Ziele 44 px; keine neue Bewegung (vorhandene Einblendungen der Bausteine bleiben, höchstens ein Drittel der Abschnitte mit Einblendung).
Nicht: kein Karussell, keine Bestseller- oder Beliebtheitsauswahl, kein Werbebanner, keine hellblauen Bänder mit Verlauf, keine Kennzeichen „Direkt bestellbar“ in den Hub-Kacheln (Inhaberfrage), keine leeren Platzhalterkarten.`,
  },
]

const UMSETZUNG = {
  type: 'object',
  properties: {
    geaenderte_dateien: { type: 'array', items: { type: 'string' } },
    umgesetzt: { type: 'array', items: { type: 'string' } },
    nicht_umgesetzt: { type: 'array', items: { type: 'string' } },
    tests: { type: 'string' },
    offene_punkte: { type: 'array', items: { type: 'string' } },
  },
  required: ['geaenderte_dateien', 'umgesetzt', 'tests'],
}

const PRUEFUNG = {
  type: 'object',
  properties: {
    befunde: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          datei: { type: 'string' },
          zeile: { type: 'number' },
          schwere: { type: 'string', enum: ['hoch', 'mittel', 'niedrig'] },
          problem: { type: 'string' },
          behebung: { type: 'string' },
        },
        required: ['datei', 'schwere', 'problem', 'behebung'],
      },
    },
    tests: { type: 'string' },
    urteil: { type: 'string' },
  },
  required: ['befunde', 'tests', 'urteil'],
}

function umsetzen(p) {
  return agent(
    `${GEMEINSAM}\n\n${p.auftrag}\n\nVorgehen: Lies zuerst alle Dateien deines Pakets und die Bausteine, die du verwendest. Setze dann jeden Punkt um. Führe am Ende tsc, ESLint auf deinen Dateien und \`_werkstatt/ausbau/werkzeuge/sicher.sh -- npx vitest run ${p.tests}\` aus und behebe Fehler in deinen Dateien. Berichte geänderte Dateien, umgesetzte und nicht umgesetzte Punkte (mit Grund), das Testergebnis und offene Punkte.`,
    { label: `umsetzen:${p.id}`, phase: 'Umsetzen', schema: UMSETZUNG, model: 'haiku', effort: 'high' },
  )
}

function pruefen(bericht, p) {
  return agent(
    `Du bist Gegenprüfer (Jury) für Paket ${p.id} des Shop-Umbaus. Du änderst KEINE Dateien.\n\n${GEMEINSAM}\n\nAUFTRAG DES PAKETS:\n${p.auftrag}\n\nBERICHT DES UMSETZERS:\n${JSON.stringify(bericht)}\n\nPrüfe adversarial. Lies die Änderungen mit \`git diff -- ${p.dateien.map((d) => `'${d}'`).join(' ')}\` und neue Dateien (\`git status --short\`). Fragen: (1) Ist jeder Punkt des Auftrags erfüllt? (2) Bricht etwas Logik (Warenkorb, Preise, Sperren, Nachweis), Barrierefreiheit (Namen, Fokus, aria-live, 44 px, verschachtelte Interaktion, Combobox), Next-16-Regeln (Server/Client-Grenze, 'use client', searchParams, useSearchParams ohne Suspense, statische Seiten, Route Handler), Datenschutz (Suchbegriffe), die roten Linien (R1, R4 nichts erfinden und keine Beispiele live, R8, R9 Pflichtzusatz an jedem Betrag und klickbarer Link darin, R13, G8 Tests nicht abgeschwächt, G9 keine Beträge erfunden oder geändert: prüfe jeden neuen Betrag gegen seine Datenquelle), die Gestaltungsregeln oder die Breite 360 px (Überlauf)? (3) Führe tsc und \`_werkstatt/ausbau/werkzeuge/sicher.sh -- npx vitest run ${p.tests}\` aus; Fehler in Dateien außerhalb des Pakets nennst du nur. Melde nur echte, belegte Befunde mit Datei und Zeile und einer konkreten Behebung; Geschmacksfragen ohne Folge lässt du weg. Urteil in zwei Sätzen.`,
    { label: `pruefen:${p.id}`, phase: 'Gegenprüfen', schema: PRUEFUNG, model: 'opus', effort: 'high' },
  ).then((pruefung) => ({ bericht, pruefung }))
}

async function nachbessern(stand, p) {
  const befunde = (stand?.pruefung?.befunde ?? []).filter((b) => b.schwere !== 'niedrig')
  if (!befunde.length) return { ...stand, nachbesserung: null }
  const nachbesserung = await agent(
    `${GEMEINSAM}\n\n${p.auftrag}\n\nDer Gegenprüfer hat diese Befunde in deinem Paket bestätigt. Setze jeden um (nur in den Dateien des Pakets):\n${JSON.stringify(befunde, null, 2)}\n\nFühre danach tsc, ESLint auf deinen Dateien und \`_werkstatt/ausbau/werkzeuge/sicher.sh -- npx vitest run ${p.tests}\` aus. Berichte, was du je Befund getan hast.`,
    { label: `nachbessern:${p.id}`, phase: 'Nachbessern', schema: UMSETZUNG, model: 'haiku', effort: 'high' },
  )
  return { ...stand, nachbesserung }
}

const ergebnisse = await pipeline(PAKETE, umsetzen, pruefen, nachbessern)
return PAKETE.map((p, i) => ({ paket: p.id, ...(ergebnisse[i] ?? { fehler: 'kein Ergebnis' }) }))
