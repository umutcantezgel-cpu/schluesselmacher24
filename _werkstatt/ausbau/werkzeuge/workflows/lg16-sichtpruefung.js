export const meta = {
  name: 'lg16-sichtpruefung',
  description: 'Livegang 16: Ausschnitte der Produktion sichten (Haiku), jeden Verdacht gegenprüfen (Opus)',
  phases: [
    { title: 'Sichten', detail: 'Haiku sichtet je Stapel alle Ausschnitte', model: 'haiku' },
    { title: 'Gegenprüfen', detail: 'Opus versucht jeden Verdacht zu widerlegen', model: 'opus' },
  ],
}

const BEFUND = {
  type: 'object',
  properties: {
    befunde: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          datei: { type: 'string' },
          art: { type: 'string' },
          id: { type: 'string' },
          motiv: { type: 'string' },
          seite: { type: 'string' },
          geraet: { type: 'string' },
          ganzeSeite: { type: 'string' },
          urteil: { type: 'string', enum: ['ok', 'verdacht'] },
          beschreibung: { type: 'string' },
        },
        required: ['datei', 'art', 'seite', 'geraet', 'urteil', 'beschreibung'],
      },
    },
  },
  required: ['befunde'],
}
const URTEIL = {
  type: 'object',
  properties: { bestaetigt: { type: 'boolean' }, begruendung: { type: 'string' } },
  required: ['bestaetigt', 'begruendung'],
}

const BEKANNT = [
  'Die feste Aktionsleiste unten in mobilen Aufnahmen (Anrufen, Anfrage) liegt gewollt über dem Inhalt.',
  'Bilder in Wischleisten sind vor dem Wischen unscharf (Unschärfe-Platzhalter); das ist gewollt.',
  'Graue Platzhalterkacheln mit durchgestrichenem Bildsymbol sind gewollt (Bilder noch nicht geliefert).',
  'Bekannte, vom Inhaber zu wählende weiche Mängel (nicht melden): L04 ohne Bart am Gehäuse; L13 Notschlüssel steckt mit der Reide im Gehäuse; L22 strukturloser Fleck im Lesefeld; L39 Falle eine halbe Rosettenbreite über der Drückerachse, schmales Türblatt; L42 Perspektive an der Falzkante; L48 Roller nur an der Verkleidung erkennbar; L50 Schlüssel von der Schmalseite, Reide nicht sichtbar; R15 Schlüssel nicht ganz eingesteckt.',
  'Am Seitenanfang hat die Scroll-Linie oben die Breite 0; dass sie dort fehlt, ist kein Fehler.',
  'Die Zeile „Symbolbild“ steht nur auf Kaufwegen; ihr Fehlen anderswo ist kein Fehler.',
  'Die Erreichbarkeitszeilen im dunklen Band („24 Stunden erreichbar“, „Notdienst rund um die Uhr“ usw.) sind Wortlaut des Inhabers; nicht inhaltlich bewerten.',
].join('\n- ')

const ARTEN = {
  bild: 'Ausschnitt einer Bildstelle (Karte, Figur, Erklärung oder Kopf) mit einem Symbolbild. Prüfe: (1) Das Bild ist geladen und ganz sichtbar: kein grauer oder leerer Platzhalter, nicht halb aufgedeckt, keine Blende oder Maske, die das Motiv abschneidet. (2) Das Motiv passt im Groben zum angegebenen Motiv (Alt-Text). (3) Nichts verdeckt das Bild ungewollt. (4) Im Bild stehen keine lesbaren Schriftzeichen, Logos oder Markennamen. (5) Der Bildschnitt lässt das Hauptmotiv erkennbar.',
  band: 'Ausschnitt einer dunklen Fläche bei 1440 px Breite: entweder ein dunkles Band (ab 1280 px schwebt rechts eine helle Explosionszeichnung eines Schließzylinders oder, auf der Seite zu Zutrittslösungen, eine Signalkurve; dahinter ein feines Raster und leise Lichtpunkte) oder ein dunkler Seitenkopf mit Foto und einem schwebenden Gegenstand davor. Prüfe: (1) Schwebende Zeichnungen und Gegenstände verschmelzen mit dem Grund: kein sichtbares dunkleres oder helleres Rechteck, kein Rand und kein Hof um sie. (2) Der Text links bleibt lesbar und wird nicht vom Schmuck überlagert. (3) Knöpfe und Zeilen sind vollständig sichtbar. Der Schmuck darf am Rand angeschnitten sein.',
  start: 'Erster Bildschirm einer Seite nach dem Laden, Bewegung an. Prüfe: Alles ist sichtbar und fertig eingeblendet (keine leeren Flächen, wo Überschrift, Text, Knöpfe oder Bilder stehen sollten; nichts halb durchsichtig oder halb aufgedeckt), nichts überlappt unlesbar, kein waagrechter Überlauf.',
  ruhig: 'Erster Bildschirm einer Seite mit „Bewegung reduzieren“. Prüfe: Alles ist sofort sichtbar (keine leeren Flächen, wo Überschrift, Text, Knöpfe oder Bilder stehen sollten; nichts halb durchsichtig oder halb aufgedeckt), nichts überlappt unlesbar.',
}

function sichtPrompt(i) {
  return `Du sichtest Bildschirmausschnitte der öffentlichen Produktion von schluesselmacher24.de nach einem Livegang. Du änderst nichts, schreibst keine Dateien und rufst keine Website auf.

Lies zuerst die JSON-Datei ${args.datei} mit dem Read-Werkzeug. Sie enthält ein Array von Stapeln; dein Stapel ist der mit dem Index ${i} (0-basiert). Jeder Eintrag hat: datei (absoluter Pfad eines JPEG), art (bild, band, start oder ruhig), seite, geraet (desktop = 1440 px, mobil = 390 px) und bei art=bild id und motiv (Alt-Text), bei manchen ganzeSeite. Lies dann jede Datei deines Stapels mit dem Read-Werkzeug und beurteile sie.

Was je Art zu prüfen ist:
${Object.entries(ARTEN).map(([a, t]) => `- ${a}: ${t}`).join('\n')}

Nicht melden (bekannt und gewollt):
- ${BEKANNT}

Urteil je Datei: "ok" oder "verdacht". Melde "verdacht" nur bei einem konkret sichtbaren Mangel der Seite und beschreibe ihn genau (wo im Ausschnitt, was zu sehen ist). Gib für jede Datei deines Stapels genau einen Eintrag zurück; übernimm datei, art, seite, geraet und, falls vorhanden, id, motiv und ganzeSeite unverändert aus der Liste.`
}

function gegenPrompt(b) {
  return `Ein Erstprüfer meldet bei einem Bildschirmausschnitt der Produktion von schluesselmacher24.de einen Verdacht. Versuche, ihn zu widerlegen. Du änderst nichts, schreibst keine Dateien und rufst keine Website auf.

- Datei: ${b.datei}
- Art: ${b.art} · Seite: ${b.seite} (${b.geraet === 'mobil' ? '390 px' : '1440 px'})${b.id ? `\n- Bild-ID: ${b.id} · angegebenes Motiv: ${b.motiv ?? ''}` : ''}${b.ganzeSeite ? `\n- Ganze Seite zum Vergleich (erster Bildschirm): ${b.ganzeSeite}` : ''}

Gemeldeter Verdacht: ${b.beschreibung}

Was bei dieser Art zu prüfen ist: ${ARTEN[b.art] ?? ARTEN.bild}

Nicht als Mangel gelten (bekannt und gewollt):
- ${BEKANNT}

Lies die Datei(en) mit dem Read-Werkzeug. Bestätige nur, was im Ausschnitt eindeutig zu sehen ist und ein echter Mangel der Seite ist, nicht eine Eigenheit der Aufnahme (Zeitpunkt, Ausschnittgrenze, Scrollstand). Im Zweifel gilt der Verdacht als widerlegt. Begründe in zwei bis vier Sätzen.`
}

const MAX_GEGEN = 4
const indizes = Array.from({ length: args.anzahl }, (_, i) => i)
const ergebnisse = await pipeline(
  indizes,
  (i) => agent(sichtPrompt(i), { label: `sichten:${i + 1}`, phase: 'Sichten', schema: BEFUND, model: 'haiku' }),
  (r, i) => {
    const befunde = r?.befunde ?? []
    const verdacht = befunde.filter((b) => b.urteil === 'verdacht')
    if (verdacht.length > MAX_GEGEN) log(`Stapel ${i + 1}: ${verdacht.length} Verdachtsfälle, Gegenprüfung für die ersten ${MAX_GEGEN}; der Rest geht ungeprüft an den Orchestrator`)
    return parallel(
      verdacht.slice(0, MAX_GEGEN).map((b) => () =>
        agent(gegenPrompt(b), { label: `gegen:${b.id ?? b.art}-${b.geraet}`, phase: 'Gegenprüfen', schema: URTEIL, model: 'opus' }).then((u) => ({ ...b, gegen: u })),
      ),
    ).then((v) => ({
      stapel: i + 1,
      gesichtet: befunde.length,
      verdacht: verdacht.map((b) => ({ datei: b.datei, beschreibung: b.beschreibung })),
      ungeprueft: verdacht.slice(MAX_GEGEN).map((b) => ({ datei: b.datei, beschreibung: b.beschreibung })),
      gegen: v.filter(Boolean),
    }))
  },
)
return ergebnisse