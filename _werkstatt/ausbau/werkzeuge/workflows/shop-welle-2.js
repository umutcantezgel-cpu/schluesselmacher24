export const meta = {
  name: 'shop-welle-2',
  description: 'Shop-Umbau Welle 2: Codelinien-Liste, Codeprodukt-Seite, Kopf und Menü umsetzen, gegenprüfen, nachbessern',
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
- Nur die Dateien deines Pakets ändern. Andere Agenten arbeiten gleichzeitig an anderen Dateien (Artikelliste, Artikelseite, Warenkorb-Schublade und weitere Pakete); tsc- oder Testfehler in fremden Dateien ignorierst du und nennst sie im Bericht.
- Gemeinsamer Kern ist fertig und bleibt unverändert: src/components/shop/in-den-warenkorb.tsx, src/components/shop/kauf-leiste.tsx (Kaufleiste: Props knopfId, zielId, preis, preisZusatz, aktion {text, ausfuehren(): boolean, ansage}, sprungText, fokusId), src/lib/store/cart.ts, src/lib/types.ts.
- Vor Next-spezifischem Code die passende Anleitung unter node_modules/next/dist/docs/ lesen (Next 16: params und searchParams sind Promises; useSearchParams in statischen Seiten erzwingt eine Suspense-Grenze).
- Tests nie abschwächen, überspringen oder löschen (G8). Ändert sich Markup absichtlich, passe nur den Selektor an und behalte die Stärke der Aussage. Neue Logik bekommt neue Tests.
- Preise, Staffeln, Beträge, Rechtstexte, Zahlarten, Fristen, Firmendaten nie ändern oder erfinden (G9, R4, R9). Jeder sichtbare Betrag steht mit Pflichtzusatz (PreisHinweis aus '@/components/recht/preis-hinweis') in der Nähe. Der Preis-Schnappschuss src/lib/preis-schnappschuss-darstellung.test.tsx muss ohne Änderung seiner Sollwerte grün bleiben.
- Nichts erfinden (R4): keine Lagerstückzahlen, keine Bewertungen oder Sterne, kein Bestseller, keine Lieferzeit ohne Datenfeld; der Hersteller-Platzhalter „[Hersteller eintragen]“ erscheint nie (gepflegt() aus '@/lib/codelinie'). Texte sachlich, Sie-Form, ohne Floskeln, ohne Gedankenstrich als Stilmittel.
- Berechtigungsnachweis (R13): Schlüssel nach Code und Schließsysteme nie ohne gültigen Code und Nachweis in den Warenkorb; der Kaufknopf steht nie vor dem Nachweis.
- Gestaltung: keine Schatten als Schmuck, kein Hover-Vergrößern, keine neuen Animationen (vorhandene Klassen dürfen bleiben), Bewegung nur mit der Variante ruhig: (kein motion-reduce:), Ziele mindestens 44 px, Fokus sichtbar, Farbe nie allein als Träger, Beträge mit tabular-nums, Mono nur für Codeangaben. Mobil ab 360 px Breite ohne Überlauf.
- Barrierefreiheit: echte Buttons und Links, aria-live für Bestätigungen, Labels für Felder, keine verschachtelten interaktiven Elemente.
- Kommentare deutsch im Stil der Datei; in neuen Kommentaren die Kennung A-110 nennen.`

const PAKETE = [
  {
    id: 'P5-codeliste',
    dateien: [
      'src/app/(site)/schluessel-nach-code/linien-zeile.tsx',
      'src/app/(site)/schluessel-nach-code/linien-liste.tsx',
      'src/app/(site)/schluessel-nach-code/shop-liste.tsx',
      'src/app/(site)/schluessel-nach-code/page.tsx',
      'src/app/(site)/schluessel-nach-code/page.test.tsx',
      'src/app/(site)/schluessel-nach-code/shop-seiten.test.tsx',
      'src/lib/codelinie-texte.ts',
    ],
    tests: 'src/app/(site)/schluessel-nach-code src/lib/codelinie',
    auftrag: `Paket P5 · Codelinien-Liste /schluessel-nach-code als Kaufliste (Plan E1-04, dazu die Code-Übernahme aus der Adresse aus E1-10).
Dateien (nur diese, plus deren Tests und neue Testdateien): src/app/(site)/schluessel-nach-code/linien-zeile.tsx, linien-liste.tsx, shop-liste.tsx, page.tsx (alle im Ordner src/app/(site)/schluessel-nach-code), src/lib/codelinie-texte.ts. NICHT ändern: die Produktseite src/app/(site)/schluessel-nach-code/[slug]/ (anderes Paket), src/components/ui/verfuegbarkeit.tsx (anderes Paket; nur verwenden).
1. Die Zeile (LinienZeileInhalt) bleibt ein einziger Link zur Produktseite, ohne verschachtelte Bedienelemente. Rechts eine Kaufspalte: Preis je Stück (text-lead, fett, tabular-nums) mit dem Zusatz „je Stück“ und dem Pflichtzusatz wie heute; darunter die Staffel MIT Betrag aus staffelStufen (z. B. „ab 3 Stück je 4,40 €“; nur eine Stufe, die gilt und wirklich günstiger ist, wie heute ausgewählt); Lieferzeit nur gepflegt (deliveryTime). Statt des stummen Pfeils steht eine sichtbare Beschriftung „Code eingeben“ mit Pfeil-Glyphe in accent (Teil des Links, kein eigener Link). Nicht lieferbare Linien zeigen statt Preis die Verfügbarkeit mit Glyphe und Wort (Baustein Verfuegbarkeit aus '@/components/ui/verfuegbarkeit'), nie nur Farbe.
2. Bild 64 px (mobil 56 px), nur echtes Produktfoto, sonst wie heute die ruhige Fläche oder eine Fach-Glyphe (GlyphSchluessel). Zeile mindestens 72 px hoch, Haarlinie zwischen den Zeilen.
3. Über der Liste: Trefferzeile „8 Codelinien“ (1 → „1 Codelinie“; Änderungen per aria-live polite) und der Schalter „Nur lieferbare“ (Ankreuzfeld, 44-px-Trefferfläche), der nicht lieferbare Linien ausblendet. Lies shop-liste.tsx genau: Suche, Herstellerfilter und Code-Prüfung dort bleiben erhalten.
4. Prüft der Besucher einen Code im Suchfeld der Liste, rücken passende Linien nach oben (bestehende Prüfung, vorhandener Hinweis „Code passt“ o. ä. bleibt).
5. Code aus der Adresse (aus E1-10): Steht ?code=XXXX in der Adresse, übernimmt die Liste den Code nach dem Hydrieren einmal aus window.location.search (useEffect; KEIN useSearchParams, KEIN searchParams in page.tsx, die Seite bleibt statisch) in ihr Code- bzw. Suchfeld, und die passenden Linien stehen oben. Das Ziel #codelinien muss es als id an der Liste geben (prüfe, ob es sie schon gibt). Tests dazu.
6. Mobil (360 px): Kaufspalte rutscht unter den Titel oder bleibt rechts schmal, nichts läuft über; Preis und „Code eingeben“ bleiben sichtbar.
Nicht: keine Kaufhandlung in der Liste (R13), keine Badges „Topseller“, keine Zebra-Farben fremder Shops, keine Herstellerlogos, keine Streichpreise. Preis-Schnappschuss der Produktseite bleibt unverändert.`,
  },
  {
    id: 'P4-codeprodukt',
    dateien: [
      'src/app/(site)/schluessel-nach-code/[slug]/bestell-formular.tsx',
      'src/app/(site)/schluessel-nach-code/[slug]/page.tsx',
      'src/app/(site)/schluessel-nach-code/[slug]/code-aus-adresse.tsx',
    ],
    tests: 'src/app/(site)/schluessel-nach-code src/lib/preis-schnappschuss-darstellung.test.tsx src/components/shop',
    auftrag: `Paket P4 · Kaufbox der Codeprodukt-Seite /schluessel-nach-code/[slug] (Plan E1-06, E1-07 Codeteil, E2-05 Codeteil).
Dateien (nur diese, plus Tests im selben Ordner und neue Testdateien): src/app/(site)/schluessel-nach-code/[slug]/bestell-formular.tsx, src/app/(site)/schluessel-nach-code/[slug]/page.tsx, src/app/(site)/schluessel-nach-code/[slug]/code-aus-adresse.tsx (nur falls nötig). Bausteine nur verwenden, nicht ändern: src/components/shop/kauf-leiste.tsx, src/components/shop/kaufbox.tsx, src/components/shop/mengen-waehler.tsx, src/components/shop/eigenschaften-tabelle.tsx, src/components/vertrauen/zahlarten-zeile.tsx, src/components/ui/verfuegbarkeit.tsx (andere Pakete ändern einige davon gleichzeitig additiv; nutze nur Props, die es schon gibt).
Ziel: Das Bestellformular übernimmt die Ordnung einer Shop-Kaufbox, ohne Felder, Prüfungen oder das Absenden zu ändern (submit, Live-Prüfung, Pflichtverhalten des Nachweises, Einwilligungen bleiben gleich, G9).
1. Reihenfolge der Box: oben der Preis je Stück groß (text-headline, tabular-nums) mit „je Stück“ und PreisHinweis, darunter die Staffel; dann das Codefeld mit der vorhandenen Live-Prüfung und dem Schlüsselbild; dann der Kasten Berechtigungsnachweis (R13) mit dem bestehenden Pflichtverhalten; DANN Stückzahl und Knopf „In den Warenkorb“ in EINER Zeile (Knopf nie vor dem Nachweis); darunter Sperrgrund als Text (über aria-describedby mit dem Knopf verknüpft), danach Verfügbarkeit, Lieferzeit (nur gepflegt) und ZahlartenZeile (Quelle wie im Warenkorb). Der Knopf bleibt deaktiviert, bis Code und Nachweis gültig sind; die vorhandene Logik dafür bleibt.
2. Desktop ab 1024 px: Erklärteil links, Bestellbox rechts klebend (sticky, top unter dem Kopf); mobil eine Spalte, die Box direkt nach Titel und Preis. Lies page.tsx und das bestehende Raster (A-092-37: gleiches Raster wie die Artikelseite) und ändere nur so viel wie nötig.
3. Preis-Schnappschuss: Die Zahl und die Werte der Beträge auf der Seite bleiben GLEICH (Test „Codeprodukt-Seite des ersten Musterslugs“ in src/lib/preis-schnappschuss-darstellung.test.tsx muss ohne Änderung grün bleiben). Die Staffeltabelle bleibt vollständig im Markup; mobil darf sie in einem details-Element „Staffelpreise anzeigen“ stecken. Keine Beträge doppeln oder entfernen.
4. Kaufleiste am Smartphone (gemeinsamer Baustein KaufLeiste): erscheint, solange der Kaufknopf der Box nicht im Bild ist; Preis mit Pflichtzusatz und Zusatz „je Stück“. Solange Code oder Nachweis fehlen, heißt der Knopf „Code eingeben“ (sprungText) und springt zur Box mit Fokus auf das Codefeld (fokusId = id des Codefelds). Sind Code und Nachweis gültig, löst „In den Warenkorb“ (aktion) DIESELBE Absendefunktion des Formulars aus (z. B. form.requestSubmit() oder die vorhandene Handlerfunktion), keine zweite Logik; ausfuehren gibt nur true zurück, wenn die Position wirklich im Warenkorb liegt. Lies src/components/shop/kauf-leiste.tsx.
5. E2-05: Die technischen Angaben (System, Codeformat, Codebereich, Schlüsseltyp, soweit gepflegt) stehen im Baustein EigenschaftenTabelle, wenn er die Daten trägt; Mono nur für Codeangaben. Keine Downloads.
6. Mobil (360 px) ohne Überlauf, Ziele 44 px; keine neue Bewegung; Nachweiskasten in info-Tönen, keine Warnfarbe als Schmuck.`,
  },
  {
    id: 'P7-kopf-menue',
    dateien: [
      'src/components/layout/site-header.tsx',
      'src/components/layout/site-header.test.tsx',
      'src/components/layout/menue.tsx',
      'src/lib/navigation.ts',
      'src/components/visual/glyphen/sortiment.tsx',
      'src/components/visual/glyphen/glyphen.test.tsx',
      'src/app/(site)/layout.tsx',
    ],
    tests: 'src/components/layout src/components/visual src/lib/navigation',
    auftrag: `Paket P7 · Kopf mit Shop-Einstieg und Menü mit Shop-Block (Plan E1-09; der Nutzer hat die Kopfbelegung A-092-19 mit A-110 für den Shop-Umbau geöffnet).
Dateien (nur diese, plus deren Tests und neue Testdateien): src/components/layout/site-header.tsx, src/components/layout/menue.tsx, src/lib/navigation.ts, neue Glyphe src/components/visual/glyphen/sortiment.tsx (mit Eintrag, wo Glyphen registriert oder getestet werden, z. B. glyphen.test.tsx), src/app/(site)/layout.tsx (nur falls nötig, um Kategoriedaten an das Menü zu geben).
1. Kopf ab 768 px: Zwischen „Termin“ und „Warenkorb“ steht ein beschrifteter Symbolknopf „Shop“ (Link zu /shop) im selben Format wie die anderen Symbolknöpfe des Kopfs (heute 80 × 64 px mit Glyphe und Beschriftung; lies site-header.tsx). Die Beschriftung „Shop“ ist ab 1024 px sichtbar, darunter nur die Glyphe; der zugängliche Name lautet „Shop, alle Kategorien“ (die sichtbare Beschriftung muss im Namen enthalten sein). Die Glyphe ist neu (sortiment.tsx) und folgt genau dem Formsystem der vorhandenen Glyphen (IconBase, gleiche Rasterung, Strichstärke, Enden; lies zwei bis drei vorhandene Glyphen wie paket.tsx und warenkorb.tsx): zum Beispiel vier Fächer oder Schachteln im Regal. Kein Hover-Zoom, keine neue Bewegung.
2. Prüfe die Breiten 768, 1024, 1280 und 1440 px am Code (Summe der Breiten im Kopf): Das Suchfeld darf schmaler werden, aber nichts darf überlaufen oder umbrechen; wenn es bei 768 bis 1023 px nicht passt, erscheint der Shop-Knopf erst ab 1024 px und das begründest du im Bericht.
3. Warenkorbzähler: Bei 0 bleibt die Zahl verborgen und der Name lautet „Warenkorb, leer“; ab einem Artikel zeigt der Knopf die Stückzahl (wie heute; prüfe, dass das so ist, und ergänze nur, was fehlt).
4. Menü: Unter 768 px (und gern auch darüber) beginnt das Menü mit dem Block „Shop“: alle sichtbaren Shop-Kategorien mit Anzahl in Klammern (Daten aus der Datenschicht, z. B. getShopKategorien und die vorhandene Zählfunktion, die /shop für „N Produkte“ benutzt; lies src/app/(site)/shop/page.tsx und src/lib/data), darunter der Link „Alle Kategorien“ zu /shop. Die Daten kommen serverseitig (Layout oder dort, wo das Menü heute seine Daten bekommt) und gehen als schlanke Liste (Name, href, Anzahl) an das Menü; keine Beispiel-Inhalte live zeigen, die heute verborgen sind (gleiche Sichtbarkeitsregeln wie /shop). Fehlen Daten, entfällt der Block.
5. Der Kopf klebt weiter wie heute (A-107: beim Hochscrollen wieder einblenden); Fokusreihenfolge logisch (Termin, Shop, Warenkorb). Ebenen, Höhen und das Verhalten des Kopfs bleiben sonst unverändert; site-header.test.tsx und vorhandene Menü-Tests bleiben grün, neue Tests für Knopf, Namen und Shop-Block.
Nicht: kein schwarzer Kontoknopf, keine Symbole ohne Beschriftung über 1024 px, kein Standortknopf.`,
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
    `Du bist Gegenprüfer (Jury) für Paket ${p.id} des Shop-Umbaus. Du änderst KEINE Dateien.\n\n${GEMEINSAM}\n\nAUFTRAG DES PAKETS:\n${p.auftrag}\n\nBERICHT DES UMSETZERS:\n${JSON.stringify(bericht)}\n\nPrüfe adversarial. Lies die Änderungen mit \`git diff -- ${p.dateien.map((d) => `'${d}'`).join(' ')}\` und neue Dateien (\`git status --short\`). Fragen: (1) Ist jeder Punkt des Auftrags erfüllt? (2) Bricht etwas Logik (Warenkorb, Preise, Sperren, Nachweis, Absenden), Barrierefreiheit (Namen, Fokus, aria-live, 44 px, verschachtelte Interaktion), Next-16-Regeln (Server/Client-Grenze, 'use client', searchParams, useSearchParams ohne Suspense, statische Seiten), Hydration (Browserspeicher vor dem Hydrieren), die roten Linien (R4 nichts erfinden, R9 Pflichtzusatz an jedem Betrag, R13 Nachweis und Knopf nach dem Nachweis, G8 Tests nicht abgeschwächt, G9 keine Beträge, Felder, Einwilligungen oder Rechtstexte geändert), die Gestaltungsregeln oder die Breite 360 px (Überlauf)? (3) Führe tsc und \`_werkstatt/ausbau/werkzeuge/sicher.sh -- npx vitest run ${p.tests}\` aus; Fehler in Dateien außerhalb des Pakets nennst du nur. Melde nur echte, belegte Befunde mit Datei und Zeile und einer konkreten Behebung; Geschmacksfragen ohne Folge lässt du weg. Urteil in zwei Sätzen.`,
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
