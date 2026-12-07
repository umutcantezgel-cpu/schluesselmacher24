export const meta = {
  name: 'bp-stellen-2-review',
  description: 'Gegenprüfung BP-STELLEN-2: drei Prüfer je Blickwinkel, Jury verifiziert jeden Fund',
  phases: [
    { title: 'Prüfen', detail: 'drei Blickwinkel: Korrektheit, Vorgaben, Zugänglichkeit und Layout', model: 'haiku' },
    { title: 'Jury', detail: 'jeden Fund widerlegen oder bestätigen', model: 'opus' },
  ],
}

const REPO = '/home/user/schluesselmacher24'
const DIFF = '/tmp/claude-0/-home-user-schluesselmacher24/8c04a1e9-f760-5d39-bc57-502ed2caee90/scratchpad/bp-stellen-2.diff'

const KONTEXT = `Repository: ${REPO} (Next.js 16 App Router, React, Tailwind; Projektsprache Deutsch).
Die zu prüfende Änderung steht als Diff in ${DIFF} (lies ihn vollständig). Paket BP-STELLEN-2 baut schon gelieferte,
generierte Bilder an Bildstellen ein, die bisher leer waren:
1) /service-und-termin/vor-ort: Bildrahmen der Stelle vor-ort-montage zeigt ohne Foto des Inhabers jetzt B04 (16:9), mit Foto wie bisher 4:3.
2) Fehleransicht (404, Fehlergrenze error.tsx ist 'use client'): FEHLER_BILD = DE-09 (4:3), solange DE-09 nicht im Register steht B05 (16:9).
3) /tutorials/[slug]: PageHeader bekommt das Vorschaubild aus TUTORIAL_BILD (src/lib/ratgeber-bilder.ts) in 16:9, wie /ratgeber/[slug].
4) Tutorial-Schritte (src/components/tutorial/tutorial-inhalt.tsx): Schemata und Messhilfen (Generatoren schliessplan, zylinder-mass) wieder als Funktionszeichnung über ImagePlaceholder; Beispielfotos bleiben ruhiger Platzhalter im Bildrahmen.
5) Konfigurator /gleichschliessende-zylinder/konfigurator: Bauform-Karten (OptionCard, bildLage oben) zeigen K19 bis K21 mit der Zeile „Symbolbild“; die Bilddaten löst der Server auf (form-bilder.ts über registerbildDaten in src/components/ui/bildstelle-register.ts), damit das Bildregister nicht ins Client-Bündel gelangt.
Wichtige Quellen: src/components/ui/bildrahmen.tsx (Vorrang Foto > Register-ID > ruhiger Platzhalter), src/components/ui/image-placeholder.tsx,
src/lib/visual/motiv.ts, src/components/forms/option-card.tsx, src/components/layout/page-header.tsx, src/bilder/register.ts,
_werkstatt/redesign-paket-2026-12/09-LEISTUNGSSEITEN.md (Abschnitte 3.13, 3.14, 3.16), _werkstatt/redesign-paket-2026-12/12-SORTIMENT-UND-BILDMATRIX.md (Nr. 15, 24, 28, 30, Abschnitt 5.2),
_werkstatt/ausbau/ENTSCHEIDUNGEN.md (A-092-33, A-092-41, A-095, A-097; LG14-1 zu „Symbolbild“ im Kaufweg), content/tutorials.json.
Du änderst KEINE Datei und führst keine Builds aus; nur lesen (Read, Grep, Glob, Bash nur für cat/grep/sed/git show).
Melde nur echte, belegbare Probleme, die diese Änderung einführt oder verschlimmert, mit Datei und Zeile. Keine Stilfragen,
keine Vorschläge ohne Fehler. Leere Liste, wenn du nichts Belegbares findest.`

const LINSEN = [
  { key: 'korrektheit', titel: 'Korrektheit und Rückschritte', text: 'Prüfe Korrektheit: Server- und Client-Grenzen (Register oder Server-Hilfe in einer Datei mit \'use client\' oder in deren Importkette), Next-Seitenexporte, Typen, Randfälle (DE-09 wird später geliefert; Foto des Inhabers an vor-ort-montage; Tutorial ohne Eintrag in TUTORIAL_BILD; Schritt mit Foto; Bauform ohne Bild), bestehende Tests oder Prüfungen, die alte Verhalten festschreiben (suche in *.test.ts(x) nach den geänderten Dateien, nach DE-09, vor-ort-montage, Bildrahmen, ImagePlaceholder, BAUFORM_BILD), doppelte Bild-IDs auf einer Seite (z. B. dasselbe Bild in Kopf und Inhalt).' },
  { key: 'vorgaben', titel: 'Vorgaben und Entscheidungen', text: 'Prüfe die Änderung gegen die Paketdokumente und Entscheidungen: Darf B04 dort stehen (Dokument 12 Nr. 24, A-092-33)? Darf B05 auf der Fehlerseite stehen, solange DE-09 fehlt (Dokument 09, 3.16; T11 des Fusionslaufs in _werkstatt/redesign-paket-2026-12/fusion/CODE-FUSIONSLAUF.md)? Zeigt jeder Tutorial-Kopf laut Dokument 09, 3.14 sein Vorschaubild, und welche Tutorials sind veröffentlicht? Verlangt A-092-41 Funktionszeichnungen für Schemata und Messhilfen, und sind die gewählten Generatoren (schliessplan haupt, generalhaupt, gleichschliessung; zylinder-mass) inhaltlich zum Schritttext passend? Steht im Kaufweg unter Produkt-Symbolbildern „Symbolbild“ (LG14-1, A-095)? Bleiben Echtfoto-Stellen (G-45, E01 bis E08) unberührt?' },
  { key: 'zugang', titel: 'Zugänglichkeit und Layout', text: 'Prüfe Zugänglichkeit und Darstellung: Alternativtexte (dekorativ vs. informativ), aria-hidden, Fokus und Bedienung der OptionCard mit Bild oben in einem Raster md:grid-cols-3, Lesbarkeit der Zeichnungen in den Tutorial-Schritten (SCHRITT_BILD_KLASSE, schmale Fassung, mindestens 14 px Schrift laut src/components/tutorial/schritt-bild.ts), Seitenverhältnis-Wechsel (16:9 vs. 4:3) ohne Layoutsprung, sizes-Angaben passend zur Anzeigebreite, mix-blend-multiply auf getöntem Grund (bg-accent-soft bei gewählter Karte), LCP-Bild im Kopf der Tutorial-Seiten (wie handhabt PageHeader lcp?).' },
]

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
          zeile: { type: 'integer' },
          beleg: { type: 'string', description: 'konkreter Beleg: Codezeile, Dokumentstelle, Szenario' },
          schwere: { type: 'string', enum: ['hoch', 'mittel', 'gering'] },
          vorschlag: { type: 'string' },
        },
        required: ['titel', 'datei', 'beleg', 'schwere'],
      },
    },
  },
  required: ['funde'],
}

const URTEIL = {
  type: 'object',
  properties: {
    urteile: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          titel: { type: 'string' },
          echt: { type: 'boolean' },
          begruendung: { type: 'string' },
          korrektur: { type: 'string' },
        },
        required: ['titel', 'echt', 'begruendung'],
      },
    },
  },
  required: ['urteile'],
}

const ergebnis = await pipeline(
  LINSEN,
  (l) => agent(`${KONTEXT}\n\nDein Blickwinkel: ${l.titel}.\n${l.text}`, { label: `prüfen:${l.key}`, phase: 'Prüfen', schema: FUNDE, model: 'haiku' }),
  (r, l) => {
    const funde = (r && r.funde) || []
    if (funde.length === 0) return { linse: l.key, funde: [], urteile: [] }
    return agent(
      `${KONTEXT}\n\nEin Prüfer (Blickwinkel ${l.titel}) meldet die folgenden Funde. Prüfe JEDEN einzeln am Code und an den Dokumenten und versuche ihn zu widerlegen. Gilt als echt nur, was du selbst am Code bzw. Dokument belegt hast; im Zweifel echt=false. Gib je Fund ein Urteil mit demselben Titel; bei echt=true eine konkrete Korrektur.\n\nFunde:\n${JSON.stringify(funde, null, 1)}`,
      { label: `jury:${l.key}`, phase: 'Jury', schema: URTEIL, model: 'opus' },
    ).then((u) => ({ linse: l.key, funde, urteile: (u && u.urteile) || [] }))
  },
)
const alle = ergebnis.filter(Boolean)
log(`Funde: ${alle.reduce((n, x) => n + x.funde.length, 0)}, bestätigt: ${alle.reduce((n, x) => n + x.urteile.filter((u) => u.echt).length, 0)}`)
return alle