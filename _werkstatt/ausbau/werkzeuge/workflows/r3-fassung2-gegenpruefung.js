export const meta = {
  name: 'r3-fassung2-gegenpruefung',
  description: 'Gegenprüfung der sinngemäß übertragenen Sätze in Fassung 2 der Runde-3-Prompts',
  phases: [{ title: 'Prüfen', detail: 'zwei unabhängige Linsen auf die übertragenen Sätze' }],
}

const GEMEINSAM = `Arbeitsordner: /home/user/schluesselmacher24 (Repository). Nur lesen, nichts ändern, kein git außer "git diff" und "git show" zum Lesen.
Kontext: _werkstatt/redesign-paket-2026-12/werkzeuge/gemini_json.py erzeugt JSON-Bildprompts für Gemini (Bildgenerator). Das Feld critical_details enthält Zusatzsätze gegen beobachtete Fehlbilder. Eine Gegenprüfung hat 28 Änderungen bestätigt (Datei /tmp/claude-0/-home-user-schluesselmacher24/8c04a1e9-f760-5d39-bc57-502ed2caee90/scratchpad/r3-gegenpruefung.json, Felder auftrag_ids, alt, neu, begruendung). Diese 28 sind wortgleich eingebaut und NICHT Gegenstand dieser Prüfung.
Gegenstand sind nur die Stellen, die NICHT eigens gegengeprüft wurden:
 (a) Lichtsatz für K20a/b/c und K21a/b/c: positiver Satz statt der Aufzählung von Lichttechnik, sinngemäß nach dem bestätigten K17-Befund übertragen (gemini_json.py, Dict R3_LICHT).
 (b) Der neue Kamerasatz R3_MOBIL_KAMERA (Shift-Objektiv) gilt auch für H03a-M, H03b-M, H03c-M und DE-H1-mobil, die im bestätigten Befund nicht aufgezählt waren.
 (c) Das Zusammenspiel in DE-H2-mobil, DE-H3-mobil, DE-H5-mobil und H01a/b/c-M: Lage-Satz, Kamerasatz und neue Zusätze (R3_MOBIL_ZUSATZ) stehen jetzt hintereinander in critical_details.
Die fertigen Aufträge stehen in _werkstatt/redesign-paket-2026-12/gemini-json/auftraege/<ID>.json (Feld gemini_prompt mit image_type, scene, critical_details, composition, lighting, must_show, checkpoints, strictly_forbidden, avoid, extra_safeguards). Den Stand vor Fassung 2 zeigt "git diff HEAD -- _werkstatt/redesign-paket-2026-12/gemini-json/auftraege/<ID>.json".
Regeln des Generators: Jeder Zusatzsatz präzisiert die Szene, widerspricht ihr nicht und bringt keinen neuen Gegenstand ins Bild; positive Formulierungen wirken besser als Aufzählungen von Fehlbildern (Nennen eines Gegenstands lockt ihn ins Bild); kein Körperteil-Vergleich, wenn der Auftrag keine Hände hat.
Melde nur echte Probleme mit Beleg (Feld und Wortlaut). Wenn alles stimmt, liefere eine leere Befundliste. Bei Zweifel: lieber kein Befund als ein vermuteter.`

const SCHEMA = {
  type: 'object',
  properties: {
    befunde: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          auftrag_ids: { type: 'array', items: { type: 'string' } },
          schwere: { type: 'string', enum: ['hoch', 'mittel', 'niedrig'] },
          problem: { type: 'string' },
          beleg: { type: 'string' },
          vorschlag_neu: { type: 'string' },
        },
        required: ['auftrag_ids', 'schwere', 'problem', 'beleg', 'vorschlag_neu'],
      },
    },
    urteil: { type: 'string' },
  },
  required: ['befunde', 'urteil'],
}

const LINSEN = [
  { key: 'widerspruch', text: 'Linse WIDERSPRUCH UND NEUER GEGENSTAND: Prüfe für (a), (b) und (c), ob ein Satz einem anderen Feld desselben Auftrags widerspricht (image_type, scene, composition, lighting, must_show, checkpoints, strictly_forbidden, avoid, extra_safeguards) oder einen Gegenstand nennt, den die Szene nicht hat. Beispiele für echte Probleme: K20/K21 haben laut image_type "no shadow, no reflection"; passt "soft, even highlights" dazu? Nennt der K20-Satz den Knauf richtig (K20 = Knaufzylinder)? Passt ein Shift-Objektiv zu "eye level" und "no perspective distortion" bei H03-M und DE-H1-mobil? Steht in DE-H1-mobil etwas, das eine andere Kamerahöhe verlangt?' },
  { key: 'reihenfolge', text: 'Linse REIHENFOLGE, DOPPELUNG UND WIRKUNG: Prüfe für (b) und (c), ob die Sätze in critical_details in sinnvoller Reihenfolge stehen, sich nicht doppeln oder gegenseitig abschwächen (z. B. zwei Kamerasätze, die verschiedene Standorte nahelegen), und ob ein neuer Satz Wörter enthält, die ein bekanntes Fehlbild locken (Lampe, Fenster, Himmel, Decke, Licht im oberen Bildteil bei den mobilen Köpfen, deren obere 65 % leer bleiben müssen). Prüfe auch die Grammatik des zusammengesetzten Lage-Satzes in DE-H2-mobil (Mehrzahl "begin ... end").' },
]

phase('Prüfen')
const ergebnisse = await parallel(LINSEN.map(l => () =>
  agent(`${GEMEINSAM}\n\n${l.text}`, { label: `pruefen:${l.key}`, phase: 'Prüfen', schema: SCHEMA, model: 'opus', effort: 'high' })
    .then(r => ({ linse: l.key, ...r }))
))
return ergebnisse.filter(Boolean)
