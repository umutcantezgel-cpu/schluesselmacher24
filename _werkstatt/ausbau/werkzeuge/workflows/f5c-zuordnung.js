export const meta = {
  name: 'f5c-zuordnung',
  description: 'F5c: 118 neue Rohbilder den Bildaufträgen zuordnen und nach KL-1 bis KL-10 vorprüfen (6 Haiku-Prüfer)',
  phases: [{ title: 'Zuordnung', detail: 'je Stapel ein Prüfer: Bild ansehen, ID wählen, KL-Verstöße und Prüfpunkte' }],
}
const S = args.scratch
const BILD = {
  type: 'object',
  properties: {
    nr: { type: 'string', description: 'Dateiname ohne .jpg, z. B. "162"' },
    beschreibung: { type: 'string', description: 'ein Satz auf Deutsch: was ist zu sehen (Motiv, Hintergrund, Anordnung)' },
    stil: { type: 'string', enum: ['Foto', 'Render', 'Zeichnung'] },
    bild_id: { type: 'string', description: 'gewählte Kandidaten-ID genau wie in der Liste (z. B. "L04" oder "H03 mobil"), sonst "UNKLAR"' },
    sicherheit: { type: 'string', enum: ['sicher', 'wahrscheinlich', 'unsicher'] },
    alternative: { type: 'string', description: 'zweitbeste ID oder leer' },
    kl_verstoesse: {
      type: 'array',
      items: { type: 'object', properties: { kl: { type: 'string' }, grund: { type: 'string' } }, required: ['kl', 'grund'] },
    },
    pruefpunkte_offen: { type: 'string', description: 'welche Prüfpunkte der gewählten ID nicht erfüllt sind, sonst leer' },
    urteil: { type: 'string', enum: ['bestanden', 'fraglich', 'durchgefallen'] },
  },
  required: ['nr', 'beschreibung', 'stil', 'bild_id', 'sicherheit', 'alternative', 'kl_verstoesse', 'pruefpunkte_offen', 'urteil'],
}
const SCHEMA = { type: 'object', properties: { bilder: { type: 'array', items: BILD } }, required: ['bilder'] }
const KL = [
  'KL-1 keine Schrift und keine Zeichen: Buchstaben, Ziffern, Pseudo-Schrift, Logos, Embleme, Symbole auf Tasten (Schloss, Pfeil, Kofferraum), Kennzeichen, Hausnummern, Text auf Displays oder Papier',
  'KL-2 kein Wasserzeichen, kein Gemini-Stern, kein Stempel oder Rahmen (besonders Ecke unten rechts)',
  'KL-3 keine Personen und keine Gesichter (auch nicht gespiegelt oder angeschnitten); Hände nur, wo der Auftrag sie vorsieht, dann mit fünf Fingern',
  'KL-4 Mechanik plausibel: Schlüssel mit Reide (Kopf), Schulter und Bart, Einschnitte an der richtigen Kante; Zylinder mit Schließbart und richtigem Umriss; Klappschlüssel mit Gelenk; nichts doppelt, verschmolzen oder schwebend',
  'KL-5 Format und Lage: Motiv dort, wo der Auftrag es verlangt (Kopfbild Desktop: Motiv rechts, links eine dunkle ruhige Textzone; Kopfbild mobil: Motiv tief im Bild, die oberen rund 65 % leer und dunkel; sonst mittig mit Rand)',
  'KL-6 Stil wie im Auftrag: Foto, Render oder Zeichnung; Produktbilder freigestellt auf reinem Weiß, Szenen mit unscharfem Hintergrund',
  'KL-7 richtiges Motiv: das, was Alt-Text, Prüfpunkte und Sichtmerkmale beschreiben (richtige Anzahl der Gegenstände)',
  'KL-8 keine erkennbare Marke: kein Fahrzeugmodell, keine typischen Herstellerformen an Schlüsseln, Zylindern, Beschlägen',
  'KL-9 ehrliche Anmutung: keine Einbruchs-, Gewalt- oder Anleitungsszene, nichts, was wie eigenes Team oder echter Kundenauftrag wirkt',
  'KL-10 Bildgüte: scharf, keine verwaschenen Flächen, keine groben Artefakte',
].join('\n')
phase('Zuordnung')
const ergebnisse = await parallel(args.stapel.map((st) => () => agent(
  `Du ordnest KI-erzeugte Rohbilder für die Website eines Schlüsseldienstes ihren Bildaufträgen zu und prüfst sie vor. Du liest nur; schreibe, verschiebe oder lösche keine Datei.\n\n` +
  `1. Lies zuerst die Kandidatenliste: ${st.kandidaten}\n` +
  `2. Öffne dann JEDES der ${st.nrs.length} Bilder einzeln mit dem Read-Werkzeug (Vorschauen, längste Kante 1024 px):\n` +
  st.nrs.map((n) => `${S}/vorschau/${n}.jpg`).join('\n') + '\n\n' +
  `3. Für jedes Bild: Beschreibe in einem Satz, was zu sehen ist. Wähle die Kandidaten-ID, deren Alt-Text, Prüfpunkte und Sichtmerkmale am besten passen ("UNKLAR", wenn keine passt). Ähnliche Aufträge genau unterscheiden (z. B. geöffnetes Gehäuse mit Platine und Tasten gegen geöffnetes Gehäuse mit Transponderkapsel; zwei Schlüssel nebeneinander gegen ein Schlüssel mit Formular; Smart-Key mit Notschlüssel gegen Smart-Key auf dem Autositz). Gib die zweitbeste ID als Alternative an, wenn du nicht sicher bist.\n` +
  `4. Prüfe jedes Bild gegen diese Kurzliste und nenne nur echte, sichtbare Verstöße (Kürzel und kurzer Grund):\n${KL}\n` +
  `5. Prüfe die Prüfpunkte der gewählten ID und nenne, was nicht erfüllt ist.\n` +
  `6. Urteil: "bestanden" ohne Verstoß, "fraglich" bei Zweifel, "durchgefallen" bei klarem Verstoß gegen KL-1, KL-2, KL-3, KL-4, KL-7 oder KL-8.\n\n` +
  `Schau genau hin: Tasten, Schlüsselköpfe, Displays, Zylinderstirn und Ecken auf Zeichen; Schlüssel auf Reide, Schulter, Bart und Einschnitte. Gib alle ${st.nrs.length} Bilder zurück, "nr" genau wie der Dateiname ohne .jpg.`,
  { label: `zuordnung:${st.label}`, phase: 'Zuordnung', model: 'haiku', schema: SCHEMA },
).then((r) => (r ? { stapel: st.label, erwartet: st.nrs, bilder: r.bilder } : null))))
const ok = ergebnisse.filter(Boolean)
for (const e of ok) {
  const fehlt = e.erwartet.filter((n) => !e.bilder.some((b) => b.nr === n))
  if (fehlt.length) log(`${e.stapel}: ohne Rückgabe ${fehlt.join(', ')}`)
}
if (ok.length < args.stapel.length) log(`Stapel ohne Ergebnis: ${args.stapel.filter((s) => !ok.some((e) => e.stapel === s.label)).map((s) => s.label).join(', ')}`)
return ok
