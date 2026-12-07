export const meta = {
  name: 'bp-json-gegenpruefung',
  description: 'JSON-Prompts je Los auf Widersprüche, Fehlzuordnungen und erfundene Elemente prüfen, Befunde gegenprüfen',
  phases: [
    { title: 'Prüfen', detail: 'Haiku je Losgruppe' },
    { title: 'Gegenprüfen', detail: 'Opus prüft jeden Befund am JSON', model: 'opus' },
  ],
}

const BEFUNDE = {
  type: 'object',
  properties: {
    befunde: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          auftrag_id: { type: 'string' },
          klasse: { type: 'string', enum: ['widerspruch', 'falsche_sicherung', 'erfunden', 'priming', 'fassung', 'anzahl', 'sprache_oder_satzbruch', 'sonstiges'] },
          feld: { type: 'string' },
          zitat: { type: 'string', description: 'wörtlicher Ausschnitt aus dem betroffenen Feld' },
          problem: { type: 'string' },
          vorschlag: { type: 'string' },
        },
        required: ['auftrag_id', 'klasse', 'feld', 'zitat', 'problem', 'vorschlag'],
      },
    },
  },
  required: ['befunde'],
}

const URTEILE = {
  type: 'object',
  properties: {
    urteile: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          auftrag_id: { type: 'string' },
          feld: { type: 'string' },
          zitat: { type: 'string' },
          bestaetigt: { type: 'boolean' },
          begruendung: { type: 'string' },
          korrektur_feld: { type: 'string', description: 'must_show, checkpoints oder extra_safeguards; leer wenn nicht bestätigt oder wenn ein Originalsatz betroffen ist' },
          korrektur_alt: { type: 'string', description: 'exakter bisheriger Listeneintrag (ganzer Eintrag)' },
          korrektur_neu: { type: 'string', description: 'neuer Listeneintrag; leer heißt Eintrag streichen' },
        },
        required: ['auftrag_id', 'feld', 'zitat', 'bestaetigt', 'begruendung', 'korrektur_feld', 'korrektur_alt', 'korrektur_neu'],
      },
    },
  },
  required: ['urteile'],
}

const REGELN = `Hintergrund: Jede Datei _werkstatt/redesign-paket-2026-12/gemini-json/auftraege/<auftrag_id>.json enthält "auftrag" (deutsche Angaben, darunter "pruefpunkte" als deutsches Original), "gemini_prompt" (JSON für Gemini) und "prompt_text" (Originalprompt als Fließtext). Die Felder image_type, scene, camera, composition, background, lighting, colour_palette, materials, people, hardware_rules, realism_and_quality, strictly_forbidden, avoid und output.sentence bestehen NUR aus Originalsätzen des Prompts; sie dürfen nicht geändert werden und sind nur Belegquelle. Änderbar sind nur must_show, checkpoints (abgeleitet) und extra_safeguards (Lehren aus verworfenen Bildern, je Familie oder ID zugeordnet).

Fehlerklassen:
- widerspruch: must_show, checkpoints oder extra_safeguards verlangen etwas, das ein Originalsatz verbietet (oder umgekehrt), z. B. Hände verlangt, aber people verbietet Hände; Schlüssel steckt laut must_show, Original sagt kein Schlüssel steckt.
- falsche_sicherung: eine Zeile in extra_safeguards passt nicht zum Motiv (z. B. Notschlüssel-im-Gehäuse-Regel bei einem Türzylinder, Halb-/Doppelzylinder-Regel bei einem Autoschlüssel, Zeichnungsregel bei einem Foto). Solche Zeilen verwirren das Modell.
- erfunden: must_show nennt ein Element, das in keinem Originalsatz steht.
- priming: checkpoints oder extra_safeguards nennen einen Gegenstand, den die Szene nicht enthält und den das Modell sonst nie zeigen würde (z. B. "no olive tree" bei einer Haustür ohne Baum). Übliche Verbote wie Schrift, Logos, Kennzeichen, Personen sind KEIN priming.
- fassung: ein Mobil-Auftrag (fassung mobil, 9:16) enthält Desktop-Vorgaben (Motiv rechts, linke 55 bis 60 % leer, 21:9) oder ein Desktop-Auftrag Mobil-Vorgaben (obere 65 % leer).
- anzahl: Zahl der Teile in must_show weicht von den Originalsätzen ab.
- sprache_oder_satzbruch: deutscher Text in einem englischen Feld, abgebrochener oder doppelter Satz.
Nur echte, belegbare Fehler melden, keine Stilwünsche. Lieber kein Befund als ein unsicherer.`

const GRUPPEN = args

phase('Prüfen')
const ergebnisse = await pipeline(
  GRUPPEN,
  (g) => agent(
    `${REGELN}\n\nPrüfe diese Aufträge, jede Datei vollständig lesen: ${g.auftraege.map((id) => `_werkstatt/redesign-paket-2026-12/gemini-json/auftraege/${id}.json`).join(', ')}.\nArbeitsverzeichnis: /home/user/schluesselmacher24. Nur lesen, nichts ändern. Gib jeden belegbaren Fehler mit wörtlichem Zitat zurück; ohne Fehler eine leere Liste.`,
    { label: `pruefen:${g.name}`, phase: 'Prüfen', schema: BEFUNDE, model: 'haiku' },
  ),
  (r, g) => {
    const befunde = (r && r.befunde) || []
    if (!befunde.length) return { gruppe: g.name, befunde: [], urteile: [] }
    return agent(
      `${REGELN}\n\nEin Prüfer meldet diese Befunde zu JSON-Prompts. Prüfe JEDEN Befund selbst an der Datei (_werkstatt/redesign-paket-2026-12/gemini-json/auftraege/<auftrag_id>.json, Arbeitsverzeichnis /home/user/schluesselmacher24), versuche ihn zu widerlegen und bestätige nur, was am Text eindeutig belegt ist. Bei Unsicherheit: nicht bestätigt.\nFür bestätigte Befunde in must_show, checkpoints oder extra_safeguards: gib die Korrektur als ganzen Listeneintrag (korrektur_alt exakt wie in der Datei, korrektur_neu als Ersatz oder leer zum Streichen). Originalsätze werden nie geändert; betrifft ein Befund nur einen Originalsatz, korrektur_feld leer lassen und in der Begründung sagen, was zu tun wäre.\n\nBefunde:\n${JSON.stringify(befunde, null, 1)}`,
      { label: `gegenpruefen:${g.name}`, phase: 'Gegenprüfen', schema: URTEILE, model: 'opus' },
    ).then((u) => ({ gruppe: g.name, befunde, urteile: (u && u.urteile) || [] }))
  },
)
const alle = ergebnisse.filter(Boolean)
log(`Befunde ${alle.reduce((n, e) => n + e.befunde.length, 0)}, bestätigt ${alle.reduce((n, e) => n + e.urteile.filter((u) => u.bestaetigt).length, 0)}`)
return alle
