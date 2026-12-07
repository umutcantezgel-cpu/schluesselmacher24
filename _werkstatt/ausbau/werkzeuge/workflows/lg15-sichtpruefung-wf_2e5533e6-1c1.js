export const meta = {
  name: 'lg15-sichtpruefung',
  description: 'Livegang 15: 86 Ausschnitte der Bildstellen auf der Produktion sichten (Haiku je Stapel), Verdachtsfälle von Opus gegenprüfen',
  phases: [
    { title: 'Sichten', detail: 'drei Stapel, je ein Haiku' },
    { title: 'Gegenprüfen', detail: 'bis zu zwei Verdachtsfälle je Stapel', model: 'opus' },
  ],
}

const ORDNER = args.ordner
const STAPEL = args.stapel // [{ liste: Pfad der Textliste, anzahl }]

const VERDACHT = {
  type: 'object',
  properties: {
    gesichtet: { type: 'integer', description: 'Zahl der Bilddateien, die du wirklich mit Read geöffnet hast' },
    verdacht: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          datei: { type: 'string' },
          id: { type: 'string' },
          seite: { type: 'string' },
          geraet: { type: 'string' },
          befund: { type: 'string' },
          schwere: { type: 'string', enum: ['hoch', 'mittel', 'niedrig'] },
        },
        required: ['datei', 'id', 'seite', 'geraet', 'befund', 'schwere'],
      },
    },
  },
  required: ['gesichtet', 'verdacht'],
}

const URTEIL = {
  type: 'object',
  properties: {
    echt: { type: 'boolean' },
    ursache: { type: 'string', enum: ['bild', 'zuschnitt', 'layout', 'aufnahme', 'keine'] },
    begruendung: { type: 'string' },
    vorschlag: { type: 'string' },
  },
  required: ['echt', 'ursache', 'begruendung', 'vorschlag'],
}

const ANLEITUNG = `Du sichtest Ausschnitte von Bildstellen der Produktion schluesselmacher24.de (Livegang 15, Stand 1dcdf4d),
aufgenommen mit Playwright bei 1440 px (desktop) und 390 px (mobil), Gerätepixel 1, JPEG. Prüfe je Ausschnitt:
1. Bild geladen und scharf: kein leerer Rahmen, kein grauer Platzhalter, keine verpixelte Vorschau.
2. Motiv passt: vergleiche mit dem Motiv aus dem Register (Alt-Text) und der Seite.
3. Im Bild selbst keine lesbare Schrift, keine Ziffern, Logos, Marken, Wasserzeichen. Texte der Seite neben oder unter
   dem Bild (Titel, Preise, Beschriftungen der Karte) zählen nicht.
4. Zuschnitt: Hauptmotiv nicht abgeschnitten (etwa ein Schlüssel nur zur Hälfte), nichts verzerrt.
5. Bei K19, K20, K21: Die Zeile „Symbolbild“ ist unter dem Bild sichtbar.
6. Nichts überlagert das Bild.
Bekannte Aufnahmeeffekte, KEIN Fund: feste Aktionsleiste am unteren Rand mobiler Ausschnitte; JPEG-Kompression; der
Ausschnitt endet am Rand der Karte oder des Rahmens; Text der Karte unter dem Bild; weißer Hintergrund bei Freistellern
(K-Bilder sind Freisteller auf Weiß); ein (i)-Knopf in der Kartenecke.
Melde nur echte Auffälligkeiten. Schwere: hoch = falsches, kaputtes oder fehlendes Bild, sichtbare Schrift oder Marke im
Bild; mittel = deutlich schlechter Zuschnitt oder Überlagerung; niedrig = Kleinigkeit. Antworte auf Deutsch.
Nur lesen: nichts ändern, keine Netzaufrufe.`

phase('Sichten')
const ergebnisse = await pipeline(
  STAPEL.map((s, i) => ({ s, i })),
  ({ s, i }) => agent(`${ANLEITUNG}

Deine Liste: Lies zuerst die Textdatei ${s.liste} mit Read. Jede Zeile nach der Kopfzeile nennt
Datei | Bild-ID | Seite | Gerät | Motiv laut Register. Es sind ${s.anzahl} Bilddateien. Öffne JEDE davon mit Read,
alle, keine Stichprobe, und gib in "gesichtet" die Zahl der wirklich geöffneten Bilder an.`,
    { label: `sichten:${i + 1}`, phase: 'Sichten', schema: VERDACHT, model: 'haiku' }),
  (r, { s, i }) => {
    const rang = { hoch: 0, mittel: 1, niedrig: 2 }
    const alle = [...(r?.verdacht ?? [])].sort((a, b) => rang[a.schwere] - rang[b.schwere])
    const pruefen = alle.slice(0, 2)
    if (alle.length > 2) log(`Stapel ${i + 1}: ${alle.length - 2} weitere Verdachtsfälle ohne Gegenprüfung: ${alle.slice(2).map((v) => `${v.id} ${v.geraet}: ${v.befund}`).join(' | ')}`)
    if ((r?.gesichtet ?? 0) < s.anzahl) log(`Stapel ${i + 1}: nur ${r?.gesichtet ?? 0} von ${s.anzahl} Dateien gesichtet`)
    return parallel(pruefen.map((v, j) => () => agent(`Gegenprüfung einer Sichtprüfung (Livegang 15, schluesselmacher24.de, Produktion).
Ein Sichter meldet zum Ausschnitt ${v.datei} (Bild-ID ${v.id}, Seite ${v.seite}, Gerät ${v.geraet}):
„${v.befund}“ (Schwere laut Sichter: ${v.schwere}).

Versuche den Verdacht zu WIDERLEGEN. Öffne den Ausschnitt mit Read, dazu die Ganzseitenaufnahme derselben Seite im Ordner
${ORDNER} (Dateiname <seite>-<geraet>.jpg, z. B. start-desktop.jpg für /, autoschluessel_marken-mobil.jpg für
/autoschluessel/marken) und, wenn das Bild selbst fraglich ist, den Master unter /home/user/schluesselmacher24/src/bilder/
(Datei mit sm24-${v.id.toLowerCase()}- im Namen; Pfad und Alt-Text in /home/user/schluesselmacher24/src/bilder/register.ts).
Bekannte Aufnahmeeffekte, die kein Fehler sind: feste Aktionsleiste unten bei mobilen Ausschnitten, JPEG-Kompression,
Ausschnitt endet am Kartenrand, Freisteller auf Weiß.
Im Zweifel echt=false. echt=true nur, wenn der Fehler auf der echten Seite für Besucher sichtbar wäre; nenne dann die Ursache
(bild = Motiv selbst, zuschnitt = Seitenverhältnis oder object-fit, layout = Seite) und einen knappen Vorschlag.
Nur lesen: nichts ändern, keine Netzaufrufe. Antworte auf Deutsch.`,
      { label: `gegen:${i + 1}.${j + 1}:${v.id}-${v.geraet}`, phase: 'Gegenprüfen', schema: URTEIL, model: 'opus' })
      .then((u) => ({ ...v, urteil: u }))))
      .then((us) => ({ stapel: i + 1, dateien: s.anzahl, gesichtet: r?.gesichtet ?? 0, verdacht: alle, geprueft: us.filter(Boolean) }))
  },
)
return ergebnisse.filter(Boolean)
