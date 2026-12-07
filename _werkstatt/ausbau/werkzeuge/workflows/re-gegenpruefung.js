export const meta = {
  name: 're-gegenpruefung',
  description: 'RE-Prompt: die 26 nicht gegengeprüften Befunde (blocker, wichtig) der zweiten Prüfung gegen Prompt und Repository widerlegen oder bestätigen (5 Haiku-Prüfer)',
  phases: [{ title: 'Gegenprüfung', detail: 'je Prüfer 5 bis 6 Befunde, skeptisch, nur lesend' }],
}
const R = '/home/user/schluesselmacher24'
const BEF = `${R}/_werkstatt/redesign-paket-2026-12/re-lauf/BEFUNDE.md`
const PROMPT = args.prompttext
const DATEI = `${R}/_werkstatt/redesign-paket-2026-12/fusion/CODE-REVERSE-ENGINEERING.md`
const SCHEMA = {
  type: 'object',
  properties: {
    urteile: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Kennung wie in BEFUNDE.md, z. B. "ausfuehrung/RE-W03" oder "repofakten/F-02"' },
          urteil: { type: 'string', enum: ['bestätigt', 'teilweise', 'verworfen'] },
          begruendung: { type: 'string', description: 'kurz, mit Belegstellen (Datei:Zeile), was du selbst nachgesehen hast' },
          fix: { type: 'string', description: 'bei bestätigt: leer, wenn der Fix aus BEFUNDE.md so passt, sonst der berichtigte Fix; bei teilweise: der angepasste Fix; bei verworfen: leer' },
        },
        required: ['id', 'urteil', 'begruendung', 'fix'],
      },
    },
  },
  required: ['urteile'],
}
phase('Gegenprüfung')
const res = await parallel(args.gruppen.map((g, i) => () => agent(
  `Du prüfst Befunde zu einem Auftrags-Prompt für eine spätere Claude-Code-Sitzung (RE-Lauf: Reverse Engineering der Referenzseiten sicher24 und Gräfe24 für SM24). Du liest nur; ändere, verschiebe oder lösche keine Datei, kein git-Befehl außer lesenden (git log, git show, git diff, git grep).\n\n` +
  `Quellen:\n- Befunde: ${BEF} (jeder Befund hat einen Kopf "### <id> · <schwere> · ..." mit Stelle, Befund, Beleg, Fix)\n- Der geprüfte Prompt als reiner Text, Zeilennummern wie in den Befunden: ${PROMPT}\n- Dieselbe Fassung im Repository (Block im text-Zaun): ${DATEI}\n- Repository: ${R} (Arbeitsbranch claude/charming-heisenberg-q4ocfc, aktueller Stand; Steuerdateien unter _werkstatt/ausbau/, Werkzeuge unter _werkstatt/ausbau/werkzeuge/)\n\n` +
  `Deine Befunde: ${g.join(', ')}\n\n` +
  `Für jeden Befund:\n1. Lies ihn in BEFUNDE.md vollständig.\n2. Sieh die genannte Stelle im Prompt nach (Zeilennummern im reinen Text; der Wortlaut zählt, nicht die Nummer).\n3. Prüfe die Belege im Repository selbst (Datei und Zeile öffnen, Befehle nur lesend).\n4. Versuche den Befund zu widerlegen: Steht die Regel vielleicht schon anderswo im Prompt? Ist die Annahme über das Repository falsch? Ist der Fix überzogen oder erzeugt er einen neuen Widerspruch?\n5. Urteil: "bestätigt" (Befund trifft zu, Fix passt), "teilweise" (trifft zu, Fix muss angepasst werden; gib den angepassten Fix vollständig an), "verworfen" (trifft nicht zu; Grund mit Beleg).\n\n` +
  `Wichtige Rahmenbedingungen: Die Orchestrator-Sitzung 5e517e4d läuft weiter und arbeitet auf claude/charming-heisenberg-q4ocfc (ARBEITSBRANCH); nach A-093 geht auf Anweisung „alles live stellen“ alles, was dort liegt, auf main. Der RE-Lauf soll laut Gebrauchsanleitung auf einem eigenen Zweig rettung/re-<Sitzung> arbeiten. Gib alle ${g.length} Befunde zurück.`,
  { label: `gegenpruefung:${i + 1}`, phase: 'Gegenprüfung', model: 'haiku', schema: SCHEMA },
)))
const alle = res.filter(Boolean).flatMap((r) => r.urteile)
const erwartet = args.gruppen.flat()
const fehlt = erwartet.filter((id) => !alle.some((u) => u.id === id))
if (fehlt.length) log(`ohne Urteil: ${fehlt.join(', ')}`)
return alle
