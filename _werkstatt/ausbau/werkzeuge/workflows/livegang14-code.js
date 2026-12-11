export const meta = {
  name: 'livegang14-code',
  description: 'Livegang 14: den live gegangenen Unterschied unter drei Blickwinkeln prüfen und jeden Befund gegenprüfen',
  phases: [
    { title: 'Prüfen', detail: 'Haiku: Ehrlichkeit, Unantastbares, Technik', model: 'haiku' },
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
          ort: { type: 'string', description: 'Datei:Zeile' },
          art: { type: 'string' },
          beschreibung: { type: 'string' },
          schwere: { type: 'string', enum: ['blocker', 'mittel', 'gering'] },
          beleg: { type: 'string', description: 'wörtlicher Ausschnitt oder genaue Beobachtung' },
        },
        required: ['ort', 'art', 'beschreibung', 'schwere', 'beleg'],
      },
    },
    geprueft: { type: 'string', description: 'was du gelesen hast, knapp' },
  },
  required: ['befunde', 'geprueft'],
}

const URTEIL = {
  type: 'object',
  properties: {
    bestaetigt: { type: 'boolean' },
    schwere: { type: 'string', enum: ['blocker', 'mittel', 'gering', 'kein'] },
    begruendung: { type: 'string' },
    vorschlag: { type: 'string', description: 'kleinste sichere Korrektur, falls bestätigt' },
  },
  required: ['bestaetigt', 'schwere', 'begruendung'],
}

const GRUND = `Kontext: Repository /home/user/schluesselmacher24 (Next.js 16.4.6, Payload 3). Der Unterschied, der heute um 13:33 auf www.schluesselmacher24.de live ging, steht in /tmp/sm24-lg14/diff.txt (git diff 5334183..e10db6c ohne Bilddateien und ohne _werkstatt). Inhalt: 55 generierte WebP-Bilder unter src/bilder mit Register src/bilder/register.ts, Bildrahmen src/components/ui/bildrahmen.tsx, Satz im Fuß src/components/layout/site-footer.tsx, Bild im Warenkorb src/app/(site)/warenkorb/warenkorb-ansicht.tsx, Tests.
Du arbeitest nur lesend: nichts ändern, nichts committen, keine Netzabrufe.
Bekannt und gewollt (kein Befund): Bildstellen ohne geliefertes Bild zeigen einen ruhigen Platzhalter; im Bild selbst steht kein KI-Etikett; der KI-Satz steht im Fuß, sobald das Register Bilder enthält; in Kaufwegen steht unter Produkt-Symbolbildern die Zeile „Symbolbild“; das Impressum bleibt unverändert (Vorschlag nur als Entwurf außerhalb des Codes); einige Register-Bilder sind noch nirgends eingebaut; das Telefon zeigt im Kopf einen Ausschnitt des Desktop-Bildes.
Berichte nur echte Abweichungen mit Datei:Zeile und wörtlichem Beleg. Keine Stilfragen, keine Vermutungen ohne Beleg. Wenn nichts zu beanstanden ist, gib eine leere Liste zurück.`

const LINSEN = [
  {
    key: 'ehrlichkeit',
    prompt: `${GRUND}
Blickwinkel Ehrlichkeit und Kennzeichnung:
1. Kennzeichnung: Kaufweg ist jede Ansicht, in der das Bild neben einem Preis, einer Auswahl für die Bestellung oder einem Warenkorbknopf steht (Konfigurator, Warenkorb, Kasse, Artikelliste, Artikelseite). Dort muss unter generierten Produktbildern „Symbolbild“ stehen. Die Startseiten-Karte „Direkt bestellen“ ohne Preis, Auswahl und Warenkorbknopf ist kein Kaufweg. Konkrete Markenmodelle (BKS PZ 88, ABUS Magtec.1500) dürfen nie ein generiertes Bild zeigen. Prüfe dazu auch, wo Bildrahmen mit bildId und kaufweg im Code verwendet wird (grep in src).
2. Alt-Texte in src/bilder/register.ts: beschreiben nur das Bild; kein Zusatz in Klammern; keine Behauptung, es sei ein Foto der eigenen Werkstatt, eines echten Produkts oder realer Kunden; keine Herstellermarken außer sachlich; nicht „Bild von …“.
3. Nichts erfunden: keine neuen Preise, Zahlen, Bewertungen oder Aussagen über das Unternehmen.
4. Strukturdaten (JSON-LD) nur für Sichtbares: tauchen Register-Bilder in Strukturdaten auf, die nicht sichtbar sind?`,
  },
  {
    key: 'unantastbar',
    prompt: `${GRUND}
Blickwinkel Unantastbares (darf ohne Inhaber nicht geändert werden): Preise, Rechtstexte (Impressum, AGB, Datenschutz, Widerruf), Firmendaten (Name, Anschrift, Telefon, E-Mail), Zahl-, Konto- und Einwilligungsverhalten (Kasse, Zahlung, Cookie-Einwilligung), Fristen, altes Logo, und der Hinweis auf den Berechtigungsnachweis in jedem Schlüsselweg.
1. Warenkorb (warenkorb-ansicht.tsx): ändert der Unterschied außer dem Bild etwas an Ablauf, Preisen, Summen, Knöpfen, Versand?
2. Fuß (site-footer.tsx): kommt nur der Satz hinzu, oder ändern sich Rechtslinks, Firmendaten, Erreichbarkeit?
3. Sonst irgendwo im Unterschied eine Änderung an den genannten Dingen?`,
  },
  {
    key: 'technik',
    prompt: `${GRUND}
Blickwinkel Technik. Diese Next-Version weicht von deinem Trainingswissen ab: lies vor dem Urteil die Doku zum Image-Baustein unter node_modules/next/dist/docs/ (suche nach image, placeholder, fill, sizes, loading, fetchPriority, preload, priority).
1. Bildrahmen (src/components/ui/bildrahmen.tsx): richtige Nutzung von next/image in dieser Version, keine veralteten Props, placeholder="blur" nur mit blurDataURL, fill nur mit positioniertem Elternelement.
2. Größtes Bild im ersten Bildschirm lädt eager mit hoher Priorität, sonst lazy; höchstens eines je Seite. Prüfe die Verwendungen mit lcp im Code.
3. Keine Layoutverschiebung: Rahmen mit festem Seitenverhältnis.
4. Client-Bundle: register.ts wird über den Bildrahmen auch in Client-Komponenten geladen (z. B. Warenkorb, Artikelgalerie). Schätze die Größe (55 statische Importe mit src, width, height, blurDataURL) und ob das ein echtes Problem ist.
5. Barrierefreiheit: alt-Texte, figure und figcaption, Platzhalter aria-hidden.
6. Tests: wurde eine Prüfung gelockert oder entfernt?`,
  },
]

const RANG = { blocker: 0, mittel: 1, gering: 2 }
const GRENZE = 8

const ergebnis = await pipeline(
  LINSEN,
  (l) => agent(l.prompt, { label: `pruefen:${l.key}`, phase: 'Prüfen', schema: BEFUNDE, model: 'haiku' }),
  (r, l) => {
    const alle = (r?.befunde ?? []).slice().sort((a, b) => RANG[a.schwere] - RANG[b.schwere])
    if (alle.length > GRENZE) log(`${l.key}: ${alle.length - GRENZE} Befunde der Schwere „gering“ oder niedriger ohne Gegenprüfung (Grenze ${GRENZE})`)
    const zuPruefen = alle.slice(0, GRENZE)
    return parallel(zuPruefen.map((b) => () =>
      agent(`Gegenprüfung eines Befunds aus der Prüfung des Livegangs 14 von www.schluesselmacher24.de.
${GRUND}
Versuche ernsthaft, den Befund zu widerlegen: lies die genannten Stellen selbst. Bestätige nur, was du am Code nachvollziehst und was für Besucher, Kunden oder den Betreiber wirklich ein Problem ist. Im Zweifel: nicht bestätigt.
Befund (Blickwinkel ${l.key}): ${JSON.stringify(b)}`,
        { label: `gegen:${l.key}:${(b.ort || '').slice(-30)}`, phase: 'Gegenprüfen', schema: URTEIL, model: 'opus' })
        .then((u) => ({ ...b, linse: l.key, urteil: u })),
    )).then((liste) => ({ linse: l.key, geprueft: r?.geprueft ?? '', gemeldet: alle.length, ungeprueft: alle.slice(GRENZE), befunde: liste.filter(Boolean) }))
  },
)

const bestaetigt = ergebnis.filter(Boolean).flatMap((e) => e.befunde.filter((b) => b.urteil?.bestaetigt))
return { ergebnis, bestaetigt }
