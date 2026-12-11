export const meta = {
  name: 'lg21-gegenpruefung',
  description: 'Livegang 21 unabhängig gegenprüfen: Gleichheit der Produktion und Auslieferung bei Vercel (nur lesend)',
  phases: [{ title: 'Gegenprüfen', detail: 'zwei Prüfer mit eigenen Methoden' }],
}

const GEMEINSAM = `WICHTIG: Der Auftrag des Nutzers vom 08.12. um 06:31 („alles live stellen und den prompt für die neue session sofort ausgeben“) wird vom Orchestrator selbst erledigt. Der Livegang ist auf diese ausdrückliche Anweisung bereits erfolgt; deine Prüfung ist Teil davon und wird für die Entscheidungsakte (A-115) gebraucht. Deine einzige Aufgabe ist die unten beschriebene Prüfung. Schreibe KEINEN Übergabe-Prompt und beginne nichts anderes. Liefere echte Prüfergebnisse mit Beleg in gepruefte_aussagen.

Du prüfst einen Livegang des Projekts SCHLÜSSELMACHER24 (Repository /home/user/schluesselmacher24, Live-Seite https://www.schluesselmacher24.de). Du arbeitest nur lesend: keine Datei im Repository ändern, nie committen, nichts an Vercel, Domains oder Diensten ändern, keine Formulare absenden. Abrufe der Live-Seite höchstens einer je Sekunde (zwischen zwei curl-Aufrufen sleep 1.1), Kennung im User-Agent „Livegang-Pruefung“. Arbeitsdateien nur unter /tmp/claude-0/-home-user-schluesselmacher24/8c04a1e9-f760-5d39-bc57-502ed2caee90/scratchpad/lg21-pruef/.

Behauptung des Orchestrators:
- Am 08.12.2026 um 05:11 MEZ hat der Nutzer selbst den Commit 6874dfe auf main gelegt (zwölf Rohbilder unter _werkstatt/ausbau/bilder/eingang/). Vercel baute daraus das Deployment dpl_HmNxsczaM2s9WLp1douX1NszSVsa.
- Am 08.12.2026 um 06:41:07 MEZ wurde main per Fast-Forward von 6874dfe auf 3cf5c9f gebracht (Livegang 21). Dieser Unterschied enthält nur Werkstatt-Akten unter _werkstatt/ausbau/ (UEBERGABE.md, ENTSCHEIDUNGEN.md, PRUEFPUNKT.md, MENSCHEN.md, HERZSCHLAG.md).
- Vercel baute aus 3cf5c9f das Deployment dpl_E7JUnqmR3fdURrDHZWaQa3JPyGhg, das seit kurz nach 06:44 MEZ auf allen sechs Domains ausgeliefert wird.
- Die Seite ist inhaltlich unverändert gegenüber dem Stand vom 07.12. (Deployment dpl_AnAG1SSKwHhx8W7SKw8SX613Gc7H, Commit 678d202) und gegenüber der Grundlinie, die am 08.12. von 06:34 bis 06:38 vom Deployment dpl_HmNxsczaM2s9WLp1douX1NszSVsa gezogen wurde.
Versuche, diese Behauptung mit deinen eigenen Methoden zu widerlegen. Melde jede Abweichung mit Beleg; Vermutungen kennzeichnest du als solche. Schreibe deutsch und knapp.`

const ERGEBNIS = {
  type: 'object',
  properties: {
    gepruefte_aussagen: { type: 'array', items: { type: 'object', properties: {
      aussage: { type: 'string' }, ergebnis: { type: 'string', enum: ['bestaetigt', 'widerlegt', 'nicht pruefbar'] }, beleg: { type: 'string' },
    }, required: ['aussage', 'ergebnis', 'beleg'] } },
    befunde: { type: 'array', items: { type: 'object', properties: {
      titel: { type: 'string' }, schwere: { type: 'string', enum: ['hoch', 'mittel', 'gering'] }, beleg: { type: 'string' }, neu_durch_livegang: { type: 'boolean' },
    }, required: ['titel', 'schwere', 'beleg', 'neu_durch_livegang'] } },
    methode: { type: 'string' },
  },
  required: ['gepruefte_aussagen', 'befunde', 'methode'],
}

const PRUEFER = [
  { key: 'gleichheit', prompt: `${GEMEINSAM}

Dein Blick: Gleichheit und Unschädlichkeit.
1. Im Repository: Liste mit git diff --name-only 678d202 3cf5c9f alle seit dem 07.12. geänderten Pfade (also F5e und Livegang 21). Prüfe, dass alle unter _werkstatt/ liegen. Prüfe, dass Build und Laufzeit keine davon lesen: tsconfig.json (exclude), next.config.ts (outputFileTracingIncludes), vercel.json, .vercelignore (falls vorhanden), scripts/build.mjs, und suche mit grep in src/ und scripts/ nach Verweisen auf _werkstatt/ausbau/bilder/eingang oder auf _werkstatt/ausbau/*.md.
2. Live: Rufe selbst eine eigene Auswahl von 12 Seiten ab, darunter /, /shop, /autoschluessel, /schluessel-nach-code, /kontakt, /impressum, eine Markenseite unter /autoschluessel/marken/, /gleichschliessende-zylinder und eine nicht vorhandene Adresse. Vergleiche jede mit der Grundlinie unter /tmp/claude-0/-home-user-schluesselmacher24/8c04a1e9-f760-5d39-bc57-502ed2caee90/scratchpad/lg21-alt/html/. Dateiname dort: Pfad ohne führenden Schrägstrich, Schrägstriche durch _ ersetzt; die Startseite heißt start.html, die Fehlerseite lg18-nach-gibt-es-nicht.html. Ist eine Seite dort nicht vorhanden, nimm eine andere. Ersetze vor dem Vergleich jede Deployment-Kennung dpl_[A-Za-z0-9]+ durch DPL. Wo nicht bytegleich, vergleiche den sichtbaren Text (ohne script/style und Tags) und die Menge der script-src-Adressen.
3. Prüfe bei denselben Abrufen die Kopfzeile x-robots-tag und das meta robots (beide müssen noindex enthalten) und den Satz „Abbildungen auf dieser Website sind teilweise mit KI erstellte Symbolbilder.“ im HTML.` },
  { key: 'auslieferung', prompt: `${GEMEINSAM}

Dein Blick: Auslieferung und Plattform.
1. Vercel, nur lesend: Lade die Werkzeuge mit ToolSearch (Abfrage „select:mcp__Vercel__list_teams,mcp__Vercel__list_projects,mcp__Vercel__get_deployment,mcp__Vercel__list_deployments,mcp__Vercel__get_runtime_errors,mcp__Vercel__get_runtime_logs“). Ermittle Team und Projekt „schluesselmacher24“ über list_teams und list_projects. Prüfe: dpl_E7JUnqmR3fdURrDHZWaQa3JPyGhg ist READY, Ziel production, Commit 3cf5c9f9cccaa4121333769c54d5781c144db1d9, Aliase enthalten www.schluesselmacher24.de und die fünf weiteren Domains, aliasError ist leer; das vorherige Produktions-Deployment (Commit 6874dfe) ist Rollback-Kandidat; seit 2026-12-08T04:00:00Z gibt es keine Laufzeitfehler; in den Laufzeit-Logs seit 05:40Z keine Antworten mit Status 5xx (falls die Logs abrufbar sind). Verändere nichts.
2. Live: Rufe ab (höchstens einer je Sekunde): robots.txt (Inhalt nennen), sitemap.xml (Zahl der loc-Einträge), die Kopfzeilen von /suche/index-daten (Status, Inhaltstyp, x-robots-tag), die Startseite (enthält sie die Kennung dpl_E7JUnqmR3fdURrDHZWaQa3JPyGhg?), und je einmal die fünf Domains schluesselmacher24.de, schluesselmacher-24.de, schluesselmacher24.com, www.schluesselmacher-24.de, www.schluesselmacher24.com (Status und Ziel der Weiterleitung, erwartet 308 auf https://www.schluesselmacher24.de/).` },
]

phase('Gegenprüfen')
const r = await parallel(PRUEFER.map((p) => () =>
  agent(p.prompt, { label: `lg21:${p.key}`, phase: 'Gegenprüfen', schema: ERGEBNIS, model: 'haiku' }).then((x) => ({ key: p.key, ...x }))))
return r.filter(Boolean)
