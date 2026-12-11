export const meta = {
  name: 'bp-json-4-schlusspruefung',
  description: 'Schlussprüfung von Fassung 2 der Runde-4-Prompts: geänderte Prompts, Chrome-Trockenlauf, Konsistenz; Jury bei Befunden',
  phases: [
    { title: 'Prüfen', detail: 'drei Prüfer mit getrennten Linsen' },
    { title: 'Jury', detail: 'entscheidet jeden Befund mit exaktem Ersatztext', model: 'opus' },
  ],
}

const P = args.paket
const ALT = args.fassung1
const GEN = args.generator
const VOR = args.vorpruefung

const KONTEXT = `Projekt: schluesselmacher24.de (Schlüsseldienst-Website mit Shop). Paket BP-JSON-4, Runde 4: 36 Gemini-Bildprompts. Jede Datei ${P}/p/<ID>.txt ist ein Einzeiler: das Präfix „Generate exactly one image that follows this JSON specification precisely: “ und danach ein JSON-Objekt. Claude in Chrome arbeitet die Liste mit fünf Gemini-Konten ab, gesteuert allein durch ${P}/START-CHROME.md. Ziel: Bilder, die wie echte Fotos wirken (Zeichnungen bleiben Zeichnungen), ohne Schrift, Marken und Personen, mit korrekter Mechanik. Die Bilder kommen später auf eine Seite für zahlende Kunden.

Stand: Fassung 1 wurde von sechs Prüfern gegengelesen, eine Jury hat entschieden. Die Entscheidungen stehen in ${VOR}. Fassung 2 ist gebaut. Fassung 1 liegt zum Vergleich unter ${ALT}. Der Generator ist ${GEN}.

Feste Regeln (diese Punkte NICHT als Befund melden):
- Die Felder aus Runde 3 sind gehärtet und bleiben wörtlich: image_type, scene, critical_details, camera, composition, lighting, materials, background, colour_palette, people, hardware_rules, must_show, checkpoints, strictly_forbidden, avoid, extra_safeguards, output. Die Familienblöcke der Stilbibel bleiben ebenfalls wörtlich. Änderbar sind nur die neuen Felder photography, true_scale, light_behaviour, surface_detail, hands_detail, authenticity und drawing_precision, dazu das Startblatt und die Prüfspalte „Besonders prüfen“.
- In den neuen Feldern stehen keine Reizwörter wie hyperrealistic, 8K oder masterpiece und keine Lichttechnik-Wörter wie softbox, light panel oder reflector. Der Generator erzwingt das.
- Schon entschieden und abgelehnt, also nicht erneut melden:
  - Der Nocken eines Europrofil-Doppelzylinders sitzt in der Mitte.
  - K17 bekommt keinen Kontaktschatten (Freisteller ohne Schatten).
  - Keine Dateinamen im Protokoll, weil Chrome die Downloadliste nicht sieht.
  - Unverändert bleiben: die Captcha-Regel, die Großansicht, die K3-Reihenfolge, die Ablehnungsregel und das Fertig-Zeichen (Bild ganz geladen).
  - DE-02 bleibt ohne Maschinenkörper.
  - Der Zollstock in R03 und die Blickrichtung in L27 bleiben.
  - Die Alt-Texte in reihe.json bleiben, weil der Importer sie nicht von dort liest.
- Melde nur, was du mit einem wörtlichen Zitat aus den Dateien belegen kannst und was einen Gemini-Versuch kosten oder ein falsches Bild durchlassen würde. Keine Stil- oder Geschmacksfragen. Im Zweifel nicht melden. Ändere keine Dateien.`

const BEFUNDE = {
  type: 'object',
  properties: {
    geprueft: { type: 'array', items: { type: 'string' } },
    befunde: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          datei: { type: 'string' },
          feld: { type: 'string' },
          schwere: { type: 'string', enum: ['hoch', 'mittel', 'niedrig'] },
          problem: { type: 'string' },
          beleg: { type: 'string' },
          vorschlag: { type: 'string' },
        },
        required: ['datei', 'feld', 'schwere', 'problem', 'beleg', 'vorschlag'],
      },
    },
  },
  required: ['geprueft', 'befunde'],
}

const PRUEFER = [
  {
    key: 'prompts',
    prompt: `${KONTEXT}

Deine Linse: die 13 in Fassung 2 geänderten Prompts. Das sind A04a, DE-06, DE-08, DE-H1, DE-H1-mobil, DE-H2-mobil, DE-H3-mobil, DE-H4-mobil, DE-H5-mobil, H01a-M, L08a, L52a und R10a.
Lies je ID das ganze JSON in ${P}/p/<ID>.txt und vergleiche die geänderten Felder mit ${ALT}/p/<ID>.txt. Prüfe dann, ob ein geänderter Satz
(a) einem unveränderten Feld derselben Datei widerspricht (scene, critical_details, camera, composition, must_show, checkpoints, strictly_forbidden, avoid, extra_safeguards),
(b) physikalisch nicht aufgeht: Brennweite, Blende, Abstand, Schärfentiefe, Bildausschnitt, Lage von Licht, Motiv und Kamera,
(c) Gemini zu etwas Verbotenem verleiten kann: eine sichtbare Lampe, wo keine sein darf; Licht in der leeren Textfläche; Schrift; ein zweites Objekt; eine Person,
(d) zur Prüfspalte „Besonders prüfen“ dieser Zeile in ${P}/START-CHROME.md (Abschnitt 6) passt. Prüft Chrome dort etwas, das der Prompt nicht verlangt, oder umgekehrt?
Rechne Optik nach, wenn du sie bemängelst. Faustformel: Schärfentiefe ≈ 2·N·c·s²/f² mit c = 0,03 mm.`,
  },
  {
    key: 'trockenlauf',
    prompt: `${KONTEXT}

Deine Linse: Spiele ${P}/START-CHROME.md Schritt für Schritt als Claude in Chrome durch. Claude in Chrome ist eine Browser-Erweiterung: Sie kann Tabs öffnen, Seiten lesen, klicken, tippen und Tastenkürzel drücken. Die Downloadliste und chrome://-Seiten sieht sie nicht, und Captchas löst sie nicht.
Szenarien:
1. Erster Start: fünf Konto-Tabs und ein Prompt-Tab.
2. Zeile 1 (DE-H1) in K1, bestanden.
3. Zeile 2 (A04a, W) fiele auf K3.
4. Zeile 5 (K17a): Freisteller ohne Schatten.
5. Zeile 7 (L06a): Der Rohling ist glatt.
6. Zeile 8 (L52a): Bärte mit verschiedener Spur, Korrektur SPUR.
7. Eine Zeile, die einen Fehler zeigt, dessen Kürzel in ihrer Spalte „Korrektur“ fehlt.
8. Drei technische Fehler in derselben Zeile.
9. Ein Konto zeigt „Lite“.
10. Ein Konto-Tab landet auf einer anderen /u/-Nummer.
11. Ablehnung wegen Richtlinien.
12. Limits in allen Konten, dann Übergabe.
13. „weiter ab Nr. 12“.
14. Zugabe.
15. Mobil-Kopf (Zeile 18) mit dem Motiv zu weit oben.
Finde jede Stelle, an der der Text mehrdeutig, widersprüchlich oder für eine Browser-Erweiterung nicht ausführbar ist und darum ein falsches Bild durchließe oder Kontingent verschwendete. Achte besonders auf Stellen, die in Fassung 2 neu sind: Vergleiche mit ${ALT}/START-CHROME.md.`,
  },
  {
    key: 'konsistenz',
    prompt: `${KONTEXT}

Deine Linse: Konsistenz des Pakets in ${P}. Prüfe mit Skripten oder genauem Lesen:
(1) START-CHROME.md Abschnitt 6, reihe.json, ALLE-PROMPTS.md und p/*.txt haben dieselben 36 IDs in derselben Reihenfolge, mit denselben Nummern und Teilen (17, 6 und 13).
(2) Die Spalte „Korrektur“ je Zeile entspricht korrektur_erlaubt in reihe.json (ohne Präfix KS-). Jedes Kürzel steht im Katalog von Abschnitt 4. Prüfe, ob ein erlaubter Korrektursatz der Zeile selbst widerspräche, etwa WEISS ohne W oder AUFLAGE mit Kontaktschatten bei einem Freisteller.
(3) Der Prompt in ALLE-PROMPTS.md und das Feld prompt in reihe.json sind je ID zeichengleich mit p/<ID>.txt. Jeder Prompt ist reines ASCII und eine einzige Zeile, beginnt mit dem Präfix und endet mit }. Das JSON ist gültig.
(4) Fassung 2 steht in START-CHROME.md, README.md und reihe.json. Die Zahlen in README.md stimmen: Zeilen je Teil und Zeichenbereich.
(5) Der Abschnitt „Gegenprüfung (Fassung 2)“ in README.md beschreibt die Änderungen gegenüber ${ALT} richtig und vollständig. Vergleiche dafür p/*.txt und START-CHROME.md beider Fassungen.
(6) Die Prompt-Adresse aus Abschnitt 6 ergibt für jede ID eine Datei, die es gibt. Nur lokal prüfen, ohne Netz.`,
  },
]

phase('Prüfen')
const ergebnisse = await parallel(PRUEFER.map((p) => () =>
  agent(p.prompt, { label: `prüfen:${p.key}`, phase: 'Prüfen', schema: BEFUNDE, model: 'haiku' })
    .then((r) => (r ? { pruefer: p.key, ...r } : null))))
const gueltig = ergebnisse.filter(Boolean)
const alle = gueltig.flatMap((r) => r.befunde.map((b) => ({ pruefer: r.pruefer, ...b })))
log(`Befunde: ${alle.length} von ${gueltig.length} Prüfern (${gueltig.map((r) => `${r.pruefer} ${r.befunde.length}`).join(', ')})`)
if (gueltig.length < PRUEFER.length) log(`Achtung: ${PRUEFER.length - gueltig.length} Prüfer ohne Ergebnis`)

if (alle.length === 0) {
  return { befunde: [], geprueft: gueltig.map((r) => ({ pruefer: r.pruefer, geprueft: r.geprueft })), jury: null }
}

const JURY = {
  type: 'object',
  properties: {
    entscheidungen: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          nr: { type: 'integer' },
          urteil: { type: 'string', enum: ['annehmen', 'abwandeln', 'ablehnen'] },
          begruendung: { type: 'string' },
          alt: { type: 'string' },
          neu: { type: 'string' },
        },
        required: ['nr', 'urteil', 'begruendung'],
      },
    },
  },
  required: ['entscheidungen'],
}

phase('Jury')
const liste = alle.map((b, i) => `${i + 1}. [${b.pruefer}] ${b.datei} · ${b.feld} · ${b.schwere}\n   Problem: ${b.problem}\n   Beleg: ${b.beleg}\n   Vorschlag: ${b.vorschlag}`).join('\n\n')
const jury = await agent(`${KONTEXT}

Du bist die Jury der Schlussprüfung. Prüfe jeden Befund selbst an den Dateien nach und versuche ihn zu widerlegen. Annehmen oder abwandeln darfst du nur, wenn der Befund belegt ist und die Änderung einen Gemini-Versuch spart oder ein falsches Bild verhindert. Alles andere lehnst du ab.
Halte dich an die festen Regeln oben: keine Änderung an Runde-3-Feldern oder Familienblöcken, keine Reizwörter, keine Lichttechnik-Wörter. Ein neuer Prompttext muss reines ASCII sein.
Für annehmen und abwandeln gibst du in „alt“ einen Textabschnitt aus ${GEN}, der dort genau einmal vorkommt, Zeichen für Zeichen mit Einrückung und Zeilenumbrüchen. In „neu“ steht der Ersatz im selben Python-Quelltextformat. Der Ersatz muss sich mechanisch einsetzen lassen und den Generator lauffähig lassen. Prüfe das, indem du die Stelle im Generator liest. Bei ablehnen bleiben alt und neu leer.

Befunde:

${liste}`, { label: 'jury', phase: 'Jury', schema: JURY, model: 'opus' })

return { befunde: alle, geprueft: gueltig.map((r) => ({ pruefer: r.pruefer, geprueft: r.geprueft })), jury }
