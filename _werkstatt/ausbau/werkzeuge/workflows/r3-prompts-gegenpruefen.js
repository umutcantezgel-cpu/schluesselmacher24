export const meta = {
  name: 'r3-prompts-gegenpruefen',
  description: 'Runde-3-Bildprompts (critical_details) je Bildgruppe prüfen und Befunde gegenprüfen',
  phases: [
    { title: 'Prüfen', detail: 'je Bildgruppe Widersprüche, Lücken, Regelverstöße, Priming finden', model: 'opus' },
    { title: 'Gegenprüfen', detail: 'jeden Befund widerlegen oder bestätigen', model: 'opus' },
  ],
}

const ROOT = '/home/user/schluesselmacher24'
const AUFTR = ROOT + '/_werkstatt/redesign-paket-2026-12/gemini-json/auftraege'
const CSV = ROOT + '/_werkstatt/ausbau/bilder/eingang/bildprotokoll-2026-12-07-0030.csv'
const KL = ROOT + '/_werkstatt/redesign-paket-2026-12/gemini/00-START.md (lines 53-66, checklist KL-1..KL-10)'
const STAND = ROOT + '/_werkstatt/ausbau/bilder/eingang/STAND.md'

const GRUPPEN = [
  { key: 'hero', ids: ['H01a-M','H01b-M','H01c-M','H02a-M','H02b-M','H02c-M','H03a-M','H03b-M','H03c-M','DE-H1','DE-H1-mobil','DE-H2-mobil','DE-H3-mobil','DE-H4-mobil','DE-H5-mobil'] },
  { key: 'fahrzeug', ids: ['K17a','K17b','K17c','L08a','L08b','L08c','L52a','L52b','L05a','L05b','L06a','L06b','R10a','B03a','B03b','F01a','F01b','F01c','F02a','F02b','F02c'] },
  { key: 'tuer', ids: ['L29a','L29b','L32a','L32b','L36a','L36b','R03a','R03b','R05a','R05b','R07a','R07b','L24a','L20a','L20b','L20c','L27a','L27b','L27c'] },
  { key: 'packshot-zeichnung', ids: ['A04a','A04b','A04c','K20a','K20b','K20c','K21a','K21b','K21c','DE-01','DE-02','DE-03','DE-04','DE-05','DE-06','DE-07','DE-08','DE-10','DE-T1'] },
]

const BEFUND = {
  type: 'object',
  properties: {
    auftrag_ids: { type: 'array', items: { type: 'string' } },
    art: { type: 'string', enum: ['widerspruch', 'erfindung', 'regel', 'priming', 'luecke', 'sonstiges'] },
    schwere: { type: 'string', enum: ['hoch', 'mittel', 'niedrig'] },
    alt: { type: 'string', description: 'exact current critical_details sentence, or empty string for a new sentence' },
    neu: { type: 'string', description: 'replacement or added English sentence, or empty string to delete alt' },
    begruendung: { type: 'string', description: 'short, German, with the evidence (field name, CSV row)' },
  },
  required: ['auftrag_ids', 'art', 'schwere', 'alt', 'neu', 'begruendung'],
}
const PRUEF_SCHEMA = {
  type: 'object',
  properties: {
    geprueft: { type: 'array', items: { type: 'string' } },
    befunde: { type: 'array', items: BEFUND },
  },
  required: ['geprueft', 'befunde'],
}
const GEGEN_SCHEMA = {
  type: 'object',
  properties: {
    bestaetigt: { type: 'array', items: BEFUND },
    verworfen: { type: 'array', items: { type: 'object', properties: { alt: { type: 'string' }, neu: { type: 'string' }, grund: { type: 'string' } }, required: ['alt', 'neu', 'grund'] } },
  },
  required: ['bestaetigt', 'verworfen'],
}

const REGELN = `Context: these JSON image prompts are pasted, compacted to one line, into Google Gemini image generation (one new chat per job, only the first image counts). Each job file ${AUFTR}/<auftrag_id>.json has "gemini_prompt" (what Gemini receives) and "auftrag" (metadata; "pruefpunkte" are the acceptance checks, "korrektur_erlaubt" the allowed one-shot correction sentences). The field "critical_details" is NEW in this round: it was written to fix the defects that made earlier attempts fail. All other fields are the owner's original text and must stay unchanged (a fidelity check requires every original sentence exactly once) — so any fix must be a change to, deletion of, or addition to a critical_details sentence.
Evidence of earlier failures: ${CSV} (columns auftrag_id, versuch, konto, qa_ergebnis, qa_gruende, sichtmerkmale, bemerkung; earlier job ids may carry suffixes such as -v2, -p, -r, n). Acceptance checklist: ${KL}. Run lessons: ${STAND} (e.g. a "softbox" wording produced visible light shapers; mobile 9:16 heroes kept placing the subject at 33-50 % height instead of 66-92 %).
Rules for the picture: no lettering, digits, logos or emblems anywhere (KL-1); no people except hands where the job says so (KL-3); plausible mechanics (KL-4); format and position as ordered (KL-5); no recognisable make or model, no manufacturer features (KL-8, project rule R12); must not pass as the business's own workshop, team or a real customer job (KL-9, R7); invent nothing beyond what the job describes (R4).`

phase('Prüfen')
const ergebnisse = await pipeline(
  GRUPPEN,
  (g) => agent(
    `${REGELN}

Your batch (${g.key}): ${g.ids.join(', ')}.
For every job in the batch, read its JSON file and the CSV rows for that image id. Then find real problems in critical_details only:
1. widerspruch: a critical_details sentence contradicts another field of the same prompt (scene, composition, camera, must_show, checkpoints, strictly_forbidden, avoid, output aspect ratio) or the job's pruefpunkte.
2. erfindung: it adds an object, part or claim the job does not call for, or describes mechanics that do not exist in reality (check lock/key/vehicle mechanics carefully).
3. regel: it breaks one of the rules above.
4. priming: it names a thing it wants absent in a way likely to make the generator draw it (e.g. listing equipment), where a positive description would do.
5. luecke: a defect reason from the CSV for this image id that is still not addressed anywhere in the prompt, and that one short sentence could fix. Only for defects that occurred at least once in the CSV.
Report only problems you can point to with evidence (field name or CSV row number). Do not report style preferences, do not rewrite sentences that are fine, do not propose changes to non-critical_details fields. Each finding: "alt" = the exact current sentence copied character for character from the JSON (empty for an addition), "neu" = the full replacement English sentence in plain, concrete, positive wording (empty to delete), and every affected auftrag_id. If the batch is fine, return an empty befunde list. List every job you actually read in geprueft.`,
    { label: `prüfen:${g.key}`, phase: 'Prüfen', schema: PRUEF_SCHEMA, model: 'opus' },
  ),
  (r, g) => {
    if (!r || !r.befunde || r.befunde.length === 0) return { gruppe: g.key, geprueft: r ? r.geprueft : [], bestaetigt: [], verworfen: [] }
    return agent(
      `${REGELN}

A first reviewer proposed the following changes to critical_details sentences for the batch ${g.key}. Your job is to try to REFUTE each one. Open the job files and the CSV yourself; do not trust the reviewer's summary. Reject a finding if: the claimed contradiction does not exist when you read the actual fields; the CSV does not show the defect; the change would add a new risk (new object, new negation that primes, contradiction with another field, a brand or lettering cue, an unrealistic mechanism); the "alt" text does not match the file exactly; or it is merely stylistic. When uncertain, reject. For findings you keep, you may tighten "neu" (plain, concrete English, positive wording, no new objects) but keep "alt" exact. Return kept findings in bestaetigt and rejected ones in verworfen with a short German reason.

Findings (JSON):
${JSON.stringify(r.befunde, null, 1)}`,
      { label: `gegen:${g.key}`, phase: 'Gegenprüfen', schema: GEGEN_SCHEMA, model: 'opus' },
    ).then((v) => ({ gruppe: g.key, geprueft: r.geprueft, bestaetigt: v ? v.bestaetigt : [], verworfen: v ? v.verworfen : [], roh: v ? null : r.befunde }))
  },
)
const sauber = ergebnisse.filter(Boolean)
log(`Gruppen ${sauber.length}/4 · bestätigt ${sauber.reduce((s, e) => s + e.bestaetigt.length, 0)} · verworfen ${sauber.reduce((s, e) => s + e.verworfen.length, 0)}`)
return sauber
