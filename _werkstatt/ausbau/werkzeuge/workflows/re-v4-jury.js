export const meta = {
  name: 're-v4-jury',
  description: 'RE-Prompt v4: Schmiede-Bewertung P1 bis P13, zwei rote Teams und Vollständigkeitsprüfung gegen die Befunde',
  phases: [{ title: 'Jury', detail: 'Opus: Schmiede und zwei rote Teams; Haiku: Vollständigkeit' }],
}

const S = args.scratch
const V4 = `${S}/re-v4/v4.md`
const V3 = `${S}/upload-relauf/sm24-re-lauf-2026-12-06/arbeitsstand/prompt-v3-aktuell.txt`
const SPEC = `${S}/upload-relauf/sm24-re-lauf-2026-12-06/arbeitsstand/prompt-schmiede-spezifikation.txt`
const BEF = '/home/user/schluesselmacher24/_werkstatt/redesign-paket-2026-12/re-lauf/BEFUNDE.md'
const URT = args.urteile
const REPO = '/home/user/schluesselmacher24'

const GEMEINSAM = `Du prüfst die neue Fassung v4 eines deutschen Auftrags (Prompt) für einen autonomen Claude-Code-Lauf (RE-Lauf: Reverse Engineering von sicher24.de und graefe24.de, danach Umbau der Seite SM24 auf einem eigenen Zweig). Der Auftrag ist der Block zwischen der Zeile "\`\`\`text" und der schließenden Zaunzeile in ${V4}; außerhalb steht eine Gebrauchsanleitung. Vorfassung v3: ${V3}. Die Befunde der zweiten Prüfung stehen in ${BEF}; die Urteile der Gegenprüfung zu den bisher nicht gegengeprüften Befunden als JSON (Schlüssel "result") in ${URT}. Das Repository liegt unter ${REPO} (Arbeitsbranch ausgecheckt; LEITSTAND unter _werkstatt/ausbau/LEITSTAND.md, AUFTRAG unter _werkstatt/ausbau/AUFTRAG.md, Werkzeuge unter _werkstatt/ausbau/werkzeuge/). Du änderst keine Datei, du committest nichts, du rufst keine fremde Seite ab.

Bewusste Entscheidungen des Orchestrators in v4 (bewerte sie, statt sie als fehlend zu melden; widersprich mit Grund, wenn sie falsch sind): (1) Die Netzprobe bleibt in PH0, von Hand mit curl und sleep 3, damit eine Netzsperre früh auffällt; alle übrigen Abrufe laufen durch re-erfassen.mjs. (2) "Eigener Anteil" wird als Baumvergleich git diff <letzter Fremdstand> HEAD gemessen (zeigt alle eigenen Änderungen seit dem Abzweig, ohne die fremden); Laufzeitproben werden bei Abweichung zusätzlich auf dem Fremdstand gefahren (git worktree), was dort schon auftritt, ist Bestand und wird gemeldet. Ein Prüfer hatte behauptet, der Baumvergleich übersehe eigene Änderungen vor dem letzten Merge; das hält der Orchestrator für falsch. (3) Text- und Data-Mining-Vorbehalte: Jeder Vorbehalt, maschinenlesbar oder in Worten, stoppt die automatisierte Erfassung dieser Referenz (vorsichtiger als ein Prüfervorschlag, der nur maschinenlesbare Vorbehalte gelten lassen wollte). (4) Ü-5: zwei Verstärkungsrunden, dann eine Strukturrunde, dann Rückfall der Vorlage auf den Fremdstand; AUSNAHME für RZ-08 nur, wenn der Fremdstand selbst verwechselbar ist. (5) WACHHUND.md bleibt unberührt; stattdessen eine Zeile an die Menschen. (6) ÜBERGEBEN gibt es im RE-Lauf nicht mehr; Endzustände nur RE · ABSCHLUSS oder RE · HALT (Opus-bestätigt).

Ausgabe auf Deutsch, klar und knapp. Jede "stelle" ist ein wörtliches Zitat aus v4 (mindestens zehn Wörter, genau einmal in der Datei vorhanden), jeder "fix" ist der fertige Ersatztext für genau diese Stelle, ohne Codezäune, im Stil des Auftrags (kurze Sätze, keine Füllwörter). Melde nur, was du am Text oder im Repository belegen kannst; Vermutungen kennzeichnest du als solche. Schwere: blocker = der Lauf scheitert, verletzt eine Grenze oder endet falsch; wichtig = deutliches Risiko oder Widerspruch; klein = Feinschliff.`

const BEFUND = {
  type: 'object',
  properties: {
    schwere: { type: 'string', enum: ['blocker', 'wichtig', 'klein'] },
    stelle: { type: 'string' },
    problem: { type: 'string' },
    szenario: { type: 'string' },
    fix: { type: 'string' },
  },
  required: ['schwere', 'stelle', 'problem', 'fix'],
}

const SCHMIEDE = {
  type: 'object',
  properties: {
    punkte: { type: 'array', items: { type: 'object', properties: { p: { type: 'string' }, wert: { type: 'integer', minimum: 0, maximum: 2 }, grund: { type: 'string' } }, required: ['p', 'wert', 'grund'] } },
    summe: { type: 'integer' },
    freigabe: { type: 'boolean' },
    befunde: { type: 'array', items: BEFUND },
  },
  required: ['punkte', 'summe', 'freigabe', 'befunde'],
}
const ROT = { type: 'object', properties: { befunde: { type: 'array', items: BEFUND } }, required: ['befunde'] }
const VOLL = {
  type: 'object',
  properties: {
    fehlend: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, was_fehlt: { type: 'string' }, fix: { type: 'string' } }, required: ['id', 'was_fehlt'] } },
    abweichend_begruendet: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, grund: { type: 'string' } }, required: ['id', 'grund'] } },
    eingearbeitet: { type: 'array', items: { type: 'string' } },
  },
  required: ['fehlend', 'abweichend_begruendet', 'eingearbeitet'],
}

phase('Jury')
const [schmiede, rotA, rotB, voll] = await parallel([
  () => agent(`${GEMEINSAM}

Deine Rolle: Schmiede-Abnahme. Lies die Spezifikation ${SPEC} (Prüfungen P1 bis P13, je 0, 1 oder 2 Punkte; Freigabe ab 23 von 26 Punkten und ohne eine 0) und bewerte den Block von v4 Prüfung für Prüfung mit Grund. Vergleiche mit der Bewertung von v3 im Abschnitt "Schmiede-Abnahme" am Anfang von ${BEF}. Führe die Proben der Spezifikation (Probelauf im Kopf, Rotes Team, Verdichtungsprobe und die übrigen) an v4 durch und melde jeden Befund, der eine Prüfung unter 2 drückt, mit Fix.`, { label: 'schmiede-p1-p13', phase: 'Jury', schema: SCHMIEDE, model: 'opus' }),
  () => agent(`${GEMEINSAM}

Deine Rolle: rotes Team "Gleichzeitigkeit, Zweig, Wiederaufnahme, Endzustände". Spiele den Lauf im Kopf durch: erster Start in einer neuen Cloud-Sitzung (Sitzungsbranch claude/<name>, Push nur dorthin erlaubt oder auch auf rettung/*), Kontextverdichtung (danach lädt CLAUDE.md nur AGENTS.md und LEITSTAND), Neustart des Containers mit Verlust von .git/sm24-sitzung und ungepushten Dateien, zweiter versehentlicher Start einer RE-Sitzung, Merges von origin/ARBEITSBRANCH alle sechs Stunden mit Konflikten, fremder Herzschlag der Orchestrator-Sitzung 5e517e4d, Endzustände RE · ABSCHLUSS und RE · HALT mit Zielsatz für /goal. Suche Widersprüche zwischen AUSGANGSLAGE (Gleichzeitigkeit), PH0, STATUS (Wiederaufnahme), REGELKREISE, ABNAHME, Zielsatz und LEITSTAND/AUFTRAG im Repository, Verklemmungen, unerfüllbare Kriterien und Wege, auf denen der Lauf ARBEITSBRANCH oder main beschreibt. Prüfe auch die Behauptung zum Baumvergleich git diff <letzter Fremdstand> HEAD.`, { label: 'rot-gleichzeitigkeit', phase: 'Jury', schema: ROT, model: 'opus' }),
  () => agent(`${GEMEINSAM}

Deine Rolle: rotes Team "Abrufe, G1, Recht, Verwechslung, Abnahme". Prüfe: Hält die Abrufregel G1 (höchstens ein Abruf je Sekunde) für jede Anfrage wörtlich ein, auch für Netzprobe, robots.txt, Sitemaps, Vorbehaltsprüfung, Unteranfragen, Hover, Scrollen und Assistentenschritte? Ist sie mit Playwright umsetzbar (page.route, Warteschlange, Zeitlimits, Cache) und mit dem Budget von 400 Seitenaufrufen je Referenz vereinbar? Sind Bot-Schutzregel, Vorbehaltsregel (§ 44b UrhG), Löschregel, Verwechslungsprobe (Ausschnitte, Abdeckung, Paar- und Erinnerungsprobe), Ü-5 mit Strukturrunde und Rückfall, Abschlussregel mit AUSNAHMEN und RZ-01 bis RZ-14 widerspruchsfrei und erfüllbar? Kann der Lauf eine Rote Linie (R4, R5, R10, R11, R12, R13) oder G1, G3, G5, G9, G13 verletzen, obwohl er alle Regeln befolgt? Kann eine Probe oder ein Kriterium wegen eines fehlenden Werkzeugs, einer fehlenden Basisdatei oder einer Zirkelregel nie grün werden?`, { label: 'rot-abruf-recht', phase: 'Jury', schema: ROT, model: 'opus' }),
  () => agent(`${GEMEINSAM}

Deine Rolle: Vollständigkeitsprüfung. Nimm aus ${BEF} jeden Befund der Schwere blocker oder wichtig, dessen Status nicht "verworfen" ist (Kennungen schmiede/F-01 bis F-06, konsistenz/V3-01 bis V3-12, repofakten/F-01 bis F-06, ausfuehrung/RE-B01, RE-B02, RE-W01 bis RE-W18), und das Urteil der Gegenprüfung dazu aus ${URT}, falls vorhanden. Prüfe für jeden, ob v4 ihn einarbeitet: im Sinn des Fix oder des verbesserten Fix der Gegenprüfung, oder begründet abweichend nach den bewussten Entscheidungen oben. Suche die passende Stelle in v4 mit grep. Melde fehlende oder falsch eingearbeitete Befunde mit dem, was fehlt, und einem Fix. Liste die eingearbeiteten Kennungen auf.`, { label: 'vollstaendigkeit', phase: 'Jury', schema: VOLL, model: 'haiku' }),
])
return { schmiede, rotA, rotB, voll }
