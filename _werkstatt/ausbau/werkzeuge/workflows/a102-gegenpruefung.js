export const meta = {
  name: 'a102-gegenpruefung',
  description: 'Gegenprüfung der Nachbesserungsaufträge K20/K21 (J-15) und der Schattenkorrektur: zwei Finder, Jury je Fund',
  phases: [
    { title: 'Finden', detail: 'zwei Finder mit verschiedenen Blickwinkeln (haiku)' },
    { title: 'Jury', detail: 'jeder Fund wird gegengeprüft (opus)', model: 'opus' },
  ],
}

const W = '/home/user/schluesselmacher24/_werkstatt/redesign-paket-2026-12'
const GEMEINSAM = `Nur lesen, keine Datei ändern, nichts committen. Kontext: Paket A-102 im Repository /home/user/schluesselmacher24.
Die Bilder K20 (Knaufzylinder) und K21 (Halbzylinder) sind live, zeigen den Zylinder aber schräg statt in exakter Seitenansicht.
Neu sind sechs Nachbesserungsaufträge als JSON-Prompts für Gemini: ${W}/gemini-json/auftraege/K20a.json, K20b.json, K20c.json, K21a.json, K21b.json, K21c.json (Los ${W}/gemini-json/lose/J-15.md).
Quellen: die wortgleichen Originalprompts ${W}/prompts/14-K20-S-a.txt bis 14-K21-S-c.txt; Ziel, Alt-Text und Prüfpunkte je Bild-ID in ${W}/14-GEMINI-PROMPTS-TEIL-1.md (Abschnitte „### K20 ·“ und „### K21 ·“, zum Vergleich „### K19 ·“).
Generator: ${W}/werkzeuge/gemini_json.py; Stand vorher: /tmp/claude-0/-home-user-schluesselmacher24/8c04a1e9-f760-5d39-bc57-502ed2caee90/scratchpad/gemini_json.vor-a102.py (mit diff vergleichen). Anreicherung (must_show, checkpoints): ${W}/werkzeuge/anreicherung.json, Einträge K20a bis K21c.
Regeln des Pakets: Jeder Originalsatz steht genau einmal im JSON; must_show darf nur aus den Sätzen des Bildauftrags abgeleitet sein, checkpoints nur aus den Prüfpunkten (nichts erfinden); extra_safeguards sind zusätzliche Vorgaben und dürfen dem Original nicht widersprechen, außer sie lösen ausdrücklich einen Widerspruch, den Dokument 14 selbst entscheidet (bei K19: „der Bildauftrag hat Vorrang vor dem Mechanik-Block“).
Zweite Änderung: Zehn bestehende Packshot-Aufträge (K04a-c, K05a-b, K11a-b, K17a-c in ${W}/gemini-json/auftraege/) bekamen statt „only a soft contact shadow directly beneath the product“ die Fassung „no shadow at all“, weil ihr Original „no shadow“ verlangt. Alle anderen Aufträge sollen byteweise gleich geblieben sein.
Melde nur echte, belegbare Mängel (Datei, Stelle, Zitat). Keine Stilwünsche. Wenn nichts Belastbares bleibt, gib eine leere Liste zurück.`

const FUNDE = {
  type: 'object',
  properties: {
    funde: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          titel: { type: 'string' },
          datei: { type: 'string' },
          schwere: { type: 'string', enum: ['hoch', 'mittel', 'niedrig'] },
          beschreibung: { type: 'string' },
          beleg: { type: 'string' },
        },
        required: ['titel', 'datei', 'schwere', 'beschreibung', 'beleg'],
      },
    },
  },
  required: ['funde'],
}

const URTEIL = {
  type: 'object',
  properties: {
    echt: { type: 'boolean' },
    schwere: { type: 'string', enum: ['hoch', 'mittel', 'niedrig', 'keine'] },
    begruendung: { type: 'string' },
    nachbesserung: { type: 'string' },
  },
  required: ['echt', 'schwere', 'begruendung', 'nachbesserung'],
}

const BLICKE = [
  {
    key: 'treue',
    prompt: `${GEMEINSAM}
Dein Blickwinkel: Treue und Widerspruchsfreiheit. Prüfe je Auftrag K20a bis K21c: (1) Stimmen must_show und checkpoints mit Originalprompt und Prüfpunkten überein, auch die Seiten links/rechts, ovaler Knauf (K20c) und gedrehter Schließbart (K21c)? Ist etwas erfunden? (2) Widerspricht eine extra_safeguard einem Originalsatz, ohne dass Dokument 14 den Vorrang entscheidet? (3) Stehen Alt-Text, datei_final, Ziel und Prüfpunkte im Feld auftrag richtig? (4) Bei den zehn Packshot-Aufträgen: Steht „no shadow“ wirklich im Original, und ist die Änderung die einzige im Auftrag? (Mit git diff prüfen: git -C /home/user/schluesselmacher24 diff -- _werkstatt/redesign-paket-2026-12/gemini-json/auftraege/)`,
  },
  {
    key: 'wirkung',
    prompt: `${GEMEINSAM}
Dein Blickwinkel: Wirkung beim Erzeugen und Richtigkeit der Begleittexte. (1) Würde der vollständige JSON-Prompt von K20a und K21a ein Bild in exakter Seitenansicht ergeben? Gibt es noch einen Satz, der zur Drehung oder Perspektive verleitet, oder eine Zusatzvorgabe, die physikalisch unmöglich oder missverständlich ist (zum Beispiel beim Knauf in Seitenansicht)? Zum Vergleich die bisherigen Master als Kontaktbogen: /tmp/claude-0/-home-user-schluesselmacher24/8c04a1e9-f760-5d39-bc57-502ed2caee90/scratchpad/lg15/k-master.png (K19 richtig, K20 und K21 schräg). (2) Stimmen die Angaben in ${W}/gemini-json/README.md (Nachtrag A-102, Zählung 142 Aufträge, Lostabelle J-15, Hinweise) und in ${W}/gemini-json/LUECKENANALYSE.md (Nachtrag A-102) mit den Dateien überein: index.json, lose/J-04.md, lose/J-07.md, lose/J-15.md, Generator (NACHBESSERUNG)? Zähle selbst nach.`,
  },
]

const ergebnisse = await pipeline(
  BLICKE,
  (b) => agent(b.prompt, { label: `finden:${b.key}`, phase: 'Finden', model: 'haiku', schema: FUNDE }),
  (r, b) => parallel((r?.funde ?? []).slice(0, 4).map((f) => () =>
    agent(`${GEMEINSAM}
Ein Finder (Blickwinkel ${b.key}) meldet diesen Fund. Versuche ihn zu WIDERLEGEN; im Zweifel echt=false. Prüfe selbst an den Dateien.
Titel: ${f.titel}
Datei: ${f.datei}
Schwere laut Finder: ${f.schwere}
Beschreibung: ${f.beschreibung}
Beleg: ${f.beleg}
Antworte mit echt (true nur, wenn der Mangel sicher besteht), schwere, begruendung (deutsch, knapp, mit Beleg) und nachbesserung (konkret, oder „keine“).`,
      { label: `jury:${b.key}:${f.titel.slice(0, 30)}`, phase: 'Jury', model: 'opus', schema: URTEIL })
      .then((u) => ({ ...f, blick: b.key, urteil: u })))),
)
const alle = ergebnisse.flat().filter(Boolean)
const gemeldet = ergebnisse.map((e, i) => `${BLICKE[i].key}: ${(e ?? []).length} geprüft`).join(', ')
log(gemeldet)
return {
  bestaetigt: alle.filter((f) => f.urteil?.echt),
  verworfen: alle.filter((f) => f.urteil && !f.urteil.echt).map((f) => ({ titel: f.titel, blick: f.blick, begruendung: f.urteil.begruendung })),
  ohneUrteil: alle.filter((f) => !f.urteil).map((f) => f.titel),
}
