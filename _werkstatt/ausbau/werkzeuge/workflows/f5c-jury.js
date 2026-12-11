export const meta = {
  name: 'f5c-jury',
  description: 'F5c: Opus-Jury für die zwölf Lücken-IDs mit Fotos (20 Kandidaten): KL-1 bis KL-10 und Prüfpunkte am Original, je ID eine Vorauswahl oder keins',
  phases: [{ title: 'Jury', detail: 'je Gruppe ein Opus-Prüfer, Vorschau und vier Ausschnitte je Kandidat' }],
}
const S = args.scratch
const KL = [
  'KL-1 keine Schrift und keine Zeichen: Buchstaben, Ziffern, Pseudo-Schrift, Logos, Embleme, Symbole auf Tasten (Schloss, Pfeil, Kofferraum, Panik), Kennzeichen, Hausnummern, Text auf Displays, Papier oder Platinen',
  'KL-2 kein Wasserzeichen, kein Gemini-Stern, kein Stempel oder Rahmen (besonders Ecke unten rechts)',
  'KL-3 keine Personen und keine Gesichter (auch gespiegelt in Glas oder Metall); Hände nur, wo der Auftrag sie vorsieht, dann mit fünf Fingern, ohne Ringe und Tätowierungen',
  'KL-4 Mechanik plausibel: Schlüssel mit Reide, Schulter und Bart, Einschnitte an der richtigen Kante, gleiche Schlüssel wirklich gleich geschnitten; Zylinder mit Schließbart und richtigem Umriss; Klappschlüssel mit Gelenk; Beschläge, Zargen, Bolzen und Fallen an plausibler Stelle; nichts doppelt, verschmolzen oder schwebend',
  'KL-5 Format und Lage: Motiv dort, wo der Auftrag es verlangt; sonst mittig mit Rand',
  'KL-6 Stil wie im Auftrag (Foto: fotografischer Eindruck, Licht und Schärfentiefe stimmig)',
  'KL-7 richtiges Motiv: das, was Alt-Text, Prüfpunkte und Sichtmerkmale beschreiben, in der richtigen Anzahl',
  'KL-8 keine erkennbare Marke: kein Fahrzeugmodell, keine typischen Herstellerformen (Schlüsselkopf, Tastenlayout, Zylinderstirn, Beschlagdesign)',
  'KL-9 ehrliche Anmutung: keine Einbruchs-, Gewalt- oder Anleitungsszene; wirkt nicht wie eigene Werkstatt, eigenes Team oder echter Kundenauftrag',
  'KL-10 Bildgüte: scharf, keine verwaschenen Flächen, keine Treppenkanten, keine groben Artefakte',
].join('\n')
const SCHEMA = {
  type: 'object',
  properties: {
    ids: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          bild_id: { type: 'string' },
          wahl: { type: 'string', description: 'Nr. des vorausgewählten Kandidaten oder "keins"' },
          begruendung: { type: 'string', description: 'warum diese Wahl bzw. warum keins, mit den entscheidenden Funden' },
          kandidaten: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                nr: { type: 'string' },
                ko: { type: 'array', items: { type: 'string' }, description: 'harte Verstöße gegen KL-1, KL-2, KL-3, KL-4, KL-7 oder KL-8 mit Ort im Bild; leer, wenn keiner' },
                maengel: { type: 'array', items: { type: 'string' }, description: 'weiche Mängel (KL-5, KL-6, KL-9, KL-10, Prüfpunkte), je mit Ort' },
                pruefpunkte: { type: 'string', description: 'je Prüfpunkt (1), (2), (3): erfüllt oder nicht, kurz' },
                urteil: { type: 'string', enum: ['geeignet', 'geeignet mit Mangel', 'ungeeignet'] },
              },
              required: ['nr', 'ko', 'maengel', 'pruefpunkte', 'urteil'],
            },
          },
        },
        required: ['bild_id', 'wahl', 'begruendung', 'kandidaten'],
      },
    },
  },
  required: ['ids'],
}
phase('Jury')
const res = await parallel(args.gruppen.map((g) => () => agent(
  `Du bist Bildprüfer für die Website eines Schlüsseldienstes (SM24). Die Bilder sind KI-erzeugte Symbolbilder; jedes Bild, das du freigibst, erscheint öffentlich und muss einer strengen Prüfung standhalten. Du liest nur; schreibe, verschiebe oder lösche keine Datei.\n\n` +
  `Lies zuerst ${S}/jury-${g}.md. Dort stehen je Bild-ID Alt-Text, Prüfpunkte, die Protokollzeilen des Erzeugers und die Kandidaten mit Pfaden: eine Vorschau (längste Kante 1024 px) und vier Ausschnitte aus dem Original (oben links, oben rechts, unten links, unten rechts; je 55 % der Breite und Höhe, also etwa doppelte Vergrößerung). Öffne für JEDEN Kandidaten die Vorschau und alle vier Ausschnitte mit dem Read-Werkzeug. Die Vorprüfung von Haiku und die QA-Notizen des Erzeugers sind nur Hinweise, nicht verlässlich: prüfe selbst.\n\n` +
  `Prüfe jeden Kandidaten gegen diese Kurzliste und gegen die Prüfpunkte der ID:\n${KL}\n\n` +
  `Achte besonders auf: winzige Zeichen oder Symbole auf Tasten, Platinen, Displays, Schlüsselköpfen und Zylinderstirn (in den Ausschnitten); gleich geschnittene Bärte, wo der Auftrag gleiche Schlüssel verlangt; Einschnitte an der richtigen Kante; Reide, Schulter und Bart vorhanden; verschmolzene oder doppelte Teile; Spiegelungen mit Gesichtern; Herstellernähe.\n\n` +
  `Wähle je ID genau einen Kandidaten vor, der keinen harten Verstoß hat und die Prüfpunkte am besten erfüllt. Hat jeder Kandidat einen harten Verstoß, lautet die Wahl "keins". Ein weicher Mangel schließt nicht aus, wenn das Bild als Symbolbild ehrlich und stimmig wirkt; nenne ihn. Gib alle IDs und alle Kandidaten der Gruppe zurück.`,
  { label: `jury:${g}`, phase: 'Jury', model: 'opus', schema: SCHEMA },
).then((r) => (r ? { gruppe: g, ids: r.ids } : null))))
const ok = res.filter(Boolean)
if (ok.length < args.gruppen.length) log(`Gruppen ohne Urteil: ${args.gruppen.filter((g) => !ok.some((r) => r.gruppe === g)).join(', ')}`)
return ok
