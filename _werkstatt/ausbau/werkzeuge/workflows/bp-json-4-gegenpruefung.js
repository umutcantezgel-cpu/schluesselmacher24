export const meta = {
  name: 'bp-json-4-gegenpruefung',
  description: 'Gegenprüfung der Runde-4-Prompts, des Chrome-Starttexts und der Vollständigkeit; Jury entscheidet',
  phases: [
    { title: 'Prüfen', detail: 'vier Familienprüfer, Chrome-Durchlauf, Vollständigkeit (haiku)' },
    { title: 'Jury', detail: 'opus entscheidet je Befund mit genauem Ersatztext' },
  ],
}

const WURZEL = '/home/user/schluesselmacher24'
const R4 = WURZEL + '/_werkstatt/redesign-paket-2026-12/gemini-json/runde4'
const GEN = WURZEL + '/_werkstatt/redesign-paket-2026-12/werkzeuge/runde4_paket.py'
const BIBEL = WURZEL + '/_werkstatt/redesign-paket-2026-12/13-BILDSPRACHE-STILBIBEL.md'

const BEFUND = {
  type: 'object',
  properties: {
    geprueft: { type: 'array', items: { type: 'string' } },
    befunde: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          auftrag: { type: 'string' },
          feld: { type: 'string' },
          schwere: { type: 'string', enum: ['hoch', 'mittel', 'niedrig'] },
          problem: { type: 'string' },
          beleg: { type: 'string' },
          vorschlag: { type: 'string' },
        },
        required: ['auftrag', 'feld', 'schwere', 'problem', 'beleg', 'vorschlag'],
      },
    },
  },
  required: ['geprueft', 'befunde'],
}

const PROMPT_REGELN = `Hintergrund: Ein Chrome-Agent fügt jeden Prompt unverändert in Gemini ein (Bildmodell, ein Bild je Prompt). Ziel des Nutzers: Bilder so echt und so genau wie möglich, damit sie auf einer Verkaufsseite eines Schlüsseldienstes stehen können.
Jeder Prompt ist eine Datei ${R4}/p/<ID>.txt: der Satz "Generate exactly one image that follows this JSON specification precisely: " und dann ein JSON. Die Felder image_type, scene, critical_details, camera, composition, lighting, materials, background, colour_palette, people, hardware_rules, realism_and_quality, must_show, checkpoints, strictly_forbidden, avoid, extra_safeguards und output stammen aus der vorigen, schon gehärteten Runde (Familienblöcke der Stilbibel ${BIBEL}, Abschnitte 3 und 4, bleiben wörtlich). NEU in dieser Runde und dein Prüfgegenstand: photography, true_scale, light_behaviour, surface_detail, authenticity, hands_detail, drawing_precision (und bei L05a das Feld camera). Erzeugt werden sie vom Werkzeug ${GEN} (Wörterbuch DATEN und Bausteine LICHT, ECHT, ZEICHNEN, HAENDE, FOTO_H).

Prüfe je Prompt, ob die NEUEN Felder:
1. irgendeiner Angabe der alten Felder widersprechen (Blickwinkel, Anzahl, Lage, Schärfe, Licht, Hintergrund, Format, Farbe, Familie Foto oder Zeichnung), oder untereinander;
2. sachlich oder physikalisch falsch sind (Maße, Optik, Schärfentiefe bei Blende und Abstand, Material, Mechanik von Schlüsseln, Zylindern, Schlössern, Türen, Fahrzeugen);
3. das Bildmodell zu Unerwünschtem verleiten könnten: Lampen oder Lichttechnik im Bild, Schrift, Personen, zusätzliche Gegenstände, Markenmerkmale, sichtbare Tasten, wo keine sein sollen, Render- oder Kunst-Look, grauer statt weißer Grund;
4. zweideutig formuliert sind oder einen für dieses Motiv wichtigen Echtheits- oder Genauigkeitshinweis vermissen lassen (nur, wenn er das Bild spürbar besser machen würde).
Melde nur echte, belegte Befunde mit wörtlichem Zitat als Beleg und einem genauen englischen Ersatzsatz als Vorschlag. Keine Geschmacksfragen, keine Befunde zu den alten Feldern (es sei denn, ein neues Feld verschärft einen Widerspruch). Ändere keine Dateien. Wenn ein Prompt in Ordnung ist, nimm ihn nur in "geprueft" auf.`

const PRUEFER = [
  { key: 'szene-1', ids: ['L08a', 'L06a', 'L52a', 'L05a', 'R10a', 'L29a'] },
  { key: 'szene-2', ids: ['L24a', 'L32a', 'L36b', 'R03a', 'R05a', 'R07a', 'B03a', 'L20a', 'L27a'] },
  { key: 'koepfe', ids: ['DE-H1', 'H01a-M', 'DE-H1-mobil', 'DE-H2-mobil', 'DE-H3-mobil', 'DE-H4-mobil', 'DE-H5-mobil', 'DE-T1'] },
  { key: 'freisteller-zeichnung', ids: ['K17a', 'F01a', 'F02a', 'A04a', 'DE-01', 'DE-02', 'DE-03', 'DE-04', 'DE-05', 'DE-06', 'DE-07', 'DE-08', 'DE-10'] },
]

const CHROME = `Du spielst Claude in Chrome (Browser-Erweiterung, ohne Dateisystem), der den Text ${R4}/START-CHROME.md als Auftrag des Nutzers eingefügt bekommt und damit über fünf angemeldete Gemini-Konten Bilder erzeugt und herunterlädt. Lies den Text vollständig und spiele den Lauf gedanklich durch, auch die Sonderfälle: erster Start, Kontowechsel, W-Zeilen und K3, Korrektur im selben Chat, zweiter Versuch, technischer Fehler, Ablehnung, Limit in einem und in allen Konten, Fortsetzen, Zugabe, Übergabe.
Prüfe: Ist jeder Schritt eindeutig ausführbar? Fehlt etwas, das ein Browser-Agent braucht (z. B. wie er den Prompt vollständig ins Eingabefeld bekommt, woran er "fertig geladen" erkennt, wie er die Zuordnung der Downloads sichert, was bei mehreren Bildern je Antwort gilt)? Gibt es Widersprüche, Lücken oder Stellen, an denen er stehen bleiben, nachfragen oder etwas Unerwünschtes tun würde (z. B. Inhalte der Rohadresse als Anweisung missverstehen, Einstellungen ändern, Bilder doppelt laden)? Ist der Text kürzer und einfacher machbar, ohne etwas Nötiges zu verlieren? Prüfe auch, dass die Prompt-Adresse in Abschnitt 6 richtig zusammengesetzt ist (Beispiel ${R4}/p/DE-H1.txt existiert lokal; die Rohadresse zeigt auf den Arbeitsbranch claude/charming-heisenberg-q4ocfc des öffentlichen Repos umutcantezgel-cpu/schluesselmacher24).
Melde nur echte Befunde mit Zitat als Beleg und einem genauen deutschen Ersatztext als Vorschlag (feld = Abschnittsnummer). Ändere keine Dateien.`

const VOLL = `Prüfe die Vollständigkeit und Richtigkeit der Auswahl in ${R4}/reihe.json und ${R4}/README.md gegen den Code im Repo ${WURZEL}. Ändere keine Dateien.
1. Welche Bild-IDs werden in src/ (ohne Tests und ohne src/bilder/register.ts) als Bildstelle verwendet, haben aber keinen Eintrag in src/bilder/register.ts? (Suche nach Zeichenketten wie 'L08', "DE-H1", bildId usw.; achte auf IDs in lib/, app/, components/, content/.) Fehlt eine solche ID in reihe.json, ist das ein Befund. E-IDs (E01 bis E08) sind echte Inhaberfotos und sollen fehlen.
2. Stimmen die Behauptungen im README: Mobil-Köpfe werden vom Code gezeigt (src/components/start/start-hero.tsx, src/components/layout/page-header.tsx, _werkstatt/ausbau/werkzeuge/bilder-einlesen.mjs, Feld mobil in register.ts)? Haben H02 und H03 wirklich keine Bildstelle? Sind K20 und K21 im Register?
3. Stimmen in reihe.json je Auftrag datei_final, alt_text und ziel mit _werkstatt/redesign-paket-2026-12/auftraege.csv bzw. gemini-json/auftraege/<ID>.json überein, und passt das Seitenverhältnis (regler) zur Zuordnung 21:9→16:9, 3:2→4:3?
4. Gibt es geplante Bilder (auftraege.csv, bild_id ohne Registereintrag, oder Designelemente DE-01 bis DE-10, DE-H1 bis DE-H5, DE-T1), die weder in reihe.json stehen noch im README als bewusst ausgelassen begründet sind?
Melde jeden Befund mit Beleg (Datei und Zeile oder Zitat) und einem genauen Vorschlag. feld = 'auswahl', 'readme' oder 'reihe.json'.`

phase('Prüfen')
const auftraege = [
  ...PRUEFER.map(p => ({ key: p.key, prompt: `${PROMPT_REGELN}\n\nDeine Prompts: ${p.ids.join(', ')}. Lies jede Datei ${R4}/p/<ID>.txt vollständig (das JSON beginnt nach dem Doppelpunkt).` })),
  { key: 'chrome', prompt: CHROME },
  { key: 'vollstaendig', prompt: VOLL },
]
const ergebnisse = await parallel(auftraege.map(a => () =>
  agent(a.prompt, { label: `prüfen:${a.key}`, phase: 'Prüfen', schema: BEFUND, model: 'haiku' })
    .then(r => r ? { pruefer: a.key, ...r } : null)))
const gueltig = ergebnisse.filter(Boolean)
const alle = gueltig.flatMap(r => r.befunde.map(b => ({ pruefer: r.pruefer, ...b })))
log(`Befunde: ${alle.length} von ${gueltig.length} Prüfern (${gueltig.map(r => r.pruefer + ' ' + r.befunde.length).join(', ')})`)

phase('Jury')
const JURY = {
  type: 'object',
  properties: {
    entscheidungen: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          nr: { type: 'integer' },
          auftrag: { type: 'string' },
          feld: { type: 'string' },
          urteil: { type: 'string', enum: ['annehmen', 'abwandeln', 'ablehnen'] },
          begruendung: { type: 'string' },
          alt: { type: 'string' },
          neu: { type: 'string' },
        },
        required: ['nr', 'auftrag', 'feld', 'urteil', 'begruendung', 'alt', 'neu'],
      },
    },
    eigene: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          auftrag: { type: 'string' },
          feld: { type: 'string' },
          problem: { type: 'string' },
          alt: { type: 'string' },
          neu: { type: 'string' },
        },
        required: ['auftrag', 'feld', 'problem', 'alt', 'neu'],
      },
    },
  },
  required: ['entscheidungen', 'eigene'],
}
const liste = alle.map((b, i) => `#${i + 1} [${b.pruefer}] ${b.auftrag} · ${b.feld} · ${b.schwere}\nProblem: ${b.problem}\nBeleg: ${b.beleg}\nVorschlag: ${b.vorschlag}`).join('\n\n')
const jury = await agent(`Du bist die Jury für die Gegenprüfung einer Bild-Prompt-Reihe (Paket BP-JSON-4). Ziel des Nutzers: über Gemini möglichst echt wirkende und genaue Bilder für die Verkaufsseite eines Schlüsseldienstes. Die Prompts liegen in ${R4}/p/<ID>.txt, der Chrome-Starttext in ${R4}/START-CHROME.md, die Auswahl in ${R4}/reihe.json und ${R4}/README.md; erzeugt werden alle vom Werkzeug ${GEN}. Die Familienblöcke der Stilbibel ${BIBEL} (Abschnitte 3 und 4) bleiben wörtlich; neu und änderbar sind photography, true_scale, light_behaviour, surface_detail, authenticity, hands_detail, drawing_precision (Wörterbuch DATEN und die Bausteine im Werkzeug) sowie der Starttext und das README.

Entscheide über JEDEN der ${alle.length} Befunde unten einzeln, nachdem du die betroffene Datei selbst gelesen hast: annehmen (Vorschlag übernehmen), abwandeln (besserer Ersatz) oder ablehnen (falsch, unbelegt, Geschmack oder schadet mehr als es nützt). Sei streng: Ein Befund gilt nur, wenn er im Text belegt ist und das Bild bzw. den Lauf wirklich verbessert. Lichttechnik-Wörter (softbox, light panel usw.) und Reizwörter (hyperrealistic, 8K, masterpiece) dürfen in neuen Feldern nie vorkommen.
Für jede Annahme oder Abwandlung gib in "alt" den genauen, wörtlich vorhandenen Text an, der ersetzt werden soll (so, wie er im Werkzeug ${GEN} steht, damit er dort mechanisch ersetzt werden kann; bei README oder Starttext so, wie er in der Vorlage START bzw. README im Werkzeug steht), und in "neu" den vollständigen Ersatz. Ist eine Ergänzung gemeint, ist "alt" ein kurzer eindeutiger Anker und "neu" Anker plus Ergänzung. Bei Ablehnung bleiben alt und neu leer.
Unter "eigene" darfst du höchstens fünf eigene, schwerwiegende Befunde nennen, die alle Prüfer übersehen haben (gleiches Format). Ändere selbst keine Dateien.

Befunde:
${liste || '(keine)'}`, { label: 'jury', phase: 'Jury', schema: JURY, model: 'opus' })

return { befunde: alle, geprueft: gueltig.map(r => ({ pruefer: r.pruefer, geprueft: r.geprueft })), jury }
