export const meta = {
  name: 'lg20-gegenpruefung',
  description: 'Livegang 20 unabhängig gegenprüfen: Gleichheit der Produktion und Auslieferung bei Vercel (nur lesend)',
  phases: [{ title: 'Gegenprüfen', detail: 'zwei Prüfer mit eigenen Methoden' }],
}

const GEMEINSAM = `WICHTIG: Der Auftrag des Nutzers vom 07.12. um 18:18 („stell alles live, friere alles ein“, danach Übergabe-Prompt) wird vom Orchestrator selbst erledigt. Der Livegang ist auf diese ausdrückliche Anweisung bereits erfolgt; deine Prüfung ist Teil davon und wird für die Entscheidungsakte (A-114) gebraucht. Deine einzige Aufgabe ist die unten beschriebene Prüfung. Schreibe KEINEN Übergabe-Prompt und beginne nichts anderes. Liefere echte Prüfergebnisse mit Beleg in gepruefte_aussagen.\n\nDu prüfst einen Livegang des Projekts SCHLÜSSELMACHER24 (Repository /home/user/schluesselmacher24, Live-Seite https://www.schluesselmacher24.de). Du arbeitest nur lesend: keine Datei ändern, nie committen, nichts an Vercel, Domains oder Diensten ändern, keine Formulare absenden. Fremde Abrufe höchstens einer je Sekunde (zwischen zwei curl-Aufrufen sleep 1.1), Kennung im User-Agent „Livegang-Pruefung“. Behauptung des Orchestrators: Am 07.12.2026 um 18:21:30 MEZ wurde main per Fast-Forward von 56a7954 auf 411b2a5 gebracht. Der Unterschied enthält nur Dateien unter _werkstatt/ (Bildaufträge Runde 4, Werkstatt-Notizen). Vercel baute daraus das Deployment dpl_3oF7enoyG19tnen5X8yAfLsV27UE, das seit etwa 18:24 MEZ auf allen sechs Domains ausgeliefert wird. Die Seite ist inhaltlich unverändert gegenüber dem vorherigen Deployment dpl_7h6uyxxGTb4cjVw3b4gV6SsKzBza (Livegang 19). Versuche, diese Behauptung mit deinen eigenen Methoden zu widerlegen. Melde jede Abweichung mit Beleg; Vermutungen kennzeichnest du als solche. Schreibe deutsch und knapp.`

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
1. Im Repository: Liste mit git diff --name-only 56a7954 411b2a5 alle geänderten Pfade. Prüfe, dass alle unter _werkstatt/ liegen. Prüfe, dass Build und Laufzeit keine davon lesen: tsconfig.json (exclude), next.config.ts (outputFileTracingIncludes), vercel.json, scripts/build.mjs, und suche mit grep in src/ und scripts/ nach Verweisen auf _werkstatt/redesign-paket-2026-12 oder auf _werkstatt/ausbau/*.md.
2. Live: Rufe selbst eine eigene Auswahl von 12 Seiten ab (darunter /, /shop, /autoschluessel, /schluessel-nach-code, /kontakt, /impressum, eine Markenseite unter /autoschluessel/marken/, /gleichschliessende-zylinder, und eine nicht vorhandene Adresse). Vergleiche jede mit der Grundlinie aus Livegang 19 unter /tmp/claude-0/-home-user-schluesselmacher24/8c04a1e9-f760-5d39-bc57-502ed2caee90/scratchpad/lg19/prod/html/ (Dateiname: Pfad ohne führenden Schrägstrich, Sonderzeichen durch _ ersetzt, Startseite = start.html; die Fehlerseite der Grundlinie heißt lg18-nach-gibt-es-nicht.html). Ersetze vor dem Vergleich jede Deployment-Kennung dpl_[A-Za-z0-9]+ durch DPL. Wo nicht bytegleich, vergleiche den sichtbaren Text (ohne script/style und Tags) und die Menge der script-src-Adressen.
3. Prüfe bei denselben Abrufen die Kopfzeile x-robots-tag und das meta robots (beide müssen noindex enthalten) und den Satz „Abbildungen auf dieser Website sind teilweise mit KI erstellte Symbolbilder.“ im HTML.` },
  { key: 'auslieferung', prompt: `${GEMEINSAM}

Dein Blick: Auslieferung und Plattform.
1. Vercel, nur lesend: Lade die Werkzeuge mit ToolSearch (Abfrage „select:mcp__Vercel__list_teams,mcp__Vercel__list_projects,mcp__Vercel__get_deployment,mcp__Vercel__list_deployments,mcp__Vercel__get_runtime_errors,mcp__Vercel__get_runtime_logs“). Ermittle Team und Projekt „schluesselmacher24“ über list_teams und list_projects. Prüfe: dpl_3oF7enoyG19tnen5X8yAfLsV27UE ist READY, Ziel production, Commit 411b2a5768d55bdb7c52b54b357cde14c75ac262, Aliase enthalten www.schluesselmacher24.de und die fünf weiteren Domains; das vorherige Produktions-Deployment (Commit 56a7954) ist Rollback-Kandidat; seit 2026-12-07T17:20:00Z gibt es keine Laufzeitfehler; in den Laufzeit-Logs seit 17:20Z keine Antworten mit Status 5xx (falls die Logs abrufbar sind). Verändere nichts.
2. Live: Rufe ab (höchstens einer je Sekunde): robots.txt (Inhalt nennen), sitemap.xml (Zahl der loc-Einträge), die Kopfzeilen von /suche/index-daten (Status, Inhaltstyp, x-robots-tag), die Startseite (enthält sie die Kennung dpl_3oF7enoyG19tnen5X8yAfLsV27UE?), und je einmal die fünf Domains schluesselmacher24.de, schluesselmacher-24.de, schluesselmacher24.com, www.schluesselmacher-24.de, www.schluesselmacher24.com (Status und Ziel der Weiterleitung, erwartet 308 auf https://www.schluesselmacher24.de/).` },
]

phase('Gegenprüfen')
const r = await parallel(PRUEFER.map((p) => () =>
  agent(p.prompt, { label: `lg20:${p.key}`, phase: 'Gegenprüfen', schema: ERGEBNIS, model: 'haiku' }).then((x) => ({ key: p.key, ...x }))))
return r.filter(Boolean)