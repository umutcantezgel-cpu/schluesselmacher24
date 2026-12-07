export const meta = {
  name: 'livegang14-bilder',
  description: 'Livegang 14: Bildausschnitte der Live-Seite sichten und jeden Befund gegenprüfen',
  phases: [
    { title: 'Sichten', detail: 'Haiku: Bildausschnitte je Stapel', model: 'haiku' },
    { title: 'Gegenprüfen', detail: 'Opus: jeden Befund zu widerlegen versuchen', model: 'opus' },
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
          nr: { type: 'number', description: 'Nummer des Ausschnitts in der Stapelliste (1, 2, 3 …)' },
          art: { type: 'string', description: 'Nummer und Name der Prüffrage, z. B. „3 Beschnitt“' },
          beschreibung: { type: 'string', description: 'wo im Bild, was genau' },
          schwere: { type: 'string', enum: ['blocker', 'mittel', 'gering'] },
        },
        required: ['nr', 'art', 'beschreibung', 'schwere'],
      },
    },
    gesehen: { type: 'number', description: 'Zahl der tatsächlich mit Read als Bild gelesenen Ausschnitte' },
  },
  required: ['befunde', 'gesehen'],
}

const URTEIL = {
  type: 'object',
  properties: {
    bestaetigt: { type: 'boolean' },
    schwere: { type: 'string', enum: ['blocker', 'mittel', 'gering', 'kein'] },
    ursache: { type: 'string', enum: ['bild', 'darstellung', 'unklar', 'keine'], description: 'bild = liegt im Bild selbst (nur ein anderes Bild hilft); darstellung = liegt an Code, Rahmen oder Zuschnitt' },
    begruendung: { type: 'string' },
    vorschlag: { type: 'string' },
  },
  required: ['bestaetigt', 'schwere', 'ursache', 'begruendung'],
}

const BEKANNT = `Bekannt und gewollt, kein Befund: graue Flächen mit durchgestrichenem Bildsymbol sind Platzhalter für noch fehlende Bilder; im Bild steht kein KI-Hinweis (der steht im Fuß jeder Seite); Produktbilder stehen ohne eigenen Rahmen auf der getönten Fläche (mix-blend-multiply); das Telefon zeigt im Kopf einen Ausschnitt des Desktop-Bildes; Kacheln auf der Startseite und Kategorie-Kacheln sind kein Kaufweg; ein Ausschnitt kann Nachbarkarten anschneiden.
Bekannt und wird gerade behoben, kein Befund: auf /gleichschliessende-zylinder fehlt unter den Bauform-Bildern (Doppel-, Knauf-, Halbzylinder) die Zeile „Symbolbild“.`

const GRUND = `Du sichtest Bildausschnitte der Live-Website www.schluesselmacher24.de (Schlüsseldienst und Schließtechnik in Wetzlar: Autoschlüssel, Schließzylinder, Schließanlagen, elektronischer Zutritt, Sicherheitstechnik). Die Bilder sind generierte Symbolbilder. Jeder Ausschnitt zeigt ein Bild mit seiner Karte oder seinem Abschnitt, aufgenommen bei 1440 px Fensterbreite (desktop) oder 390 px (mobil). Du arbeitest nur lesend: nichts ändern, nichts committen, keine Netzabrufe.
Vorgehen: Lies zuerst die Stapelliste (Pfad unten) mit Read. Sie nennt je Ausschnitt Nummer, Pfad, Gerät, Seite, Kartentitel, Alt-Text, Darstellungsgröße und Einpassung. Lies dann jeden Ausschnitt mit Read als Bild, keinen auslassen.
Prüffragen je Ausschnitt:
1 Fehlt: Bild fehlt, ist leer oder kaputt.
2 Kasten: Ein Produktbild auf getönter Fläche zeigt einen sichtbaren weißen Kasten oder eine harte helle Kante um das Motiv.
3 Beschnitt: Wesentliche Teile des Motivs (Schlüsselkopf, Bart, Zylinder, Fahrzeug, Gerät) sind angeschnitten.
4 Passung: Das Motiv passt nicht zum Kartentitel oder Text der Karte.
5 Text im Bild: Im Bild stehen Buchstaben, Ziffern, Logos, Markenzeichen oder Wasserzeichen.
6 Erzeugungsfehler: verformte oder verschmolzene Teile, Schlüssel ohne Bart, unmögliche Mechanik, verzerrte Hände.
7 Verzerrung: Das Bild ist gestaucht oder gedehnt.
8 Lesbarkeit: Text über einem Bild ist schlecht lesbar.
9 Symbolbild: In einem Kaufweg (Bild neben Preis, Auswahl zur Bestellung oder Warenkorbknopf) fehlt unter einem generierten Produktbild die Zeile „Symbolbild“.
10 Schärfe: Das Bild wirkt für seine Darstellungsgröße deutlich unscharf oder verpixelt.
${BEKANNT}
Melde nur, was du im Ausschnitt wirklich siehst, mit genauer Beschreibung (wo im Bild, was), und gib die Nummer des Ausschnitts aus der Stapelliste an. Wenn alles in Ordnung ist, gib eine leere Liste zurück.`

const RANG = { blocker: 0, mittel: 1, gering: 2 }
const GRENZE = 3

const ergebnis = await pipeline(
  args.stapel,
  (st) => agent(`${GRUND}

Stapelliste: ${st.liste} (${st.namen.length} Ausschnitte)`,
    { label: `sichten:${st.nr}`, phase: 'Sichten', schema: BEFUNDE, model: 'haiku' }),
  (r, st) => {
    const roh = r?.befunde ?? []
    const alle = roh
      .map((b) => { const name = st.namen[Math.round(b.nr) - 1]; return name ? { ...b, name } : null })
      .filter(Boolean)
      .sort((a, b) => RANG[a.schwere] - RANG[b.schwere])
    if (roh.length > alle.length) log(`Stapel ${st.nr}: ${roh.length - alle.length} Befunde mit ungültiger Nummer verworfen`)
    if ((r?.gesehen ?? 0) < st.namen.length) log(`Stapel ${st.nr}: nur ${r?.gesehen ?? 0} von ${st.namen.length} Ausschnitten gelesen`)
    const zuPruefen = alle.slice(0, GRENZE)
    if (alle.length > GRENZE) log(`Stapel ${st.nr}: ${alle.length - GRENZE} weitere Befunde ohne Gegenprüfung (Grenze ${GRENZE} je Stapel), im Ergebnis unter ungeprueft`)
    return parallel(zuPruefen.map((b) => () => {
      const [datei, geraet, seite] = b.name.replace(/\.jpg$/, '').split('__')
      return agent(`Gegenprüfung eines Befunds aus der Sichtprüfung der Live-Website www.schluesselmacher24.de (Schlüsseldienst und Schließtechnik in Wetzlar, Livegang 14). Du arbeitest nur lesend: nichts ändern, nichts committen, keine Netzabrufe.
Versuche ernsthaft, den Befund zu widerlegen. Lies selbst mit Read: den Ausschnitt /tmp/sm24-lg14/bilder/${b.name}; seine Angaben (Seite, Kartentitel, Alt-Text, Darstellungsgröße, Einpassung) unter Nummer ${b.nr} in ${st.liste}; bei Bedarf das ganze Seitenfoto /tmp/sm24-lg14/seiten/${seite}__${geraet}.jpg und das Originalbild im Repository (Glob: /home/user/schluesselmacher24/src/bilder/**/${datei}.webp); bei Fragen zur Darstellung den Bildrahmen /home/user/schluesselmacher24/src/components/ui/bildrahmen.tsx und die Seiten unter /home/user/schluesselmacher24/src/app/(site)/.
${BEKANNT}
Bestätige nur, was du selbst siehst und was Besucher wirklich stört oder täuscht. Im Zweifel: nicht bestätigt. Gib die Ursache an: im Bild selbst (dann hilft nur ein anderes Bild) oder in der Darstellung (Code, Rahmen, Zuschnitt), und einen knappen Vorschlag.
Befund (Gerät ${geraet}): ${b.art} · ${b.schwere} · ${b.beschreibung}`,
        { label: `gegen:${datei.replace('sm24-', '').slice(0, 24)}:${geraet}`, phase: 'Gegenprüfen', schema: URTEIL, model: 'opus' })
        .then((u) => ({ ...b, datei, geraet, seite, urteil: u }))
    })).then((liste) => ({ stapel: st.nr, gesehen: r?.gesehen ?? 0, anzahl: st.namen.length, gemeldet: alle.length, ungeprueft: alle.slice(GRENZE), befunde: liste.filter(Boolean) }))
  },
)

const fertig = ergebnis.filter(Boolean)
const bestaetigt = fertig.flatMap((e) => e.befunde.filter((b) => b.urteil?.bestaetigt))
return { stapelFertig: fertig.length, gesehenGesamt: fertig.reduce((s, e) => s + e.gesehen, 0), ausschnitteGesamt: fertig.reduce((s, e) => s + e.anzahl, 0), gemeldetGesamt: fertig.reduce((s, e) => s + e.gemeldet, 0), bestaetigt, ergebnis: fertig }
