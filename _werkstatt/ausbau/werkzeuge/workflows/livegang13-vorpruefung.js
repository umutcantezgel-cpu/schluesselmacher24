export const meta = {
  name: 'livegang13-vorpruefung',
  description: 'Diff origin/main..HEAD vor dem Livegang auf G9, rote Linien und Laufzeitrisiken prüfen, Blocker gegenprüfen',
  phases: [
    { title: 'Prüfen', detail: 'fünf Blickwinkel auf den Unterschied zu main', model: 'haiku' },
    { title: 'Gegenprüfen', detail: 'jeder Blocker wird unabhängig widerlegt oder bestätigt', model: 'haiku' },
  ],
}

const GEMEINSAM = `Arbeitsverzeichnis: /home/user/schluesselmacher24 (Next.js 16 + Payload, deutschsprachige Website eines Schlüsseldienstes).
Aufgabe: Der Stand HEAD soll gleich als Fast-Forward auf main (Produktion) gehen. Untersuche NUR den Unterschied \`git diff origin/main..HEAD\` (Ordner _werkstatt/ ignorieren, das sind Arbeitsnotizen). Der Unterschied ist ein Redesign: erlaubt sind Änderungen an Aussehen (Klassen, Layout, Bausteine, Vorlagen), NICHT an Inhalten, die der Inhaber freigeben muss.
Strikt nur lesen: keine Datei ändern, nichts committen, keine Builds, keine Server, keine Netzabrufe. Nutze git diff/git show/grep/Dateien lesen.
Melde nur Befunde mit Beleg (Datei, Zeile, zitierter Diff-Ausschnitt alt → neu). Schweregrad: "blocker" = würde eine Grenze verletzen oder die Produktion brechen; "warnung" = sollte vor dem Livegang jemand ansehen; "info" = harmlos. Wenn nichts zu finden ist, gib eine leere Liste zurück. Erfinde nichts; im Zweifel "warnung" statt "blocker".`

const SCHEMA = {
  type: 'object',
  properties: {
    befunde: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          schwere: { type: 'string', enum: ['blocker', 'warnung', 'info'] },
          datei: { type: 'string' },
          zeile: { type: 'string' },
          aussage: { type: 'string' },
          beleg: { type: 'string' },
        },
        required: ['schwere', 'datei', 'aussage', 'beleg'],
      },
    },
    geprueft: { type: 'string', description: 'Was genau wurde durchgesehen (Pfade, Befehle)' },
  },
  required: ['befunde', 'geprueft'],
}

const URTEIL = {
  type: 'object',
  properties: {
    bestaetigt: { type: 'boolean' },
    begruendung: { type: 'string' },
    beleg: { type: 'string' },
  },
  required: ['bestaetigt', 'begruendung'],
}

const BLICKE = [
  { key: 'preise', prompt: `${GEMEINSAM}
Blickwinkel PREISE (Grenze G9: Preise ohne Inhaber unantastbar). Suche jede Änderung an Beträgen, Staffelpreisen, Anzahlungen, Versandkosten, Mindestmengen, Rabatten, Mehrwertsteuer, Preisberechnung oder Preisdaten. Startpunkte: git diff origin/main..HEAD --stat -- src content scripts; dann gezielt content/*.json, src/lib/data, src/lib/shop, src/lib/preise*, Rechner, Konfiguratoren, Kaufbox, Warenkorb, Kasse, Bestellformular. Reine Klassenänderungen an Preisanzeigen sind erlaubt (z. B. tabular-nums, Schriftgröße). Melde jede Zahl- oder Logikänderung an Preisen.` },
  { key: 'recht', prompt: `${GEMEINSAM}
Blickwinkel RECHTSTEXTE, FIRMENDATEN, EINWILLIGUNG, FRISTEN (G9, R10). Prüfe, ob sich Wortlaut von Impressum, AGB, Datenschutz, Widerruf, Cookie-Einstellungen, Einwilligungshinweisen, Fristen (z. B. 14 Tage), Firmendaten (Name, Inhaber, Adresse, Telefon, E-Mail, USt-IdNr.) geändert hat oder ob sich Einwilligungsverhalten geändert hat (Cookie-Banner-Logik, was ohne Einwilligung lädt, Tracking, eingebettete Dienste). Startpunkte: src/app/(site)/rechtliches, src/app/(site)/impressum*, src/components/consent*, src/components/*cookie*, src/lib/rechtliches*, content/*.json, src/lib/erreichbarkeit.ts, src/components/seo/json-ld.tsx. Erlaubt sind reine Klassen-/Layoutänderungen. Melde jede Textänderung an diesen Stellen mit Zitat.` },
  { key: 'wege', prompt: `${GEMEINSAM}
Blickwinkel BESTELL- UND ANFRAGEWEGE, ZAHLUNG, R13. Für Warenkorb und Kasse war nur Aussehen erlaubt. Prüfe im Diff: Änderungen an Logik von Warenkorb, Kasse, Zahlung (Stripe), Bestellanlage, Formularversand, Pflichtfeldern, Uploads, E-Mail-Versand, Server-Aktionen und API-Routen (src/app/api, src/app/(site)/kasse, src/app/(site)/warenkorb, src/lib/store, src/lib/bestellung*, src/components/shop, src/components/anfrage*, src/components/fahrzeug-anfrage). Prüfe außerdem R13: Der Hinweis auf den Berechtigungsnachweis (Eigentum/Berechtigung nachweisen, z. B. Komponente mit "Nachweis") muss auf allen Schlüsselwegen erhalten bleiben (Autoschlüssel, Schlüssel nach Code, nach Vorlage, einschicken, Zylinder). Suche, ob auf main vorhandene Nachweis-Hinweise im Diff entfernt wurden (grep -n "Nachweis" im entfernten Teil des Diffs).` },
  { key: 'linien', prompt: `${GEMEINSAM}
Blickwinkel ROTE LINIEN. R4 nichts erfinden (neue Behauptungen ohne Beleg wie "zertifiziert", "Testsieger", "Marktführer", Zahlen zu Kunden/Jahren), R5 keine Bewertungen/Sterne/Siegel/Medienlogos, R8 Strukturdaten (JSON-LD) nur für Sichtbares, R9 Erreichbarkeit nur im Wortlaut aus content/settings.json (Abschnitt reachability: "24 Stunden erreichbar", "Notdienst rund um die Uhr", "Werkstatt und persönliche Beratung nach Terminvereinbarung"), kein 24-Stunden-Laden, R12 keine Matrix-Bezüge, Herstellermarken nur sachlich, R7 keine KI-Täuschung. Suche im HINZUGEFÜGTEN Teil des Diffs (Zeilen mit +) nach neuen sichtbaren Texten in src/ und content/ (deutsche Sätze in JSX/Strings) und prüfe sie gegen diese Linien. Startpunkt: git diff origin/main..HEAD -- src content | grep '^+' | grep -v '^+++' und dann gezielt lesen.` },
  { key: 'laufzeit', prompt: `${GEMEINSAM}
Blickwinkel LAUFZEIT UND AUSLIEFERUNG. Prüfe: next.config.ts (Bilder: formats/qualities; jede verwendete quality muss in der Liste stehen), proxy/middleware, robots/sitemap/metadata/canonical/noindex-Logik (im Schaufenster-Modus muss noindex bleiben, scripts/schaufenster.json), entfernte oder umbenannte Routen (Seiten, die auf main existieren und auf HEAD fehlen: git diff --name-status origin/main..HEAD -- 'src/app/**/page.tsx' mit Status D oder R), Weiterleitungen, Umgebungsvariablen, Server-/Client-Grenzen ('use client' in Dateien, die Server-Funktionen importieren), Payload-Konfiguration und Hooks (src/payload), Build-Skript scripts/build.mjs, package.json Abhängigkeiten. Melde alles, was die Produktion bei Vercel mit Datenbank brechen oder Seiten verschwinden lassen könnte.` },
]

const ergebnisse = await pipeline(
  BLICKE,
  (b) => agent(b.prompt, { label: `pruefen:${b.key}`, phase: 'Prüfen', schema: SCHEMA, model: 'haiku' }).then((r) => ({ key: b.key, ...(r || { befunde: [], geprueft: 'Agent ohne Ergebnis' }) })),
  (r) => {
    const blocker = (r.befunde || []).filter((f) => f.schwere === 'blocker').slice(0, 2)
    if ((r.befunde || []).filter((f) => f.schwere === 'blocker').length > 2) log(`${r.key}: mehr als zwei Blocker, nur die ersten zwei werden gegengeprüft`)
    return parallel(blocker.map((f) => () =>
      agent(`${GEMEINSAM}
Gegenprüfung eines gemeldeten Blockers. Versuche ihn zu WIDERLEGEN. Lies die genannte Stelle selbst (git diff origin/main..HEAD -- <datei>, git show origin/main:<datei>). Bestätige nur, wenn der Diff wirklich eine verbotene Änderung oder einen Produktionsfehler zeigt. Reine Klassen-/Layoutänderungen sind erlaubt. Im Zweifel bestaetigt=false mit Begründung.
Befund (${r.key}): ${f.aussage}
Datei: ${f.datei} ${f.zeile || ''}
Beleg des Finders: ${f.beleg}`, { label: `gegen:${r.key}:${f.datei}`, phase: 'Gegenprüfen', schema: URTEIL, model: 'haiku' })
        .then((u) => ({ ...f, urteil: u }))
    )).then((geprueft) => ({ ...r, blockerGeprueft: geprueft.filter(Boolean) }))
  },
)

return ergebnisse.filter(Boolean)
