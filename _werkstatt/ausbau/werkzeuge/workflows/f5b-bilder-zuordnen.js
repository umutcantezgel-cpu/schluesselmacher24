export const meta = {
  name: 'f5b-bilder-zuordnen',
  description: 'Ordnet 48 neue generierte Bilder ihren Bild-IDs zu und prüft K.-o.-Merkmale (nur lesend, Haiku)',
  phases: [
    { title: 'Zuordnen', detail: 'acht Pakete nach Format, je ein Haiku-Agent', model: 'haiku' },
    { title: 'Klären', detail: 'Doppel und unsichere Fälle mit vollem Katalog', model: 'haiku' },
  ],
}

const VORSCHAU = '/home/user/schluesselmacher24/_werkstatt/ausbau/bilder/arbeit/f5b/vorschau/'
const KOMPAKT = '/home/user/schluesselmacher24/_werkstatt/ausbau/bilder/arbeit/f5/katalog-kompakt.md'
const VOLL = '/home/user/schluesselmacher24/_werkstatt/ausbau/bilder/arbeit/f5/katalog.md'
const PIXEL = { quadrat: '2048x2048 (1:1)', 'vier-drei': '2400x1792 (4:3)', breit: '2752x1536 (16:9)' }
const OFFEN = 'A03, A04, A05, A06, B03, F01, F02, K04, K05, K06, K11, K17, L01, L02, L03, L04, L05, L06, L07, L08, L09, L10, L11, L12, L13, L14, L16, L17, L20, L21, L22, L24, L26, L27, L28, L29, L32, L33, L35, L36, L39, L41, L42, L43, L45, L47, L48, L50, L51, L52, L53, R02, R03, R04, R05, R06, R07, R09, R10, R13, R14, R15, R16, R18, DE-01 bis DE-10, DE-H1 bis DE-H5, DE-T1 sowie die Mobilfassungen H01-M bis H03-M'

const BEFUND = {
  type: 'object',
  properties: {
    nr: { type: 'string' },
    bild_id: { type: 'string', description: 'beste Bild-ID aus dem Katalog, z. B. K07, DE-H2, L31, oder "keine"' },
    sicherheit: { type: 'string', enum: ['hoch', 'mittel', 'niedrig'] },
    alternativen: { type: 'array', items: { type: 'string' } },
    beschreibung: { type: 'string' },
    stil: { type: 'string', enum: ['zeichnung', 'render_freigestellt', 'foto_szene', 'sonstiges'] },
    schrift: { type: 'string' },
    wasserzeichen: { type: 'string' },
    personen: { type: 'string' },
    mechanik: { type: 'string' },
    marke: { type: 'string' },
    guete: { type: 'string' },
    begruendung: { type: 'string' },
  },
  required: ['nr', 'bild_id', 'sicherheit', 'alternativen', 'beschreibung', 'stil', 'schrift', 'wasserzeichen', 'personen', 'mechanik', 'marke', 'guete', 'begruendung'],
}
const SCHEMA1 = { type: 'object', properties: { bilder: { type: 'array', items: BEFUND } }, required: ['bilder'] }

const KLAERUNG = {
  type: 'object',
  properties: {
    bilder: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          nr: { type: 'string' },
          bild_id: { type: 'string' },
          fassung: { type: 'string', description: 'Auftrag wie K07a, H01b, H01b-M (Mobil) oder "unklar"' },
          mobil: { type: 'boolean' },
          sicherheit: { type: 'string', enum: ['hoch', 'mittel', 'niedrig'] },
          begruendung: { type: 'string' },
        },
        required: ['nr', 'bild_id', 'fassung', 'mobil', 'sicherheit', 'begruendung'],
      },
    },
  },
  required: ['bilder'],
}

function auftrag1(paket) {
  const art = paket.label.replace(/-\d+$/, '')
  const liste = paket.nrs
    .map((n) => `- Bild ${n}: ${VORSCHAU}${n}.jpg · Original ${PIXEL[art]}`)
    .join('\n')
  return `Du ordnest generierte Website-Bilder eines Schlüsseldienstes ihrer Bild-ID zu und prüfst sie auf Ausschlussmerkmale. Nur lesen: keine Datei schreiben oder ändern, keine Befehle, die etwas verändern, nichts committen.

1. Lies zuerst den ganzen Katalog mit dem Read-Werkzeug: ${KOMPAKT}
2. Sieh dir jedes Bild dieses Pakets mit dem Read-Werkzeug an, ein Aufruf je Bild:
${liste}
3. Ordne jedes Bild der Bild-ID zu, deren Motiv es zeigt. Diese Lieferung wurde vor allem für die bisher offenen IDs erzeugt: ${OFFEN}. Entscheide trotzdem streng nach dem Bildinhalt; auch eine schon gelieferte ID ist möglich. Das Pixelformat hilft nur grob: Aufträge in 21:9 kamen als 16:9, Aufträge in 3:2 als 4:3 oder 16:9; ein hochkantes 9:16-Bild ist die Mobilfassung eines Heros. Familien: A01 bis A06 = Aufgaben-Kachel (ein Objekt auf Weiß, 1:1); K01 bis K14 = Produkt freigestellt auf Weiß (1:1); K15 bis K21 = Schlüsselarten und Zylinder (4:3); F01 bis F06 = Fahrzeugklasse ohne Marke (4:3); H01 bis H03 und DE-H1 bis DE-H5 = dunkle Abendszene mit leerer linker Fläche (Desktop) oder leerer oberer Fläche (Mobil); DE-01 bis DE-10 = Zeichnungen zu Abläufen (einschicken, fertigen, Versand, Beratung, Code, Messen, leerer Warenkorb, keine Treffer, Seite nicht gefunden, Nachweis); DE-T1 = dunkle Fläche; L = Leistungsszenen; C = Karten; R = Ratgeber; B = Bänder. Vergleiche Hauptobjekt, Anordnung, Hintergrund und Stil mit Motiv und Alt-Text. Wenn zwei IDs passen könnten, nenne die zweite unter alternativen und setze sicherheit auf mittel oder niedrig. Passt keine ID, setze bild_id auf "keine".
4. Prüfe jedes Bild genau, besonders Schlüsselköpfe, Tasten, Zylinderstirn, Displays, Papiere, Lineale, Türen, Klingeltableaus und Fahrzeuge:
   - schrift: Buchstaben, Ziffern, Pseudo-Schrift, Logos, Embleme, Kennzeichen, Hausnummern, Namensschilder, Tastensymbole und Piktogramme (Schloss, Pfeil, Ring, Notausgang)
   - wasserzeichen: Gemini-Zeichen (Funkelstern), Stempel, Signatur, Rahmen; Ecken, besonders unten rechts
   - personen: Gesicht, auch angeschnitten, gespiegelt oder als Silhouette; Hände mit Fingerzahl
   - mechanik: Schlüssel mit Reide, Schulter und Bart, Einschnitte an der Kante; Zylinderumriss; doppelte, verschmolzene oder schwebende Teile
   - marke: Fahrzeug oder Teil, das an einen bestimmten Hersteller oder ein Modell erinnert
   - guete: unscharf, verwaschen, Treppenkanten, grobe Artefakte
   Schreibe jeweils "nein" oder kurz den Befund mit Ort im Bild.
5. Antworte nur über das Schema, ein Eintrag je Bild, nr ohne Zusatz (z. B. "114"). beschreibung: ein deutscher Satz (Stil, Hauptobjekt, Hintergrund). begruendung: warum diese ID, in einem Satz.`
}

phase('Zuordnen')
const pakete = args
const runde1 = await parallel(
  pakete.map((p) => () => agent(auftrag1(p), { label: `zuordnen:${p.label}`, phase: 'Zuordnen', schema: SCHEMA1, model: 'haiku' })),
)
const ergebnisse = []
const fehlend = []
runde1.forEach((r, i) => {
  if (!r) { fehlend.push(...pakete[i].nrs); return }
  const gesehen = new Set(r.bilder.map((b) => b.nr.replace(/\D/g, '').padStart(3, '0')))
  for (const b of r.bilder) ergebnisse.push({ ...b, nr: b.nr.replace(/\D/g, '').padStart(3, '0'), paket: pakete[i].label })
  for (const n of pakete[i].nrs) if (!gesehen.has(n)) fehlend.push(n)
})
log(`Runde 1: ${ergebnisse.length} Befunde, ${fehlend.length} ohne Befund`)

const proId = new Map()
for (const e of ergebnisse) {
  if (e.bild_id === 'keine') continue
  if (!proId.has(e.bild_id)) proId.set(e.bild_id, [])
  proId.get(e.bild_id).push(e)
}
const doppelt = [...proId.entries()].filter(([, l]) => l.length > 1)
const unsicher = ergebnisse.filter((e) => e.bild_id === 'keine' || e.sicherheit !== 'hoch')
const zuKlaeren = new Map()
for (const [, l] of doppelt) for (const e of l) zuKlaeren.set(e.nr, e)
for (const e of unsicher) zuKlaeren.set(e.nr, e)
const offen = [...zuKlaeren.values()]
log(`Zu klären: ${doppelt.length} IDs mehrfach, ${unsicher.length} nicht sicher oder ohne ID, zusammen ${offen.length} Bilder; ohne Befund: ${fehlend.join(', ') || 'keine'}`)

function auftrag2(gruppe) {
  const liste = gruppe
    .map((e) => `- Bild ${e.nr}: ${VORSCHAU}${e.nr}.jpg · Runde 1: ${e.bild_id} (${e.sicherheit}), Alternativen ${e.alternativen.join(', ') || 'keine'} · „${e.beschreibung}“`)
    .join('\n')
  const kandidaten = [...new Set(gruppe.flatMap((e) => [e.bild_id, ...e.alternativen]).filter((x) => x && x !== 'keine'))]
  return `Kläre die Zuordnung generierter Website-Bilder zu Bild-IDs. Nur lesen: keine Datei schreiben oder ändern, nichts committen.

Diese Bilder wurden in einer ersten Runde derselben Bild-ID zugeordnet oder blieben nicht ganz sicher:
${liste}

1. Lies im vollen Katalog ${VOLL} die Abschnitte der Kandidaten ${kandidaten.join(', ') || '(keine genannt)'} mit allen Fassungen (a, b, c; Desktop und Mobil). Suche bei Bedarf weitere passende IDs im kompakten Katalog ${KOMPAKT}. Bisher offene IDs, für die diese Lieferung vor allem gedacht war: ${OFFEN}.
2. Sieh dir jedes Bild mit dem Read-Werkzeug an.
3. Entscheide je Bild die Bild-ID und die Fassung (Auftrag wie K07a, A01b, L08c). Zwei Bilder dürfen dieselbe ID haben, wenn sie Varianten desselben Motivs sind (dann nenne die Fassung je Bild, soweit erkennbar). Ist die Fassung nicht sicher erkennbar, schreibe "unklar". Passt keine ID, bild_id = "keine".
4. Antworte nur über das Schema; begruendung nennt die sichtbaren Merkmale, die entscheiden.`
}

phase('Klären')
let klaerung = []
if (offen.length > 0) {
  const gruppen = []
  for (let i = 0; i < offen.length; i += 8) gruppen.push(offen.slice(i, i + 8))
  const r2 = await parallel(gruppen.map((g, i) => () => agent(auftrag2(g), { label: `klaeren:${i + 1}`, phase: 'Klären', schema: KLAERUNG, model: 'haiku' })))
  klaerung = r2.filter(Boolean).flatMap((r) => r.bilder.map((b) => ({ ...b, nr: b.nr.replace(/\D/g, '').padStart(3, '0') })))
}
return { ergebnisse, fehlend, doppelt: doppelt.map(([id, l]) => ({ id, nrs: l.map((e) => e.nr) })), klaerung }
