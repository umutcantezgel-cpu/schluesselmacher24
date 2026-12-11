export const meta = {
  name: 'bp-json-anreicherung',
  description: 'Pflichtelemente und Prüfpunkte je Bildauftrag ableiten und adversarial gegenprüfen',
  phases: [
    { title: 'Anreichern', detail: 'must_show und checkpoints je Auftrag aus den Prompt-Sätzen (Haiku)' },
    { title: 'Gegenprüfen', detail: 'adversarial gegen die Quellsätze, korrigierte Listen (Haiku)' },
  ],
}

const ERGEBNIS = {
  type: 'object',
  properties: {
    ergebnisse: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          auftrag_id: { type: 'string' },
          must_show: { type: 'array', items: { type: 'string' } },
          checkpoints: { type: 'array', items: { type: 'string' } },
        },
        required: ['auftrag_id', 'must_show', 'checkpoints'],
      },
    },
  },
  required: ['ergebnisse'],
}

const PRUEFUNG = {
  type: 'object',
  properties: {
    ergebnisse: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          auftrag_id: { type: 'string' },
          must_show: { type: 'array', items: { type: 'string' } },
          checkpoints: { type: 'array', items: { type: 'string' } },
          aenderungen: { type: 'array', items: { type: 'string' } },
        },
        required: ['auftrag_id', 'must_show', 'checkpoints', 'aenderungen'],
      },
    },
  },
  required: ['ergebnisse'],
}

const REGELN = `Rules for must_show (3 to 7 short English items per entry):
- Derive items ONLY from that entry's scene_sentences (for hero images, i.e. composition mentions negative space, you may add one item for the stated placement of the subject group).
- One item = one visible element with its exact count, key attributes and placement exactly as stated, e.g. "exactly two identical cylinder keys with matching cuts lying across the lower third".
- Never add an object, attribute, colour, material, count or position the sentences do not state. Never contradict them. No brand names. Spell counts as words. No item about text or lettering.
- Things the sentences exclude (e.g. "without any metal blade inside", "no characters on the screen") are constraints, not elements: do not list them as must_show.
Rules for checkpoints:
- Translate pruefpunkte_de (German check points, numbered (1), (2) ...) into short English imperative constraints, exactly one item per numbered point, faithful in meaning, nothing added or dropped.
- Drop the K-codes in brackets such as (K4) or (K1). Keep concrete details (which parts must be free of marks, etc.).
- If pruefpunkte_de is empty, return an empty list.
- The check points often cover desktop and mobile at once. Keep ONLY the part that applies to this entry's fassung ("desktop" or "mobil"); drop the other version's requirement and drop remarks about later cropping (e.g. "crop to 8:3", "Zuschnitt"), since the generated image is not cropped by the model.
- Do not name specific objects that the scene does not contain and would not normally contain (e.g. "no olive tree", "no concrete steps"): in an image prompt, naming an object can make it appear. In that case keep the positive part of the check point only (e.g. "the only light source is the ceiling spot"). Keep exclusions of things that typically appear in such a scene unasked (house numbers, door plates, letterboxes, logos, emblems, text, characters on screens, extra light sources, people).
- If after these rules a check point has nothing left to say, drop it, so the list may have fewer items than numbered points.
Variants (same bild_id, different auftrag_id) differ in one sentence: derive each entry from its own sentences.
Return every entry of the batch, in the given order, with auftrag_id exactly as given.`

phase('Anreichern')
const ergebnisse = await pipeline(
  args,
  (s) => agent(
    `You prepare structured additions for image-generation JSON prompts (a German locksmith website; images are photorealistic product photos, packshots, catalogue drawings and dark hero scenes).\n\nRead the batch file ${s.datei} with the Read tool. It contains ${s.auftraege.length} entries (auftrag_id: ${s.auftraege.join(', ')}). Each entry has scene_sentences (the job-specific English prompt sentences), pruefpunkte_de (German check points, may be empty), image_type and composition.\n\n${REGELN}\n\nReturn the result through the structured output.`,
    { label: `anreichern:${s.stapel}`, phase: 'Anreichern', schema: ERGEBNIS, model: 'haiku' },
  ),
  (vorschlag, s) => agent(
    `You are an adversarial checker for structured additions to image-generation prompts. Assume the proposal below contains mistakes and find them.\n\nRead the source batch file ${s.datei} with the Read tool (entries ${s.auftraege.join(', ')}). The proposal (JSON):\n${JSON.stringify(vorschlag)}\n\nCheck every entry against its own scene_sentences and pruefpunkte_de:\n1. Every must_show item is explicitly supported by the scene sentences: no invented object, attribute, colour, material, count or position; counts match; nothing contradicts the sentences; nothing the sentences exclude is listed; no brand names; no text items.\n2. must_show covers every main object the scene sentences name as part of the subject (an object named in the sentences as part of the subject must appear in some item). 3 to 7 items.\n3. Each checkpoint translates one numbered German check point faithfully, nothing added, K-codes removed; for this entry's fassung only (a mobile entry must not carry desktop requirements such as "the left 55 to 60 percent" or "crop to 8:3", and vice versa); no specific objects named that the scene would not normally contain; a check point may be dropped only when nothing applicable is left.\n4. Every auftrag_id of the batch is present exactly once, spelled exactly as in the source.\n\n${REGELN}\n\nReturn the corrected FINAL lists for every entry (keep correct items verbatim) and list each change you made in aenderungen (short). An entry without problems comes back unchanged with an empty aenderungen.`,
    { label: `pruefen:${s.stapel}`, phase: 'Gegenprüfen', schema: PRUEFUNG, model: 'haiku' },
  ),
)

const fertig = []
const fehlt = []
args.forEach((s, i) => {
  const r = ergebnisse[i]
  if (!r || !r.ergebnisse) { fehlt.push(...s.auftraege); return }
  const da = new Set(r.ergebnisse.map((e) => e.auftrag_id))
  for (const id of s.auftraege) if (!da.has(id)) fehlt.push(id)
  fertig.push(...r.ergebnisse.filter((e) => s.auftraege.includes(e.auftrag_id)))
})
log(`Anreicherung: ${fertig.length} Aufträge, fehlend ${fehlt.length}`)
return { ergebnisse: fertig, fehlt }
