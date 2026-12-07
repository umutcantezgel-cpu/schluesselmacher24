export const meta = {
  name: 'sm24-uebergabe-erheben',
  description: 'Stand von Webseite, offenen Aufgaben, Bildern und Prozess für den Übergabe-Prompt erheben (nur lesend)',
  phases: [{ title: 'Erheben', detail: 'vier Leser mit je eigenem Blick, nur lesend' }],
}

const GEMEINSAM = `Du arbeitest nur lesend im Repository /home/user/schluesselmacher24 (Projekt SCHLÜSSELMACHER24, ein Schlüsseldienst-Shop mit Next.js 16, Payload 3, Vercel). Ändere keine Datei, committe nie, starte keinen Server und keinen Build, rufe keine fremden Seiten ab. Die Werkstatt-Dokumente liegen unter _werkstatt/ausbau/ (Deutsch). Heute ist der 07.12.2026, etwa 18:25 MEZ. Kontext: Die Sitzung 5e517e4d wird gleich beendet; ein neuer Chat soll nahtlos weitermachen. Dafür brauche ich einen genauen, belegten Stand. Gib nur Aussagen zurück, die du in den Dateien gefunden hast, jeweils mit Quelle (Datei und Abschnitt, Kennung oder Zeilennummer). Erfinde nichts; was du nicht findest, nennst du als unbekannt. Schreibe deutsch, knapp und sachlich.`

const OFFEN = {
  type: 'object',
  properties: {
    punkte: { type: 'array', items: { type: 'object', properties: {
      kennung: { type: 'string', description: 'z. B. MA-72, A-110, LG18-Bestand, oder leer' },
      titel: { type: 'string' },
      wer: { type: 'string', description: 'Inhaber, Nutzer, CODE (Claude Code), Chrome (Claude in Chrome) oder gemischt' },
      zustand: { type: 'string', description: 'offen, teilweise, wartet, erledigt' },
      naechster_schritt: { type: 'string' },
      quelle: { type: 'string' },
    }, required: ['titel', 'wer', 'zustand', 'quelle'] } },
    erledigt_aber_in_alten_listen: { type: 'array', items: { type: 'string' }, description: 'Punkte, die in älteren Listen (z. B. PRUEFPUNKT.md vom 29.11.) noch offen stehen, laut neueren Einträgen aber erledigt sind, mit Beleg' },
    hinweise: { type: 'array', items: { type: 'string' } },
  },
  required: ['punkte', 'erledigt_aber_in_alten_listen', 'hinweise'],
}

const WEB = {
  type: 'object',
  properties: {
    produktion: { type: 'array', items: { type: 'string' }, description: 'Fakten zur Live-Seite: Domain, Hosting, Modus (Schaufenster ohne Datenbank?), Indexierung/noindex, Zahl der Seiten, ob etwas kaufbar ist, Nebendomains, Rollback-Kandidat, letzter Livegang; jeweils mit Quelle' },
    technik: { type: 'array', items: { type: 'string' }, description: 'Versionen und Bausteine aus package.json und Doku, mit Quelle' },
    befehle: { type: 'array', items: { type: 'object', properties: { zweck: { type: 'string' }, befehl: { type: 'string' }, quelle: { type: 'string' } }, required: ['zweck', 'befehl', 'quelle'] } },
    livegang_ablauf: { type: 'array', items: { type: 'string' }, description: 'Wie ein Livegang hier abläuft und geprüft wird (aus A-111, A-112, PRUEFPUNKT, STATUS), mit Quelle' },
    wichtige_pfade: { type: 'array', items: { type: 'object', properties: { pfad: { type: 'string' }, zweck: { type: 'string' } }, required: ['pfad', 'zweck'] } },
    warnungen: { type: 'array', items: { type: 'string' }, description: 'Fallen und Verbote, die ein neuer Chat kennen muss, mit Quelle' },
  },
  required: ['produktion', 'technik', 'befehle', 'livegang_ablauf', 'wichtige_pfade', 'warnungen'],
}

const BILD = {
  type: 'object',
  properties: {
    register: { type: 'string', description: 'Zahl der Einträge in src/bilder/register.ts und wie Bilder gebunden werden' },
    live_ohne_bild: { type: 'array', items: { type: 'string' }, description: 'Bild-IDs, für die live noch ein Platzhalter steht oder die Stelle leer bleibt, mit Quelle' },
    runde4: { type: 'array', items: { type: 'string' }, description: 'Was das Paket gemini-json/runde4 enthält, wie der Lauf gedacht ist, welche Adressen es nutzt' },
    ablauf_nach_dem_lauf: { type: 'array', items: { type: 'string' }, description: 'Wie gelieferte Bilder zugeordnet, geprüft und eingelesen werden (Werkzeuge, Befehle, Regeln), mit Quelle' },
    regeln: { type: 'array', items: { type: 'string' }, description: 'Feste Regeln zu Bildern (echte Fotos E01-E08, nie über GitHub, Symbolbild-Satz, Rechte, Größe), mit Quelle' },
    offene_entscheidungen: { type: 'array', items: { type: 'string' }, description: 'z. B. MA-72, MA-73, MA-74, bindende Bildwahl A-094, Logo; mit Quelle' },
    branch_bilder_eingang: { type: 'string', description: 'Was es mit dem Remote-Branch bilder/eingang auf sich hat, falls in den Dokumenten erwähnt; sonst unbekannt' },
  },
  required: ['register', 'live_ohne_bild', 'runde4', 'ablauf_nach_dem_lauf', 'regeln', 'offene_entscheidungen', 'branch_bilder_eingang'],
}

const PROZESS = {
  type: 'object',
  properties: {
    plan_stand: { type: 'string', description: 'Ausgabe von node _werkstatt/ausbau/werkzeuge/plan.mjs stand (wörtlich gekürzt) oder warum nicht lesbar' },
    anforderungen: { type: 'string', description: 'Stand der Anforderungen (belegt/gesamt) aus ANFORDERUNGEN.json, anforderungen.mjs pruefen oder Berichten, mit Quelle' },
    kontingent: { type: 'string', description: 'letzte Zeilen von KONTINGENT.md' },
    wachhund_und_weckrufe: { type: 'string' },
    sitzungsregeln: { type: 'array', items: { type: 'string' }, description: 'Regeln für eine neue Sitzung: Startritual, Branch nach 8.2, Sitzungskennung, Herzschlag, Statuszeile, Datenweiche, Modelle, Commits, Livegang nur auf Anweisung; mit Quelle' },
    statuszeilen_beispiele: { type: 'array', items: { type: 'string' }, description: 'die letzten zwei Statuszeilen oben in STATUS.md wörtlich' },
    offene_pakete: { type: 'array', items: { type: 'string' }, description: 'laufende oder angefangene Pakete laut PLAN/STATUS, mit Quelle; leer wenn keine' },
    veraltet: { type: 'array', items: { type: 'string' }, description: 'Steuerdateien, die erkennbar veraltet sind (z. B. Stand-Datum lange zurück), mit Beleg' },
  },
  required: ['plan_stand', 'anforderungen', 'kontingent', 'wachhund_und_weckrufe', 'sitzungsregeln', 'statuszeilen_beispiele', 'offene_pakete', 'veraltet'],
}

const AUFTRAEGE = [
  { key: 'offen', schema: OFFEN, prompt: `${GEMEINSAM}

Aufgabe: Erhebe ALLE offenen Aufgaben und Entscheidungen. Lies dazu vollständig: _werkstatt/ausbau/MENSCHEN.md, die letzten acht Einträge in _werkstatt/ausbau/STATUS.md (Abschnitte „Offen“ und „Nächster Schritt“), in _werkstatt/ausbau/ENTSCHEIDUNGEN.md die Einträge A-094 bis A-113 (suche die Überschriften „## A-0..“/„## A-1..“ und lies jeweils die Teile „Offen“, „Offen beim Inhaber“, „Bestand“, „Folgepaket“), dazu _werkstatt/ausbau/PRUEFPUNKT.md (veraltet, Stand 29.11.) und _werkstatt/redesign-paket-2026-12/gemini-json/LUECKENANALYSE.md (Abschnitt mit „Stand 7.12.“). Ordne jeden Punkt zu: wer handeln muss (Inhaber, Nutzer, CODE, Chrome) und was der nächste Schritt ist. Prüfe bei älteren offenen Punkten, ob neuere Einträge sie erledigt haben, und melde solche Fälle unter erledigt_aber_in_alten_listen.` },
  { key: 'web', schema: WEB, prompt: `${GEMEINSAM}

Aufgabe: Beschreibe die Webseite und die Technik so, dass ein neuer Chat sofort sicher arbeiten kann. Lies: package.json (Versionen von next, react, payload und wichtigen Paketen; Skripte), vercel.json, next.config.ts (nur Überblick), _werkstatt/ausbau/LEITSTAND.md, AGENTS.md, _werkstatt/ausbau/werkzeuge/LIESMICH.md, _werkstatt/ausbau/protokolle/einrichtung.md (Überblick), in _werkstatt/ausbau/ENTSCHEIDUNGEN.md die Einträge A-087, A-110, A-111 und A-112 und die letzten drei Einträge in _werkstatt/ausbau/STATUS.md. Fasse zusammen: was live ist (Domain www.schluesselmacher24.de, Modus, noindex, Seitenzahl, Shop-Zustand, Nebendomains, Rollback), wie ein Livegang hier abläuft und geprüft wird, welche Befehle für Prüfungen gelten (alles über _werkstatt/ausbau/werkzeuge/sicher.sh), wichtige Pfade (src/, content/, src/bilder/register.ts, _werkstatt/...), und welche Verbote und Fallen ein neuer Chat kennen muss.` },
  { key: 'bilder', schema: BILD, prompt: `${GEMEINSAM}

Aufgabe: Erhebe den Stand der Bilder. Lies: src/bilder/register.ts (Zahl der Einträge zählen, Aufbau verstehen; nicht jede Zeile wiedergeben), _werkstatt/redesign-paket-2026-12/gemini-json/LUECKENANALYSE.md (vor allem die neuesten Stände vom 6. und 7.12.), _werkstatt/redesign-paket-2026-12/gemini-json/README.md (die Nachträge vom 7.12.), _werkstatt/redesign-paket-2026-12/gemini-json/runde4/README.md und START-CHROME.md (Überblick: Konten, Ablauf, Abschnitte), _werkstatt/ausbau/werkzeuge/bilder-einlesen.mjs (Kopfkommentar und Aufruf), _werkstatt/ausbau/werkzeuge/LIESMICH.md (Bildteile), in _werkstatt/ausbau/MENSCHEN.md die Punkte MA-71 bis MA-74 und in _werkstatt/ausbau/ENTSCHEIDUNGEN.md die Einträge A-094, A-101 bis A-109 und A-113 (nur die Bildteile). Suche außerdem mit grep nach „bilder/eingang“ in _werkstatt, um zu klären, was dieser Remote-Branch ist.` },
  { key: 'prozess', schema: PROZESS, prompt: `${GEMEINSAM}

Aufgabe: Erhebe den Prozess- und Planstand. Führe aus: node _werkstatt/ausbau/werkzeuge/plan.mjs stand (nur lesend; wenn der Befehl etwas schreiben würde oder fehlschlägt, nicht wiederholen und den Grund melden). Lies: _werkstatt/ausbau/AUFTRAG.md Abschnitte 8 und 22, _werkstatt/ausbau/LEITSTAND.md, _werkstatt/ausbau/HERZSCHLAG.md, _werkstatt/ausbau/PRUEFPUNKT.md, die ersten 15 Zeilen und die letzten drei Einträge von _werkstatt/ausbau/STATUS.md, die letzten 15 Zeilen von _werkstatt/ausbau/KONTINGENT.md, _werkstatt/ausbau/WACHHUND.md (Kopf), _werkstatt/ausbau/ABNAHME.md (Kopf). Für die Anforderungen: Lies _werkstatt/ausbau/ANFORDERUNGEN.md (Kopf) und suche in STATUS.md/ENTSCHEIDUNGEN.md nach dem jüngsten Stand „Anforderungen“ bzw. „erfüllt“ (z. B. 298 von 352). Melde Steuerdateien, die erkennbar veraltet sind.` },
]

phase('Erheben')
const ergebnisse = await parallel(AUFTRAEGE.map((a) => () =>
  agent(a.prompt, { label: `erheben:${a.key}`, phase: 'Erheben', schema: a.schema, model: 'haiku' })
    .then((r) => ({ key: a.key, r }))))
const aus = {}
for (const e of ergebnisse.filter(Boolean)) aus[e.key] = e.r
const fehlend = AUFTRAEGE.map((a) => a.key).filter((k) => !aus[k])
if (fehlend.length) log(`Ohne Ergebnis: ${fehlend.join(', ')}`)
return aus