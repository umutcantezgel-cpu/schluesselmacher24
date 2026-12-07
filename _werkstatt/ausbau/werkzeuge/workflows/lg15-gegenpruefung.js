export const meta = {
  name: 'lg15-gegenpruefung',
  description: 'Livegang 15: Code-Unterschied f5243bd..1dcdf4d mit drei Findern prüfen, jeden Fund von einer Jury widerlegen lassen',
  phases: [
    { title: 'Finden', detail: 'drei Finder (Haiku) je Blickwinkel' },
    { title: 'Jury', detail: 'je Fund ein Gegenprüfer (Opus)', model: 'opus' },
  ],
}

const REPO = '/home/user/schluesselmacher24'
const DIFF = args.diff
const GEMEINSAM = `Repository: ${REPO} (Next.js 16 App Router, Payload 3, TypeScript). Prüfgegenstand ist der Unterschied
f5243bd..1dcdf4d, der seit heute 18:37 live ist (Produktion, noindex). Der Unterschied der Quelltexte liegt als Patch in
${DIFF} (1513 Zeilen); du kannst auch selbst \`git -C ${REPO} diff f5243bd..1dcdf4d -- <pfad>\` und \`git show 1dcdf4d:<pfad>\`
nutzen und jede Datei lesen. Hintergrund in ${REPO}/_werkstatt/ausbau/ENTSCHEIDUNGEN.md, Abschnitte A-094 bis A-100
(was eingebaut wurde und warum). Next-16-Dokumentation: ${REPO}/node_modules/next/dist/docs/.
NUR LESEN: nichts ändern, nichts committen, keine Netzaufrufe, keine Builds oder Server starten.
Melde nur Fehler, die im Unterschied entstanden sind oder durch ihn sichtbar werden, mit Datei, Zeile und wörtlichem Beleg
aus dem Code. Keine Stilfragen, keine Wünsche, keine Vermutungen ohne Beleg. Wenn du nichts Belastbares findest, gib eine
leere Liste zurück; das ist ein gutes Ergebnis. Höchstens 6 Funde, die schwersten zuerst. Antworte auf Deutsch.`

const FINDER = [
  { key: 'korrektheit', prompt: `${GEMEINSAM}
Blickwinkel KORREKTHEIT UND LAUFZEIT:
- Server- und Client-Grenzen: Das Bildregister src/bilder/register.ts darf nicht zusätzlich in Client-Bündel gelangen
  (A-095 Leistung, A-096: Registerbild setzt nur der Server ein, bildstelle-register.ts; A-099: Konfigurator lädt weder
  Register noch Server-Hilfe). Prüfe jede neue Import-Kette in Dateien mit 'use client'.
- Fehlende Bild-IDs (L03, L04, L50, R04 wurden in 1dcdf4d entfernt): Jede Stelle muss ohne Registereintrag den ruhigen
  Platzhalter mit data-bild-id zeigen statt zu werfen. Prüfe Zugriffe wie REGISTER[id]! oder fehlende Rückfälle.
- Fehleransicht (404 und Fehlergrenze, fehler-ansicht.tsx), Tutorial-Köpfe und Funktionszeichnungen (tutorial-inhalt.tsx),
  Ratgeber-Bilder (ratgeber-bilder.ts), Bauform-Bilder (form-bilder.ts, bauform-bild.ts, konfigurator.tsx), Startseite
  (vierte Konfigurator-Karte C05), sicherheitstechnik/page.tsx (C06), vor-ort/page.tsx (B04): Logikfehler, falsche
  Bedingungen, vertauschte IDs, falsches Seitenverhältnis gegenüber der Beschreibung in A-097/A-099.
- Tests: prüft ein neuer Test wirklich, was er behauptet (nicht nur Quelltext-Suche), oder ist er immer grün?` },
  { key: 'vorgaben', prompt: `${GEMEINSAM}
Blickwinkel VORGABEN UND ROTE LINIEN (aus CLAUDE.md / LEITSTAND):
- G9: Preise, Rechtstexte, Firmendaten, Zahl-/Konto-/Einwilligungsverhalten, Fristen dürfen sich nicht geändert haben.
  Suche im Unterschied nach geänderten Beträgen, Fristen, Rechtssätzen, Einwilligungstexten.
- R13: Berechtigungsnachweis in jedem Schlüsselweg. Ist durch Umbauten (z. B. sicherheitstechnik, vor-ort, Startseite,
  Konfigurator) ein Hinweis oder Link weggefallen?
- Kaufwege: Unter K-Bildern in Kaufwegen steht die Zeile „Symbolbild“ (A-094, LG14-1 in A-095, A-099 für K19 bis K21 im
  Konfigurator). Fehlt sie irgendwo, wo ein K-Bild neben Preis, Auswahl oder Warenkorbknopf steht?
- R8 Strukturdaten nur für Sichtbares; R9 Erreichbarkeit nur im Wortlaut des Inhabers, kein 24-Stunden-Versprechen;
  R12 Herstellermarken nur sachlich; R2 keine Brückenseiten; R4 nichts erfinden (z. B. neue Behauptungen in Texten von
  C05, C06, B04). A-031: Aktion der Karte C05 im Wortlaut des Code-Knopfs im Kopf.
- /sicherheitstechnik: Laut A-097 entfällt „Bestandsaufnahme“ unter „Passende Seiten“, die Seite hat weiter vier Links
  „Sicherheitscheck starten“. Stimmt das, und ist kein Ziel nun unerreichbar?` },
  { key: 'zugang', prompt: `${GEMEINSAM}
Blickwinkel ZUGÄNGLICHKEIT UND DARSTELLUNG:
- Alt-Texte: Inhaltsbilder brauchen einen Alt-Text aus dem Register; rein dekorative Bilder (z. B. K19 bis K21 in den
  Bauform-Karten, A-099) sind samt Zeile „Symbolbild“ für Screenreader ausgeblendet. Gibt es Bilder mit leerem alt, die
  Inhalt tragen, oder doppelte Ansagen?
- Platzhalter: aria-hidden, data-bild-id hinter class (A-097, bestehende Prüfung der Attributfolge).
- Überschriftenfolge, Fokus und Bedienbarkeit der neuen Elemente (Konfigurator-Karten mit Bild: Label und Eingabe
  verbunden? Infokästen L01 und L02 mit Bild in role="note").
- next/image: sizes passend zum Raster (A-097: Startseite ab 1024 px vier Spalten, ab 768 px zwei, sizes 284 px),
  priority/fetchPriority nur für das Bild über dem Falz, feste Seitenverhältnisse gegen Layoutsprünge, Überlauf bei 390 px.` },
]

const FUND = {
  type: 'object',
  properties: {
    funde: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          titel: { type: 'string' },
          datei: { type: 'string' },
          zeile: { type: 'integer' },
          schwere: { type: 'string', enum: ['hoch', 'mittel', 'niedrig'] },
          beschreibung: { type: 'string' },
          beleg: { type: 'string', description: 'wörtliches Zitat aus dem Code' },
          szenario: { type: 'string', description: 'konkreter Ablauf, der zum Fehler führt' },
        },
        required: ['titel', 'datei', 'zeile', 'schwere', 'beschreibung', 'beleg', 'szenario'],
      },
    },
  },
  required: ['funde'],
}

const URTEIL = {
  type: 'object',
  properties: {
    echt: { type: 'boolean' },
    schwere: { type: 'string', enum: ['hoch', 'mittel', 'niedrig', 'keine'] },
    begruendung: { type: 'string' },
    belege: { type: 'string' },
    nachbesserung: { type: 'string' },
  },
  required: ['echt', 'schwere', 'begruendung', 'belege', 'nachbesserung'],
}

phase('Finden')
const roh = await parallel(FINDER.map((f) => () =>
  agent(f.prompt, { label: `finden:${f.key}`, phase: 'Finden', schema: FUND, model: 'haiku' })
    .then((r) => (r?.funde ?? []).map((x) => ({ ...x, blick: f.key })))))

const alle = roh.filter(Boolean).flat()
const gesehen = new Map()
for (const f of alle) {
  const k = `${f.datei}:${Math.round(f.zeile / 8)}`
  if (!gesehen.has(k)) gesehen.set(k, f)
}
const rang = { hoch: 0, mittel: 1, niedrig: 2 }
const einzeln = [...gesehen.values()].sort((a, b) => rang[a.schwere] - rang[b.schwere])
const GRENZE = 6
const zuPruefen = einzeln.slice(0, GRENZE)
if (einzeln.length > GRENZE) log(`${einzeln.length - GRENZE} Funde niedriger Schwere ohne Jury: ${einzeln.slice(GRENZE).map((f) => f.titel).join(' | ')}`)
log(`${alle.length} Funde, ${einzeln.length} nach Zusammenlegen, ${zuPruefen.length} gehen an die Jury`)

phase('Jury')
const urteile = await parallel(zuPruefen.map((f, i) => () =>
  agent(`${GEMEINSAM}

Du bist Gegenprüfer. Ein Finder (Blickwinkel ${f.blick}) meldet:
Titel: ${f.titel}
Datei: ${f.datei}, Zeile ${f.zeile}, Schwere laut Finder: ${f.schwere}
Beschreibung: ${f.beschreibung}
Beleg: ${f.beleg}
Szenario: ${f.szenario}

Versuche den Fund zu WIDERLEGEN. Lies den Code am Stand 1dcdf4d selbst (der Finder kann falsch zitieren), prüfe, ob das
Szenario wirklich eintritt, ob eine Entscheidung in ENTSCHEIDUNGEN.md (A-031, A-092 bis A-100) oder ein Paketdokument unter
${REPO}/_werkstatt/redesign-paket-2026-12/ das Verhalten ausdrücklich so verlangt, und ob ein Test es festlegt.
Im Zweifel echt=false. echt=true nur, wenn du den Fehler am Code nachvollzogen hast; dann nenne eine knappe Nachbesserung.`,
    { label: `jury:${i + 1}:${f.datei.split('/').pop()}`, phase: 'Jury', schema: URTEIL, model: 'opus' })
    .then((u) => ({ ...f, urteil: u }))))

return {
  gesamt: alle.length,
  einzeln: einzeln.length,
  ohneJury: einzeln.slice(GRENZE),
  geprueft: urteile.filter(Boolean),
}
