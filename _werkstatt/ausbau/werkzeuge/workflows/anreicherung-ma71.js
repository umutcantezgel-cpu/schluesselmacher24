export const meta = {
  name: 'anreicherung-ma71',
  description: 'Anreicherung (must_show, checkpoints) für L03a/b, L04a/b, R04a/b, L50a: Entwurf je Bild, Jury prüft gegen Quelltext und Prüfpunkte',
  phases: [{ title: 'Entwurf' }, { title: 'Jury' }],
}

const A = args.auftraege
const B = args.beispiele
const GRUPPEN = ['L03', 'L04', 'R04', 'L50'].map((id) => ({ id, ids: Object.keys(A).filter((k) => A[k].bild_id === id) }))

const EINTRAG = {
  type: 'object',
  properties: {
    auftrag_id: { type: 'string' },
    must_show: { type: 'array', items: { type: 'string' } },
    checkpoints: { type: 'array', items: { type: 'string' } },
  },
  required: ['auftrag_id', 'must_show', 'checkpoints'],
}
const SCHEMA = { type: 'object', properties: { eintraege: { type: 'array', items: EINTRAG } }, required: ['eintraege'] }
const JURY = {
  type: 'object',
  properties: {
    eintraege: { type: 'array', items: EINTRAG },
    korrekturen: { type: 'array', items: { type: 'string' } },
  },
  required: ['eintraege', 'korrekturen'],
}

const REGELN = `Rules for one enrichment entry (JSON fields must_show and checkpoints, both in English):
1. must_show: 4 to 7 short items. Each item names one concrete visible element of the image, or its framing, taken ONLY from the order's scene text ("szene"). Add nothing the scene does not say: no new objects, colours, materials, counts, light, people or text. Keep the scene's own wording where possible. Exactly one item describes the camera and framing sentence of this variant.
2. Variants a and b of the same image: items for shared elements are worded identically; only the camera/framing item differs. Their checkpoints are identical.
3. checkpoints: one English instruction per numbered German Prüfpunkt (merge the sub-points of one Prüfpunkt into one item), written as a check of the finished image. Where a Prüfpunkt is marked K.-o., say that an image showing the defect is to be discarded.
4. Never name other image IDs (such as L54, L28, L46), shops, companies or brands (no SM24, sicher24, BKS, no vehicle or lock manufacturer), and never use internal words (Prüfliste, STIL-S, K1, K11, unsicher). Turn each into the visual constraint it implies. Examples: "Abgrenzung zu L54 (dort Hand mit Schlüssel vor dem Regal)" becomes "no hand and no key held in front of the rack"; "nicht wie ein Foto aus dem Betrieb von SM24" becomes "nothing suggests a photo of a real shop"; "Abstand zu sicher24: keine hellgraue Haustür mit Langschild und Buchsbaum" becomes "no light grey front door, no long escutcheon plate and no box tree"; "Außenszene trotz window daylight hell und natürlich" becomes "the outdoor scene is bright and naturally lit".
5. The image family forbids people, hands (unless the scene asks for them) and any text, numbers or logos. Nothing in must_show may require them.
6. Match the style of the examples: plain, concrete, no adjectives the scene does not use.`

function block(id) {
  return GRUPPEN.find((g) => g.id === id).ids.map((k) => `### ${k} (variant ${A[k].variante}) · ${A[k].titel}\nscene: ${A[k].szene}\nPrüfpunkte (German): ${A[k].pruefpunkte}`).join('\n\n')
}

const BEISPIELE = JSON.stringify(B, null, 1)

const results = await pipeline(
  GRUPPEN,
  (g) => agent(
    `Write the enrichment entries for the image orders below (image ${g.id}). They extend existing JSON image prompts for Gemini; the generator checks that each entry exists. Do not read or edit any files; answer only with the structured output.\n\n${REGELN}\n\nExamples of finished entries from the same file:\n${BEISPIELE}\n\nOrders:\n\n${block(g.id)}\n\nReturn one entry per order id (${g.ids.join(', ')}).`,
    { label: `entwurf:${g.id}`, phase: 'Entwurf', schema: SCHEMA, model: 'haiku' },
  ),
  (entwurf, g) => agent(
    `You are the jury for enrichment entries of JSON image prompts (image ${g.id}). Check the draft below against each order's scene text and German Prüfpunkte and against the rules. Do not read or edit any files.\n\nFor each must_show item: is it supported by the scene text, word for word or as a direct paraphrase? Remove or fix anything invented, anything that contradicts the scene, and any name of a brand, shop or image ID. Is there exactly one framing item, and does it match this variant's camera sentence? Are shared items worded identically across variants?\nFor checkpoints: does every numbered Prüfpunkt appear exactly once, with its full meaning (including knock-out wording), and without names or internal words? Are variants identical?\n\n${REGELN}\n\nExamples of finished entries:\n${BEISPIELE}\n\nOrders:\n\n${block(g.id)}\n\nDraft:\n${JSON.stringify(entwurf, null, 1)}\n\nReturn the complete, final entries for ${g.ids.join(', ')} (corrected where needed) and a list of the corrections you made (empty if none).`,
    { label: `jury:${g.id}`, phase: 'Jury', schema: JURY, model: 'opus' },
  ),
)

return results.map((r, i) => ({ bild_id: GRUPPEN[i].id, ...(r || { fehlt: true }) }))
