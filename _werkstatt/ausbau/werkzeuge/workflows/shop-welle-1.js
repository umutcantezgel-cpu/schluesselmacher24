export const meta = {
  name: 'shop-welle-1',
  description: 'Shop-Umbau Welle 1: Artikelliste, Artikelseite, Warenkorb-Schublade umsetzen, gegenprüfen, nachbessern',
  phases: [
    { title: 'Umsetzen', detail: 'Haiku setzt je Paket um', model: 'haiku' },
    { title: 'Gegenprüfen', detail: 'Opus prüft gegen Auftrag und rote Linien', model: 'opus' },
    { title: 'Nachbessern', detail: 'Haiku setzt bestätigte Befunde um', model: 'haiku' },
  ],
}

const GEMEINSAM = `Du arbeitest im Repo /home/user/schluesselmacher24 (Next.js 16.4, React 19, Tailwind 3.4, Vitest, zustand) am Shop-Umbau von schluesselmacher24.de (Entscheidung A-110). Auftrag des Nutzers: Die Seite soll wie ein Onlineshop wirken und verkaufen. Aufbau, Bausteine und Abläufe eines großen Fachhandels-Shops werden im EIGENEN Erscheinungsbild übernommen: Handlungsfarbe primary nur über Button/ButtonLink aus '@/components/ui/button', Markenblau accent für Links und Auswahl, IBM Plex, eigene Glyphen aus src/components/visual/glyphen. Keine fremden Farben, Schriften, Logos, Texte oder Fotos.

Verbindliche Regeln:
- Befehle im Projekt NUR über die Datenweiche: \`_werkstatt/ausbau/werkzeuge/sicher.sh -- <befehl>\`, z. B. \`_werkstatt/ausbau/werkzeuge/sicher.sh -- npx vitest run <pfade>\` und \`_werkstatt/ausbau/werkzeuge/sicher.sh -- npx tsc --noEmit\`. Kein dev-Server, kein Build, kein npm install.
- Kein git add/commit/stash/checkout/reset/restore. Keine .env lesen oder ändern.
- Nur die Dateien deines Pakets ändern. Andere Agenten arbeiten gleichzeitig an anderen Dateien; tsc- oder Testfehler in fremden Dateien ignorierst du und nennst sie im Bericht.
- Gemeinsamer Kern ist fertig und bleibt unverändert: src/components/shop/in-den-warenkorb.tsx (Hooks useStandardImWarenkorb, useStandardHinzufuegen, eigeneBildUrl, Knopf InDenWarenkorb), src/components/shop/kauf-leiste.tsx (Kaufleiste mit optionaler aktion), src/lib/store/cart.ts, src/lib/types.ts.
- Vor Next-spezifischem Code die passende Anleitung unter node_modules/next/dist/docs/ lesen (Next 16: params und searchParams sind Promises; useSearchParams in statischen Seiten erzwingt eine Suspense-Grenze).
- Tests nie abschwächen, überspringen oder löschen (G8). Ändert sich Markup absichtlich, passe nur den Selektor an und behalte die Stärke der Aussage. Neue Logik bekommt neue Tests.
- Preise, Staffeln, Beträge, Rechtstexte, Zahlarten, Fristen, Firmendaten nie ändern oder erfinden (G9, R4, R9). Jeder sichtbare Betrag steht mit Pflichtzusatz (PreisHinweis aus '@/components/recht/preis-hinweis') in der Nähe. Der Preis-Schnappschuss src/lib/preis-schnappschuss-darstellung.test.tsx muss ohne Änderung seiner Sollwerte grün bleiben.
- Nichts erfinden (R4): keine Lagerstückzahlen, kein „nur noch 1“, keine Bewertungen oder Sterne, kein Bestseller, kein „beliebt“, keine Lieferzeit ohne Datenfeld. Texte sachlich, Sie-Form, ohne Floskeln, ohne Gedankenstrich als Stilmittel.
- Berechtigungsnachweis (R13): Schlüssel nach Code und Schließsysteme nie ohne Code und Nachweis in den Warenkorb.
- Gestaltung: keine Schatten als Schmuck, kein Hover-Vergrößern, keine neuen Animationen (vorhandene Klassen dürfen bleiben), Bewegung nur mit der Variante ruhig: (kein motion-reduce:), Ziele mindestens 44 px, Fokus sichtbar, Farbe nie allein als Träger, Beträge mit tabular-nums. Mobil ab 360 px Breite ohne Überlauf.
- Barrierefreiheit: echte Buttons und Links, aria-live für Bestätigungen, Labels für Felder, keine verschachtelten interaktiven Elemente.
- Kommentare deutsch im Stil der Datei; in neuen Kommentaren die Kennung A-110 nennen.`

const PAKETE = [
  {
    id: 'P2-artikelliste',
    dateien: [
      'src/app/(site)/artikel/artikel-liste.tsx',
      'src/app/(site)/artikel/artikel-ansicht.tsx',
      'src/app/(site)/artikel/page.tsx',
      'src/app/(site)/artikel/kategorie/[slug]/page.tsx',
      'src/app/(site)/artikel/page.test.tsx',
      'src/app/(site)/artikel/kategorie/[slug]/page.test.tsx',
      'src/lib/artikel.ts',
      'src/components/ui/werkzeugleiste.tsx',
      'src/components/ui/filter-leiste.tsx',
      'src/components/ui/seitenzahlen.tsx',
    ],
    tests: 'src/app/(site)/artikel src/components/ui src/lib/artikel',
    auftrag: `Paket P2 · Artikellisten /artikel und /artikel/kategorie/[slug] (Plan E1-03, E2-04 Listenteil, E2-07 Listenteil).
Dateien (nur diese, plus deren Tests und neue Testdateien): src/app/(site)/artikel/artikel-liste.tsx (NUR die Komponente ArtikelListe und neue Hilfsteile; ArtikelKachel, kartenHandlung, staffelZeile und der Typ ListenArtikel sind fertig und bleiben unverändert), src/app/(site)/artikel/artikel-ansicht.tsx (zuListenArtikel bleibt unverändert), src/app/(site)/artikel/page.tsx, src/app/(site)/artikel/kategorie/[slug]/page.tsx, src/lib/artikel.ts, src/components/ui/werkzeugleiste.tsx, src/components/ui/filter-leiste.tsx, src/components/ui/seitenzahlen.tsx.
Ziel: Die Artikelliste wirkt wie die Produktliste eines Shops: Werkzeugleiste über dem Raster, Filter-Seitenleiste ab 1024 px, Seitenzahlen, Leerzustand mit einer Aktion.
1. Werkzeugleiste über dem Raster: links die Trefferzahl („12 Artikel“, „1 Artikel“; Änderungen per aria-live polite angesagt), rechts das Auswahlfeld „Sortieren nach“ (Empfohlen, Preis aufsteigend, Preis absteigend, Name A bis Z) und der Schalter „Nur sofort lieferbar“ (Ankreuzfeld mit 44-px-Trefferfläche). Kein Ansicht-Umschalter. Nutze den Baustein Werkzeugleiste. Er ist heute ein GET-Formular; erweitere ihn nur additiv um einen gesteuerten Modus (z. B. Props beiSortierung?: (wert: string) => void und einen Slot zusatz?: ReactNode für den Schalter), damit ArtikelListe ihn ohne Seitenwechsel steuert. Ohne diese Props bleibt sein Verhalten gleich (bestehende Tests grün).
2. Filter: ab 1024 px links eine Seitenleiste mit dem Baustein FilterLeiste (additiv um einen gesteuerten Modus erweitert, z. B. beiWahl?: (gruppeId: string, wert: string, an: boolean) => void und beiZuruecksetzen?: () => void); unter 1024 px öffnet der Knopf „Filter“ dieselbe Auswahl im Dialog, den der Baustein schon hat. Erstes Feld: das bisherige Suchfeld der Liste. Gruppen nur aus Daten und nur, wenn eine Gruppe mindestens zwei Werte hat: Hersteller (nur gepflegte Werte über gepflegt() aus '@/lib/codelinie'), Verfügbarkeit (Wörter aus VERFUEGBARKEIT_LABEL in '@/lib/data/shop', Wert aus artikelVerfuegbarkeit in '@/lib/varianten'), Schlagworte (bestehende Logik filterArtikel und schlagworte aus '@/lib/artikel'). Je Option die Trefferzahl. „Zurücksetzen“ setzt alle Filter zurück.
3. Sortierung als reine Funktion in src/lib/artikel.ts, z. B. sortiereListe(artikel, sortierung): „Empfohlen“ ist die Reihenfolge der Daten (wie heute); Preis nach dem Einzelpreis je Stück aus preisAb (lies die Funktion und nimm das Feld des Einzelpreises); Artikel ohne Preis, auf Anfrage oder nicht lieferbar stehen bei Preissortierung immer am Ende; Name mit localeCompare(…, 'de'). Mit Tests.
4. „Nur sofort lieferbar“ zeigt nur Artikel mit artikelVerfuegbarkeit(a) === 'lieferbar'.
5. Seitenzahlen: 24 Artikel je Seite; der Baustein Seitenzahlen erscheint nur bei mehr als einer Seite (additiv um beiSeite?: (seite: number) => void erweitern, falls nötig). Beim Seitenwechsel geht der Fokus an den Listenanfang (Überschrift oder Trefferzeile mit tabIndex -1).
6. Adresse: Sortierung, „nur lieferbar“, Schlagworte, Hersteller, Verfügbarkeit, Suche und Seite stehen nach jeder Änderung in der Adresse (history.replaceState; Parameter sort, lieferbar=1, tag, hersteller, stand, q, seite) und werden nach dem Hydrieren einmal aus window.location.search übernommen (useEffect). Die Seiten bleiben statisch: KEIN searchParams in page.tsx und KEIN useSearchParams. Ohne JavaScript zeigt die Seite die vollständige Liste.
7. Leerzustand (E2-04): Liefern Filter keine Treffer, steht der Baustein Leerzustand (src/components/ui/leerzustand.tsx, nicht ändern) mit dem Titel „Keine Artikel mit diesen Filtern“, einem Satz und genau einer Aktion „Filter zurücksetzen“ (Button). Der bestehende Leerzustand ohne Artikel (ArtikelLeer) bleibt inhaltlich gleich.
8. Zähler (E2-07): Wo die Seiten auf andere Listen verweisen (WeiterLinks, „Weiter im Shop“), steht die Anzahl in Klammern, wenn sie aus denselben Daten bekannt ist, z. B. „Alle Artikel (12)“. Nur aus Daten, nie gerundet; ohne Zahl bleibt der Link wie heute.
9. Raster: Karten ArtikelKachel unverändert verwenden; mit Seitenleiste ab 1024 px 3 Spalten, ab 1280 px 3 oder 4 je nach Breite, darunter 2 und 1 Spalten wie heute.
Mobil (360 px): Werkzeugleiste bricht um, nichts läuft über; Filterknopf und Sortierung erreichbar, Ziele 44 px.
Nicht: keine Facette ohne Daten, keine Sortierung nach Beliebtheit, keine Preisfilter mit erfundenen Spannen, keine Chips mit Verlauf, kein schwarzes Aktivquadrat.`,
  },
  {
    id: 'P3-artikelseite',
    dateien: [
      'src/app/(site)/artikel/[slug]/artikel-kauf.tsx',
      'src/app/(site)/artikel/[slug]/page.tsx',
      'src/app/(site)/artikel/[slug]/varianten.test.tsx',
      'src/components/shop/kaufbox.tsx',
      'src/components/shop/kaufbox.test.tsx',
      'src/components/shop/mengen-waehler.tsx',
      'src/components/shop/mengen-waehler.test.tsx',
      'src/components/shop/eigenschaften-tabelle.tsx',
      'src/components/ui/verfuegbarkeit.tsx',
      'src/components/ui/info-tip.tsx',
      'src/components/vertrauen/zahlarten-zeile.tsx',
    ],
    tests: 'src/app/(site)/artikel src/components/shop src/components/ui src/components/vertrauen src/lib/preis-schnappschuss-darstellung.test.tsx',
    auftrag: `Paket P3 · Artikelseite /artikel/[slug] (Plan E1-05, E1-13, E1-14, E2-05).
Dateien (nur diese, plus deren Tests und neue Testdateien): src/app/(site)/artikel/[slug]/artikel-kauf.tsx, src/app/(site)/artikel/[slug]/page.tsx, src/app/(site)/artikel/[slug]/varianten.test.tsx, src/components/shop/kaufbox.tsx, src/components/shop/mengen-waehler.tsx, src/components/shop/eigenschaften-tabelle.tsx, src/components/ui/verfuegbarkeit.tsx, src/components/ui/info-tip.tsx (nur additiv), src/components/vertrauen/zahlarten-zeile.tsx (nur additiv). ArtikelKauf nutzt schon den gemeinsamen Kern (useStandardImWarenkorb, useStandardHinzufuegen, KaufLeiste mit aktion); das bleibt so.
Ziel: Die Kaufbox der Artikelseite folgt dem Kaufbox-Muster eines Shops: großer Preis mit Pflichtzusatz, Verfügbarkeit, Mengenwähler und Knopf „In den Warenkorb“ in EINER Zeile, Zwischensumme, darunter Lieferzeit, Zahlarten und Verweise.
1. E1-05: ArtikelKauf rendert seinen Inhalt im Baustein Kaufbox statt im Eigenbau. Die Logik bleibt unverändert (Varianten, Höchstmenge, Staffel nach Gesamtmenge, Beispielsperre, Sperrgründe, Anfrageweg, Bestätigung „Im Warenkorb“ mit „Zum Warenkorb“ und „Weitere Artikel“, Kaufleiste mit aktion). Kaufbox bekommt additiv zwei Slots: vorKnopf (Ausführungen als OptionCards, Staffeltabelle) und nachKnopf (Sperrgrund, Anfragelink, Verfügbarkeit, Lieferzeit, Zahlarten). Reihenfolge: Preis (text-headline, tabular-nums) mit „je Stück“ bzw. „Beispielpreis je Stück“ und PreisHinweis; Ausführungen; Staffeltabelle (ab 1024 px offen, darunter in einem details-Element „Staffelpreise anzeigen“, Markup vollständig im DOM); Mengenwähler (MengenWaehler, 44 px, ab 1024 px 48 px) und Knopf in einer Zeile (der Knopf behält id={knopfId}, aria-describedby zum Sperrgrund und disabled); darunter die Zwischensumme mit Aufstellung wie heute (Preis je Stück, Stückzahl, Zwischensumme mit animate-schleier-ein und aria-live-Ansage) und der Satz „Die Versandart wählen Sie im Warenkorb.“; danach Sperrgrund und Anfragelink, dann nachKnopf. Die Id boxId (Sprungziel der Kaufleiste) bleibt an der Box. Jeder heute gezeigte Betrag bleibt (gleiche Funktionen preisstufen, unitPriceForCodeLine, formatCents), jeder mit Pflichtzusatz in der Nähe. Die Tests varianten.test.tsx, kaufbox.test.tsx, mengen-waehler.test.tsx und src/app/(site)/artikel/page.test.tsx bleiben grün; das Stückzahlfeld behält den zugänglichen Namen „Stückzahl“.
2. E1-13 Verfügbarkeit mit Erklärung: Verfuegbarkeit bekommt additiv erklaerung?: string (öffnet per Klick ein InfoTip, nicht bei Hover; Trefferfläche 44 px; ohne Text kein Fragezeichen) und darstellung?: 'zeile' | 'kasten'. 'kasten' gilt für nicht lieferbar: Glyphe GlyphVerbot auf bg-danger-soft (prüfe in tailwind.config, dass es das Token gibt; sonst bg-surface-muted), ein Satz und ein Slot für eine Handlung. Erklärtexte nur aus Daten: Prüfe, ob die Einstellungen (content/settings.json, Typ in src/lib/types.ts) schon Felder dafür haben. Wenn nicht, KEINE Felder anlegen und KEINE Texte erfinden; dann kommt nur der Mechanismus mit Test.
3. E1-14 Zahlarten und Verweise am Knopf: Unter dem Kaufknopf der Artikelseite steht die vorhandene ZahlartenZeile (Quelle wie in Warenkorb und Kasse; lies, wie sie dort eingebunden ist; ohne Online-Zahlung bleibt sie leer) und zwei Textlinks „Versand und Zahlung“ und „Widerrufsrecht“ zu den bestehenden Rechtsseiten (suche die echten Pfade unter src/app/(site)/rechtliches oder ähnlich; erfinde keine). Keine neuen Aussagen, keine Siegel.
4. E2-05: Die Eigenschaften der Artikelseite stehen im Baustein EigenschaftenTabelle statt im Eigenbau, wenn der Baustein die Daten trägt (echte table, th scope=row, Zeilen mindestens 40 px). Keine Downloads.
Desktop: Kaufbox in der festen rechten Spalte wie heute. Mobil: eine Spalte; die Kaufleiste unten ist schon fertig.`,
  },
  {
    id: 'P6-schublade',
    dateien: [
      'src/components/warenkorb/warenkorb-schublade.tsx',
      'src/components/warenkorb/warenkorb-schublade.test.tsx',
      'src/lib/store/schublade.ts',
      'src/app/(site)/warenkorb/warenkorb-ansicht.tsx',
      'src/app/(site)/warenkorb/code-profil-bild.tsx',
      'src/components/warenkorb/positions-bild.tsx',
    ],
    tests: 'src/components/warenkorb src/app/(site)/warenkorb src/lib/preis-schnappschuss-darstellung.test.tsx src/lib/store',
    auftrag: `Paket P6 · Warenkorb-Schublade als Kaufzentrale (Plan E1-08).
Dateien (nur diese, plus deren Tests und neue Testdateien): src/components/warenkorb/warenkorb-schublade.tsx, src/lib/store/schublade.ts, src/app/(site)/warenkorb/warenkorb-ansicht.tsx, src/app/(site)/warenkorb/code-profil-bild.tsx (nur additiv), neue Datei src/components/warenkorb/positions-bild.tsx. NICHT ändern: src/lib/store/cart.ts, src/lib/types.ts (das Feld bildUrl?: string an Standard-Positionen gibt es schon), src/components/ui/leerzustand.tsx (nur verwenden), die Kasse.
1. Titel „Warenkorb (3 Artikel)“ mit der Summe aller Stückzahlen (1 → „1 Artikel“); leer nur „Warenkorb“.
2. Jede Position links ein Bild 56 × 56 px (rounded-bild, Fläche bg-surface-muted). Gemeinsamer Baustein PositionsBild in src/components/warenkorb/positions-bild.tsx: Standardartikel mit bildUrl zeigen das Foto (nur wenn die Adresse mit „/“ beginnt und nicht mit „//“; lies, wie warenkorb-ansicht.tsx heute Bilder zeigt, und mach es genauso, z. B. next/image mit festen Maßen), Codeschlüssel zeigen das vorhandene Codeprofil-Bild (code-profil-bild.tsx), alles andere eine passende Fach-Glyphe aus src/components/visual/glyphen (z. B. GlyphSchluessel, GlyphZylinder, GlyphPaket). Derselbe Baustein auf /warenkorb für Standardartikel mit bildUrl (heute Glyphe); Codeschlüssel und Zylinder dort wie heute. Beträge auf /warenkorb bleiben exakt gleich.
3. Jede Position in der Schublade hat einen Textlink „Ändern“ zu /warenkorb#<uid>; dafür trägt jede Position auf /warenkorb die id der uid (prüfe, ob es sie schon gibt) und scroll-mt für den Kopf. Mengen ändern und Entfernen bleiben auf /warenkorb (Entscheidung A-092-14): KEIN Entfernen und keine Mengenwahl in der Schublade. Der Link schließt die Schublade beim Klick (lies, wie die Schublade heute schließt).
4. Eine neu hinzugefügte Position trägt etwa 6 Sekunden das Wort „Neu“ als neutrales Abzeichen (Badge aus '@/components/ui/badge'; Text, nicht nur Farbe). Erkennung ohne Änderung an cart.ts, z. B. über einen Vergleich der uids mit einem useRef oder einen Merker in schublade.ts.
5. Fuß bleibt: Zwischensumme aus cartTotals und formatCents wie heute, PreisHinweis mit Versand, „Zum Warenkorb“ als Kontur und „Zur Kasse“ in primary mit 48 px.
6. Leer: Baustein Leerzustand mit Titel „Ihr Warenkorb ist leer“, einem Satz und der Aktion „Zum Shop“ (ButtonLink zu /shop); darunter höchstens drei Textlinks zu Shop-Einstiegen, die es gibt (z. B. /schluessel-nach-code, /artikel).
7. Bewegung nur wie heute (Einfahren der Positionen); Fokusfalle, Escape und inert bleiben unverändert.`,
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
    `${GEMEINSAM}\n\n${p.auftrag}\n\nVorgehen: Lies zuerst alle Dateien deines Pakets und die Bausteine, die du verwendest. Setze dann jeden Punkt um. Führe am Ende tsc und \`_werkstatt/ausbau/werkzeuge/sicher.sh -- npx vitest run ${p.tests}\` aus und behebe Fehler in deinen Dateien. Berichte geänderte Dateien, umgesetzte und nicht umgesetzte Punkte (mit Grund), das Testergebnis und offene Punkte.`,
    { label: `umsetzen:${p.id}`, phase: 'Umsetzen', schema: UMSETZUNG, model: 'haiku', effort: 'high' },
  )
}

function pruefen(bericht, p) {
  return agent(
    `Du bist Gegenprüfer (Jury) für Paket ${p.id} des Shop-Umbaus. Du änderst KEINE Dateien.\n\n${GEMEINSAM}\n\nAUFTRAG DES PAKETS:\n${p.auftrag}\n\nBERICHT DES UMSETZERS:\n${JSON.stringify(bericht)}\n\nPrüfe adversarial. Lies die Änderungen mit \`git diff -- ${p.dateien.map((d) => `'${d}'`).join(' ')}\` und neue Dateien (\`git status --short\`). Fragen: (1) Ist jeder Punkt des Auftrags erfüllt? (2) Bricht etwas Logik (Warenkorb, Preise, Sperren, Varianten, Höchstmenge, Nachweis), Barrierefreiheit (Namen, Fokus, aria-live, 44 px, verschachtelte Interaktion), Next-16-Regeln (Server/Client-Grenze, 'use client', searchParams, useSearchParams ohne Suspense), Hydration (Browserspeicher vor dem Hydrieren), die roten Linien (R4 nichts erfinden, R9 Pflichtzusatz an jedem Betrag, R13 Nachweis, G8 Tests nicht abgeschwächt, G9 keine Beträge oder Rechtstexte geändert), die Gestaltungsregeln oder die Breite 360 px (Überlauf)? (3) Führe tsc und \`_werkstatt/ausbau/werkzeuge/sicher.sh -- npx vitest run ${p.tests}\` aus; Fehler in Dateien außerhalb des Pakets nennst du nur. Melde nur echte, belegte Befunde mit Datei und Zeile und einer konkreten Behebung; Geschmacksfragen ohne Folge lässt du weg. Urteil in zwei Sätzen.`,
    { label: `pruefen:${p.id}`, phase: 'Gegenprüfen', schema: PRUEFUNG, model: 'opus', effort: 'high' },
  ).then((pruefung) => ({ bericht, pruefung }))
}

async function nachbessern(stand, p) {
  const befunde = (stand?.pruefung?.befunde ?? []).filter((b) => b.schwere !== 'niedrig')
  if (!befunde.length) return { ...stand, nachbesserung: null }
  const nachbesserung = await agent(
    `${GEMEINSAM}\n\n${p.auftrag}\n\nDer Gegenprüfer hat diese Befunde in deinem Paket bestätigt. Setze jeden um (nur in den Dateien des Pakets):\n${JSON.stringify(befunde, null, 2)}\n\nFühre danach tsc und \`_werkstatt/ausbau/werkzeuge/sicher.sh -- npx vitest run ${p.tests}\` aus. Berichte, was du je Befund getan hast.`,
    { label: `nachbessern:${p.id}`, phase: 'Nachbessern', schema: UMSETZUNG, model: 'haiku', effort: 'high' },
  )
  return { ...stand, nachbesserung }
}

const ergebnisse = await pipeline(PAKETE, umsetzen, pruefen, nachbessern)
return PAKETE.map((p, i) => ({ paket: p.id, ...(ergebnisse[i] ?? { fehler: 'kein Ergebnis' }) }))
