export const meta = {
  name: 'f5d-zuordnung',
  description: 'F5d: 43 neue Rohbilder per Bildinhalt den bestandenen Aufträgen zuordnen und technische Mängel notieren (Haiku)',
  phases: [{ title: 'Zuordnen', detail: 'je Stapel ein Haiku-Prüfer, Vorschauen gegen Protokollzeilen', model: 'haiku' }],
}

const SCHEMA = {
  type: 'object',
  properties: {
    zuordnung: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          datei: { type: 'string' },
          auftrag: { type: 'string' },
          sicherheit: { type: 'string', enum: ['hoch', 'mittel', 'niedrig'] },
          begruendung: { type: 'string' },
          maengel: { type: 'string' },
          sauberkeit: { type: 'integer', minimum: 1, maximum: 5 },
        },
        required: ['datei', 'auftrag', 'sicherheit', 'begruendung', 'maengel', 'sauberkeit'],
      },
    },
  },
  required: ['zuordnung'],
}

function prompt(i) {
  return `Du ordnest generierte Bilder ihren Bildaufträgen zu. Du änderst nichts, schreibst keine Dateien und rufst keine Website auf.

Lies zuerst die JSON-Datei ${args.datei} mit dem Read-Werkzeug. Sie ist ein Array von Stapeln; dein Stapel hat den Index ${i} (0-basiert). Er enthält: klasse (Bildformat), dateien (absolute Pfade von JPEG-Vorschauen) und auftraege (alle bestandenen Aufträge dieses Formats, je mit auftrag-ID, sichtmerkmale = Beschreibung des gelieferten Bildes durch den Erzeuger, pruefnotiz und bemerkung). Die Aufträge mit gleicher Grund-ID und anderem Buchstaben (etwa A03a, A03b, A03c) sind Varianten desselben Motivs; unterscheide sie nach den sichtmerkmale so genau wie möglich.

Lies dann jede Datei deines Stapels mit dem Read-Werkzeug und ordne sie genau einem Auftrag zu (nach Bildinhalt gegen die sichtmerkmale). Jede Datei bekommt genau einen Eintrag; zwei Dateien deines Stapels sollen nicht denselben Auftrag bekommen, außer es geht wirklich nicht anders (dann Sicherheit "niedrig" und in der Begründung sagen).

Notiere je Datei:
- datei: nur der Dateiname ohne Pfad und ohne Endung (z. B. "1xqaup1xqaup1xqa").
- auftrag: die Auftrags-ID exakt wie in der Liste (z. B. "A03b").
- sicherheit: hoch, mittel oder niedrig.
- begruendung: welche Merkmale den Ausschlag geben (ein bis zwei Sätze).
- maengel: sichtbare technische Mängel, sonst "keine". Achte besonders auf: lesbare Schrift, Ziffern, Symbole oder Logos (auch auf Tasten, Gehäusen, Platinen, Knopfzellen, Schildern); falsche Physik (schwebende Teile, Teile ohne Halt, unmögliche Mechanik, gespiegelte Teile); verformte Hände; KI-Artefakte; Unschärfe am Hauptmotiv; harte Kanten oder Rahmen.
- sauberkeit: 1 bis 5 (5 = technisch einwandfrei und gut als Webbild nutzbar).`
}

const n = args.anzahl
const ergebnis = await parallel(
  Array.from({ length: n }, (_, i) => () => agent(prompt(i), { label: `zuordnen:${i + 1}`, phase: 'Zuordnen', schema: SCHEMA, model: 'haiku' }).then((r) => ({ stapel: i, ...(r ?? {}) }))),
)
return ergebnis