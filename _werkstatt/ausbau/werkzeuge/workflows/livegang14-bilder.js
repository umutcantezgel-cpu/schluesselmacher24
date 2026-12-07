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
          pfad: { type: 'string', description: 'Pfad des Ausschnitts' },
          art: { type: 'string', description: 'Nummer und Name der Prüffrage, z. B. „3 Beschnitt“' },
          beschreibung: { type: 'string' },
          schwere: { type: 'string', enum: ['blocker', 'mittel', 'gering'] },
        },
        required: ['pfad', 'art', 'beschreibung', 'schwere'],
      },
    },
    gesehen: { type: 'number', description: 'Zahl der tatsächlich gelesenen Ausschnitte' },
  },
  required: ['befunde', 'gesehen'],
}

const URTEIL = {
  type: 'object',
  properties: {
    bestaetigt: { type: 'boolean' },
    schwere: { type: 'string', enum: ['blocker', 'mittel', 'gering', 'kein'] },
    ursache: { type: 'string', enum: ['bild', 'darstellung', 'unklar', 'keine'], description: 'bild = liegt im Bild selbst (Bild tauschen); darstellung = liegt am Code oder Rahmen' },
    begruendung: { type: 'string' },
    vorschlag: { type: 'string' },
  },
  required: ['bestaetigt', 'schwere', 'ursache', 'begruendung'],
}

const GRUND = `Du sichtest Bildausschnitte der Live-Website www.schluesselmacher24.de (Schlüsseldienst und Schließtechnik in Wetzlar: Autoschlüssel, Schließzylinder, Schließanlagen, elektronischer Zutritt, Sicherheitstechnik). Die Bilder sind generierte Symbolbilder. Jeder Ausschnitt zeigt ein Bild mit seiner Karte oder seinem Abschnitt, aufgenommen bei 1440 px Fensterbreite (desktop) oder 390 px (mobil). Lies jede Datei mit dem Read-Werkzeug als Bild. Du arbeitest nur lesend: nichts ändern, nichts committen, keine Netzabrufe.
Prüffragen je Ausschnitt:
1 Fehlt: Bild fehlt, ist leer oder kaputt.
2 Kasten: Ein Produktbild auf getönter Fläche zeigt einen sichtbaren weißen Kasten oder eine harte helle Kante um das Motiv.
3 Beschnitt: Wesentliche Teile des Motivs (Schlüsselkopf, Bart, Zylinder, Fahrzeug, Gerät) sind angeschnitten.
4 Passung: Das Motiv passt nicht zum Titel oder Text der Karte (Titel steht bei jedem Ausschnitt dabei).
5 Text im Bild: Im Bild stehen Buchstaben, Ziffern, Logos, Markenzeichen oder Wasserzeichen.
6 Erzeugungsfehler: verformte oder verschmolzene Teile, Schlüssel ohne Bart, unmögliche Mechanik, verzerrte Hände.
7 Verzerrung: Das Bild ist gestaucht oder gedehnt.
8 Lesbarkeit: Text über einem Bild ist schlecht lesbar.
9 Symbolbild: In einem Kaufweg (Bild neben Preis, Auswahl zur Bestellung oder Warenkorbknopf) fehlt unter einem generierten Produktbild die Zeile „Symbolbild“.
10 Schärfe: Das Bild wirkt für seine Darstellungsgröße deutlich unscharf oder verpixelt.
Bekannt und gewollt, kein Befund: graue Flächen mit durchgestrichenem Bildsymbol sind Platzhalter für noch fehlende Bilder; im Bild steht kein KI-Hinweis (der steht im Fuß); Produktbilder stehen ohne eigenen Rahmen auf der getönten Fläche; das Telefon zeigt im Kopf einen Ausschnitt des Desktop-Bildes; Kacheln auf der Startseite und Kategorie-Kacheln sind kein Kaufweg; ein Ausschnitt kann Nachbarkarten anschneiden.
Melde nur, was du im Ausschnitt wirklich siehst, mit genauer Beschreibung (wo im Bild, was). Wenn alles in Ordnung ist, gib eine leere Liste zurück.`

const RANG = { blocker: 0, mittel: 1, gering: 2 }
const GRENZE = 3
const seitenFoto = (route, geraet) => `/tmp/sm24-lg14/seiten/${route === '/' ? 'start' : route.slice(1).replace(/[/?=&]/g, '_')}__${geraet}.jpg`

const ergebnis = await pipeline(
  args.stapel,
  (stapel, _o, i) => agent(`${GRUND}

Ausschnitte in diesem Stapel (${stapel.length}):
${stapel.map((x, n) => `${n + 1}. ${x.pfad} · Gerät ${x.geraet} · Seite ${x.route} · Kartentitel „${x.kontext}“ · Alt-Text „${x.alt}“ · dargestellt ${x.dargestellt} px · Einpassung ${x.einpassen}${x.zeile ? ` · Zeile darunter „${x.zeile}“` : ''}`).join('\n')}`,
    { label: `sichten:${i + 1}`, phase: 'Sichten', schema: BEFUNDE, model: 'haiku' }),
  (r, stapel, i) => {
    const alle = (r?.befunde ?? []).slice().sort((a, b) => RANG[a.schwere] - RANG[b.schwere])
    const zuPruefen = alle.slice(0, GRENZE)
    if (alle.length > GRENZE) log(`Stapel ${i + 1}: ${alle.length - GRENZE} weitere Befunde ohne Gegenprüfung (Grenze ${GRENZE} je Stapel), im Ergebnis unter ungeprueft`)
    return parallel(zuPruefen.map((b) => () => {
      const x = stapel.find((s) => s.pfad === b.pfad) ?? stapel[0]
      return agent(`Gegenprüfung eines Befunds aus der Sichtprüfung der Live-Website www.schluesselmacher24.de (Livegang 14). Du arbeitest nur lesend.
Versuche ernsthaft, den Befund zu widerlegen. Lies selbst: den Ausschnitt ${b.pfad}; bei Bedarf das ganze Seitenfoto ${seitenFoto(x.route, x.geraet)} und das Originalbild im Repository (Glob: /home/user/schluesselmacher24/src/bilder/**/${x.datei}.webp); bei Fragen zur Darstellung den Bildrahmen /home/user/schluesselmacher24/src/components/ui/bildrahmen.tsx und die Seite unter /home/user/schluesselmacher24/src/app/(site)/.
Bekannt und gewollt: Platzhalter mit durchgestrichenem Bildsymbol für fehlende Bilder; kein KI-Hinweis im Bild (der steht im Fuß); Produktbilder ohne eigenen Rahmen auf getönter Fläche (mix-blend-multiply); mobil zeigt der Kopf einen Ausschnitt des Desktop-Bildes; Startseiten- und Kategorie-Kacheln sind kein Kaufweg.
Bestätige nur, was du selbst siehst und was Besucher wirklich stört oder täuscht. Im Zweifel: nicht bestätigt. Gib die Ursache an: im Bild selbst (dann hilft nur ein anderes Bild) oder in der Darstellung (Code, Rahmen, Zuschnitt).
Kontext: Seite ${x.route}, Gerät ${x.geraet}, Kartentitel „${x.kontext}“, Alt-Text „${x.alt}“, dargestellt ${x.dargestellt} px, Einpassung ${x.einpassen}.
Befund: ${JSON.stringify(b)}`,
        { label: `gegen:${x.datei.replace('sm24-', '').slice(0, 22)}:${x.geraet}`, phase: 'Gegenprüfen', schema: URTEIL, model: 'opus' })
        .then((u) => ({ ...b, datei: x.datei, route: x.route, geraet: x.geraet, urteil: u }))
    })).then((liste) => ({ stapel: i + 1, gesehen: r?.gesehen ?? 0, anzahl: stapel.length, gemeldet: alle.length, ungeprueft: alle.slice(GRENZE), befunde: liste.filter(Boolean) }))
  },
)

const fertig = ergebnis.filter(Boolean)
const bestaetigt = fertig.flatMap((e) => e.befunde.filter((b) => b.urteil?.bestaetigt))
return { gesehenGesamt: fertig.reduce((s, e) => s + e.gesehen, 0), ausschnitteGesamt: fertig.reduce((s, e) => s + e.anzahl, 0), bestaetigt, ergebnis: fertig }
