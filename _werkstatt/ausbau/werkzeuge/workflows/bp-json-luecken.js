export const meta = {
  name: 'bp-json-luecken',
  description: 'Bildlücken gegen sicher24 und die Bildmatrix finden, Jury, neue Bildaufträge mit Szenensätzen',
  phases: [
    { title: 'Suchen', detail: 'drei Blickwinkel: sicher24-Muster, Seite für Seite, Bildmatrix (Haiku)' },
    { title: 'Jury', detail: 'zusammenführen, entdoppeln, Regeln, Priorität (Opus)' },
    { title: 'Schreiben', detail: 'Szenensätze für neue Aufträge (Haiku)' },
    { title: 'Gegenprüfen', detail: 'Stilbibel, Rote Linien, Plausibilität (Haiku)' },
  ],
}

const P = '/home/user/schluesselmacher24/_werkstatt/redesign-paket-2026-12'
const S = '/tmp/claude-0/-home-user-schluesselmacher24/8c04a1e9-f760-5d39-bc57-502ed2caee90/scratchpad/luecken'

const FUND = {
  type: 'object',
  properties: {
    funde: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          seite: { type: 'string', description: 'Route oder Seitengruppe auf schluesselmacher24' },
          stelle: { type: 'string', description: 'wo auf der Seite (Kopf, Abschnitt, Karte …)' },
          motiv_de: { type: 'string' },
          beleg: { type: 'string', description: 'Beleg: Abschnitt in Dokument 03 (sicher24) oder 12, oder Befund aus seiten.json' },
          vorhandene_id: { type: 'string', description: 'bestehende Bild-ID, die die Stelle füllen könnte, sonst leer' },
          art: { type: 'string', enum: ['neues_bild', 'vorhandenes_bild_einbauen', 'echtfoto_inhaber', 'kein_bild_noetig'] },
        },
        required: ['seite', 'stelle', 'motiv_de', 'beleg', 'vorhandene_id', 'art'],
      },
    },
  },
  required: ['funde'],
}

const GEMEINSAM = `Context: schluesselmacher24.de is a German locksmith and key service (car keys, house keys after template or code, cylinders, locking systems, electronic access, door and security technology). The redesign package wants the site to be as well illustrated as the reference sicher24.de. Read these files with the Read tool:
- ${S}/seiten.json: every page of the current site with the register images it shows and the image IDs of its visible placeholders ("(ohne ID)" = an image slot that has no ID).
- ${S}/ids.json: image IDs already delivered, IDs still missing (they already get prompts; do NOT propose them again), and rules.
- ${P}/03-REFERENZ-SICHER24.md (sicher24 sections, especially section 4) and ${P}/12-SORTIMENT-UND-BILDMATRIX.md (image matrix, section 4 "Was SM24 nicht führt", 5.3 new slots, 7 real photos, Anhang A).
Rules: no people (hands only where needed), no brands or logos, nothing SM24 does not offer (Dokument 12, Abschnitt 4), no fake "our workshop/our team/our shop" photos (that is an owner real photo, art echtfoto_inhaber), no images for pure legal pages or forms where sicher24 has none either. Each finding names one concrete place. Write motiv_de and stelle in German. Report only real gaps: an image place that is empty today or a page type that has images on sicher24 but none on SM24.`

phase('Suchen')
const blicke = [
  { key: 'muster', auftrag: 'Lens: sicher24 patterns. Go through section 4 of Dokument 03 (4.1 to 4.20) and list every image-bearing pattern of sicher24 (hero, task tiles, category grid, own-brand banner, configurator band, measuring help, popular products, advice band, business customers, guides, manufacturer row, product list …). For each, check in seiten.json whether SM24 has an equivalent with an image. Report patterns without image on SM24.' },
  { key: 'seiten', auftrag: 'Lens: page by page. Go through every page in seiten.json that shows no register image or shows placeholders "(ohne ID)". For each, decide whether an image belongs there (by analogy with sicher24 and with the SM24 page types in Dokument 12) and what motif. Mark art=vorhandenes_bild_einbauen when a delivered ID (ids.json) fits, echtfoto_inhaber when only a real photo is honest, kein_bild_noetig for forms/legal pages that need none (report those only briefly, max 5).' },
  { key: 'matrix', auftrag: 'Lens: image matrix completeness. Check Dokument 12 sections 2, 3, 5.1, 5.2, 5.3 and Anhang A against seiten.json and ids.json: planned image places that have no slot in the code yet (a page in 5.3 or a data field in 5.2 that shows no image and no placeholder), planned IDs that are delivered but not shown anywhere (ids.json geliefert vs seiten.json registerbilder), and planned pages from 5.3 that are missing. Report each as a finding.' },
]
const funde = (await parallel(blicke.map((b) => () =>
  agent(`${GEMEINSAM}\n\n${b.auftrag}\n\nReturn the findings through the structured output.`, { label: `suchen:${b.key}`, phase: 'Suchen', schema: FUND, model: 'haiku' }),
))).filter(Boolean).flatMap((r) => r.funde || [])
log(`Funde: ${funde.length}`)

phase('Jury')
const JURY = {
  type: 'object',
  properties: {
    neue_auftraege: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'N01, N02 … fortlaufend' },
          titel_de: { type: 'string' },
          seite: { type: 'string' },
          stelle: { type: 'string' },
          motiv_de: { type: 'string', description: 'genaues Motiv in 1 bis 3 Sätzen, generierbar, ohne Personen und Marken' },
          familie: { type: 'string', enum: ['szene', 'packshot', 'zeichnung', 'hero'] },
          format: { type: 'string', enum: ['4:3', '3:2', '16:9', '1:1', '21:9'] },
          prioritaet: { type: 'string', enum: ['P1', 'P2', 'P3'] },
          beleg: { type: 'string' },
          alt_text_de: { type: 'string' },
        },
        required: ['id', 'titel_de', 'seite', 'stelle', 'motiv_de', 'familie', 'format', 'prioritaet', 'beleg', 'alt_text_de'],
      },
    },
    einbauen: {
      type: 'array',
      items: {
        type: 'object',
        properties: { seite: { type: 'string' }, stelle: { type: 'string' }, bild_id: { type: 'string' }, begruendung: { type: 'string' } },
        required: ['seite', 'stelle', 'bild_id', 'begruendung'],
      },
    },
    echtfotos: {
      type: 'array',
      items: {
        type: 'object',
        properties: { seite: { type: 'string' }, motiv_de: { type: 'string' }, begruendung: { type: 'string' } },
        required: ['seite', 'motiv_de', 'begruendung'],
      },
    },
    verworfen: {
      type: 'array',
      items: { type: 'object', properties: { fund: { type: 'string' }, grund: { type: 'string' } }, required: ['fund', 'grund'] },
    },
  },
  required: ['neue_auftraege', 'einbauen', 'echtfotos', 'verworfen'],
}
const jury = await agent(
  `${GEMEINSAM}\n\nYou are the jury. Three finders reported these findings (JSON):\n${JSON.stringify(funde)}\n\nVerify each finding yourself against the files (seiten.json, ids.json, Dokument 03, Dokument 12, also ${P}/09-LEISTUNGSSEITEN.md and ${P}/13-BILDSPRACHE-STILBIBEL.md where useful). Then:\n1. Deduplicate. Drop anything already covered by a missing ID in ids.json (those get prompts already) or by a delivered ID.\n2. neue_auftraege: only gaps that need a NEW generated image, honest without a real photo, without people and brands, within the SM24 offer, matching the style bible (families: szene = close-up product photo in its place of use, packshot = product cut-out on white, zeichnung = hand-drawn catalogue illustration, hero = dark blue-hour architectural scene with negative space). Number them N01, N02 … in priority order (P1 = visible on important pages today, P3 = nice to have). Be strict: at most 16, only places where sicher24 or the SM24 page type clearly calls for an image.\n3. einbauen: places that a DELIVERED ID can fill now (code change, no new image), with the ID.\n4. echtfotos: places where only an owner photo is honest.\n5. verworfen: findings you reject, with the reason.\nAnswer in German except the enum values.`,
  { label: 'jury', phase: 'Jury', schema: JURY, model: 'opus' },
)
if (!jury) return { funde, jury: null }
log(`Jury: ${jury.neue_auftraege.length} neue Aufträge, ${jury.einbauen.length} einbauen, ${jury.echtfotos.length} Echtfotos, ${jury.verworfen.length} verworfen`)

const SZENE = {
  type: 'object',
  properties: {
    auftraege: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          scene_sentences: { type: 'array', items: { type: 'string' } },
          variant_b_sentence: { type: 'string', description: 'replacement for one scene sentence for a second variant' },
          variant_b_replaces: { type: 'integer', description: '1-based index of the scene sentence that variant b replaces' },
          must_show: { type: 'array', items: { type: 'string' } },
          hinweis_de: { type: 'string' },
        },
        required: ['id', 'scene_sentences', 'variant_b_sentence', 'variant_b_replaces', 'must_show', 'hinweis_de'],
      },
    },
  },
  required: ['auftraege'],
}
const STIL = `Style rules for the scene sentences (the job-specific part of an image prompt; a fixed family block with lighting, camera, materials, quality and prohibitions is appended later, so do NOT write lighting, lens, quality or "no text" sentences):
- 3 to 5 English sentences, concrete and visual: what lies or stands where, materials, finish, arrangement, camera position and what is sharp. Study the existing prompts in ${P}/prompts/ (e.g. 15-L09-S-a.txt, 15-L30-S-a.txt, 14-K07-S-a.txt, 14-A01-Z-a.txt, 14-H01-D-a.txt) and the style bible ${P}/13-BILDSPRACHE-STILBIBEL.md, and write in exactly that manner.
- Only generic, unbranded hardware; mechanically plausible keys and cylinders; no people (hands only if indispensable, then say "a hand cropped at the wrist"); no text, numbers, screens with content, signs, house numbers or labels in the scene; nothing SM24 does not offer.
- Hero family: describe the subject group only; the family block adds the negative space.
- must_show: 3 to 6 English items derived only from your sentences.
- variant_b: one alternative sentence replacing one of your sentences (camera angle or arrangement), and its 1-based index.`
const gruppen = []
for (let i = 0; i < jury.neue_auftraege.length; i += 4) gruppen.push(jury.neue_auftraege.slice(i, i + 4))
const geschrieben = await pipeline(
  gruppen,
  (g) => agent(`${STIL}\n\nWrite the scene sentences for these new image jobs (German brief, JSON):\n${JSON.stringify(g)}\n\nReturn every job with its id through the structured output.`, { label: `schreiben:${g.map((x) => x.id).join('-')}`, phase: 'Schreiben', schema: SZENE, model: 'haiku' }),
  (r, g) => agent(`${STIL}\n\nYou are an adversarial reviewer. Assume the draft contains mistakes. Briefs (German, JSON):\n${JSON.stringify(g)}\nDraft (JSON):\n${JSON.stringify(r)}\n\nCheck each job: does it match its brief and page; any people, faces, brands, logo-like shapes, text, numbers, labels, screens with content; any mechanically implausible hardware; anything SM24 does not offer (Dokument 12 Abschnitt 4 in ${P}/12-SORTIMENT-UND-BILDMATRIX.md); sentences about lighting/lens/quality that belong to the family block; must_show consistent with the sentences; variant b index valid. Return the corrected final jobs (keep good text verbatim) and put what you changed into hinweis_de.`, { label: `pruefen:${g.map((x) => x.id).join('-')}`, phase: 'Gegenprüfen', schema: SZENE, model: 'haiku' }),
)
return { funde, jury, szenen: geschrieben.filter(Boolean).flatMap((r) => r.auftraege || []) }
