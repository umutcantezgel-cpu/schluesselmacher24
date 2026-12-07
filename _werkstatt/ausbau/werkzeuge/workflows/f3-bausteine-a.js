export const meta = {
  name: 'f3-bausteine-a',
  description: 'Fusionslauf F3, Gruppe A: Bausteinpakete B1 und B5 mit Haiku-Agenten bauen (ohne Prüfrunden durch Agenten)',
  phases: [{ title: 'Bauen', detail: 'je Paket ein Haiku-Agent, nur eigene Dateien' }],
}
const SCHEMA = {
  type: 'object',
  properties: {
    paket: { type: 'string' },
    neue_dateien: { type: 'array', items: { type: 'string' } },
    geaenderte_dateien: { type: 'array', items: { type: 'string' } },
    pruefungen: { type: 'array', items: { type: 'object', properties: { befehl: { type: 'string' }, ergebnis: { type: 'string' } }, required: ['befehl', 'ergebnis'] } },
    primary_ausnahmen: { type: 'array', items: { type: 'object', properties: { datei: { type: 'string' }, klasse: { type: 'string' }, grund: { type: 'string' } }, required: ['datei', 'klasse', 'grund'] } },
    offene_punkte: { type: 'array', items: { type: 'string' } },
  },
  required: ['paket', 'neue_dateien', 'geaenderte_dateien', 'pruefungen', 'primary_ausnahmen', 'offene_punkte'],
}
phase('Bauen')
const ergebnisse = await parallel(args.pakete.map((p) => () =>
  agent(`${p.auftrag}\n\n${args.gemeinsam}`, { label: p.id, phase: 'Bauen', model: 'haiku', schema: SCHEMA })))
return ergebnisse.map((e, i) => e ?? { paket: args.pakete[i].id, fehler: 'Agent ohne Ergebnis' })