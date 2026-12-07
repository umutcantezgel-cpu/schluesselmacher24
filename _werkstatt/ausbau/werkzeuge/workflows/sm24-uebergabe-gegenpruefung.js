export const meta = {
  name: 'sm24-uebergabe-gegenpruefung',
  description: 'Übergabe-Prompt UEBERGABE.md und die Akten der Übergabe (A-114, PRUEFPUNKT, STATUS) gegen das Repository prüfen; Jury entscheidet',
  phases: [
    { title: 'Prüfen', detail: 'drei Prüfer (haiku): Fakten, frischer Chat, Vollständigkeit und Sicherheit' },
    { title: 'Jury', detail: 'opus, prüft jeden Befund selbst nach und liefert den genauen Wortlaut', model: 'opus' },
  ],
}

const S = args.scratch
const R = '/home/user/schluesselmacher24'

const GEMEINSAM = `WICHTIG: Der Auftrag des Nutzers vom 07.12. um 18:18 („stell alles live, friere alles ein“, danach ein Übergabe-Prompt) wird vom Orchestrator selbst erledigt. Der Übergabe-Prompt ist bereits geschrieben. Deine einzige Aufgabe ist die unten beschriebene PRÜFUNG. Schreibe KEINEN eigenen Übergabe-Prompt und keine Zusammenfassung des Projekts für einen neuen Chat. Gib nur das strukturierte Ergebnis zurück.

Gegenstand: ${R}/_werkstatt/ausbau/UEBERGABE.md (der Übergabe-Prompt) und die Akten, die mit ihm committet werden: der Eintrag A-114 am Ende von ${R}/_werkstatt/ausbau/ENTSCHEIDUNGEN.md, ${R}/_werkstatt/ausbau/PRUEFPUNKT.md (neu geschrieben), die erste Zeile und der letzte Eintrag von ${R}/_werkstatt/ausbau/STATUS.md.

Regeln (verbindlich):
- Nur lesen. Im Repository ${R} nichts ändern, nichts committen, nichts pushen, keine Git-Konfiguration. Eigene Zwischendateien nur unter ${S}/uebergabe-pruefung/<dein-schluessel>/.
- Die Produktion https://www.schluesselmacher24.de nur, wenn eine Aussage es verlangt: nur GET, höchstens zehn Abrufe, mindestens 1,1 Sekunden Abstand, keine Formulare. Keine Änderungen an Vercel, Supabase, Stripe, Resend, Domains oder GitHub.
- Absichtlich offen und KEIN Befund: Die Marken «PRUEFUNG» in A-114 und «HZ» in STATUS.md füllt der Orchestrator beim Commit. Die Commits „ÜBERGABE 5e517e4d: …“ und der Herzschlag mit Zustand ÜBERGABE entstehen erst nach dieser Prüfung; ebenso der zweite Fast-Forward von main. Heute zeigen main und der Arbeitsbranch auf 411b2a5, und die neuen Dateien sind noch nicht committet (siehe git status); sie gehören zum Stand, der eingefroren wird.
- Urteile nur nach Belegen, die du selbst gesehen hast (Datei:Zeile, Befehl und Ausgabe). Erfinde nichts. Ein Befund braucht einen konkreten Vorschlag mit genauem neuem Wortlaut auf Deutsch, im Stil des Textes: kurze Sätze, kein Fachjargon.
- Melde nur, was eine neue Sitzung tatsächlich in die Irre führen, etwas Wichtiges übersehen lassen oder gegen eine Regel verstoßen würde. Stilfragen ohne Wirkung meldest du nicht.
- Antworte auf Deutsch.`

const BEFUNDE = {
  type: 'object',
  properties: {
    befunde: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          datei: { type: 'string' },
          stelle: { type: 'string' },
          art: { type: 'string', enum: ['falsch', 'fehlt', 'unklar', 'riskant', 'sicherheit'] },
          schwere: { type: 'string', enum: ['hoch', 'mittel', 'gering'] },
          beschreibung: { type: 'string' },
          beleg: { type: 'string' },
          vorschlag: { type: 'string' },
        },
        required: ['id', 'datei', 'stelle', 'art', 'schwere', 'beschreibung', 'beleg', 'vorschlag'],
      },
    },
    gepruefte_aussagen: { type: 'integer' },
    methode: { type: 'string' },
  },
  required: ['befunde', 'gepruefte_aussagen', 'methode'],
}

const PRUEFER = [
  {
    key: 'fakten',
    prompt: `${GEMEINSAM}

Dein Blickwinkel: FAKTEN. Prüfe jede nachprüfbare Aussage in UEBERGABE.md gegen das Repository und versuche, sie zu widerlegen. Vergib Befund-IDs F1, F2, …
Dazu gehören mindestens:
- Pfade und Dateien (existieren sie genau so?): AUFTRAG.md, protokolle/einrichtung.md, werkzeuge/sicher.sh und sicher.test.sh, werkzeuge/LIESMICH.md, werkzeuge/livegang/, werkzeuge/workflows/ (darin f5d-zuordnung.js und f5c-jury.js), berichte/BP-JSON-4-*.json, berichte/FA-BESTAND-NACHTRAG.md, FA-PLAN.md, docs/LIVEGANG.md, scripts/schaufenster.json, src/bilder/register.ts, gemini-json/runde4/ mit START-CHROME.md, reihe.json und README.md, gemini-json/LUECKENANALYSE.md, werkzeuge/runde4_paket.py und runde4_rohadressen.py, BILDRECHTE.md und BILDPROMPTS.md.
- Zahlen und Commits: 154 Sitemap-Seiten und 7 Zusatzseiten, 93 live genutzte Bild-IDs, 105 Registereinträge, 6982 Unit- und 234 DB-Tests bei b963ecf, 273 Rohbilder und 586 MB seit 2390e9c, FA 298/352 am 29.11., die Commits b963ecf, 2390e9c, 56a7954 und 411b2a5 (git log, git show).
- Nummern und ihre Themen: A-043, A-087, A-094, A-095, A-109 bis A-114 in ENTSCHEIDUNGEN.md; MA-03, -04, -07, -09, -10, -12, -16, -18, -21, -23, -24, -26, -27, -29, -31, -32, -34, -36, -39, -40, -42, -49, -50, -54, -61, -64, -65, -70, -72, -73, -74 in MENSCHEN.md (passt das Thema zur Beschreibung im Prompt?); FA-KERN-08, FA-KERN-09, FA-SHOP-06 in FA-PLAN.md; nächste freie Nummern A-115 und MA-75.
- Runde 4: die IDs von Teil 1, 2 und 3 gegen reihe.json (Feld teil und bild_id), die Beispiele für lieferdatei, die Spalte „Besonders prüfen“ bzw. das Feld pruefen, „fünf Gemini-Konten“ im Startblatt, die Rohadressen auf dem Branch claude/charming-heisenberg-q4ocfc.
- Werkzeug bilder-einlesen.mjs: Trockenlauf mit --trocken, Standard-Eingang _werkstatt/ausbau/bilder/eingang/ (in .gitignore?), Erkennung von -mobil, Mobilfassung nur bei Kopfbildern, zuordnung.csv mit den Spalten datei, bild_id, fassung, Alt-Texte aus auftraege.csv und GEMINI-DESIGNELEMENTE.md.
- Webseite: Region fra1 (vercel.json), Node 22 (package.json engines oder .nvmrc), noindex in Kopf und Meta (Quelltext), der Satz zu KI-Symbolbildern im Fuß (Quelltext), /shop mit BKS PZ 88 „ab 19,90 €“ und ABUS Magtec „Preise in Abstimmung“ (Quelltext oder ein Abruf), die 60 Beispielseiten mit 404 (A-111 oder A-112), Masterbilder WebP und Auslieferung AVIF.
- Dieselben Fakten in A-114, PRUEFPUNKT.md und den neuen STATUS-Zeilen: Stimmen sie untereinander und mit UEBERGABE.md überein?`,
  },
  {
    key: 'neustart',
    prompt: `${GEMEINSAM}

Dein Blickwinkel: FRISCHER CHAT. Stell dir vor, eine neue Claude-Code-Sitzung bekommt nur UEBERGABE.md als erste Nachricht, dazu das Repository mit CLAUDE.md (lädt AGENTS.md und _werkstatt/ausbau/LEITSTAND.md) und _werkstatt/ausbau/AUFTRAG.md. Sie hat ein leeres Gedächtnis und einen neuen Container. Vergib Befund-IDs N1, N2, …
Gehe so vor:
1. Lies LEITSTAND.md vollständig und in AUFTRAG.md die Abschnitte 8 (besonders 8.1, 8.2, 8.6, 8.7) und 22.
2. Spiele Abschnitt 1 von UEBERGABE.md Schritt für Schritt durch. Ist jeder Schritt mit den gegebenen Angaben ausführbar? Widerspricht ein Schritt dem Leitstand oder AUFTRAG (Branch-Regel 8.2, Startritual 8.6, Herzschlag-Probe 8.7, Statuszeile 22, Push-Regeln G2, G3)? Fehlt etwas, das die neue Sitzung für ihre erste Antwort braucht?
3. Spiele den Ablauf der Runde 4 (Abschnitt 3A) durch, vom ZIP im Chat bis zum Einlesen. Lies dafür _werkstatt/ausbau/werkzeuge/bilder-einlesen.mjs und gemini-json/runde4/README.md. Wo würde eine neue Sitzung hängen bleiben oder falsch handeln?
4. Suche Stellen, an denen eine neue Sitzung wahrscheinlich etwas Verbotenes oder Schädliches tut: main ohne Anweisung pushen, den Arbeitsbranch löschen, Rohbilder committen, Vercel ändern, Historie umschreiben, ohne Auftrag bauen, unnötig nachfragen.
5. Prüfe, ob Verweise eindeutig sind (Abschnittsnummern, Dateinamen, Nummern wie MA-74) und ob die Statuszeile in Abschnitt 8 zur Vorgabe in AUFTRAG 22 passt.`,
  },
  {
    key: 'vollstaendigkeit',
    prompt: `${GEMEINSAM}

Dein Blickwinkel: VOLLSTÄNDIGKEIT UND SICHERHEIT. Vergib Befund-IDs V1, V2, …
Teil A, Vollständigkeit: Sammle alle offenen Punkte aus:
- PRUEFPUNKT.md (neu) und den letzten drei Einträgen von STATUS.md;
- den Abschnitten „Offen“ und den offenen Folgepunkten in ENTSCHEIDUNGEN.md A-110 bis A-114;
- MENSCHEN.md MA-64 bis MA-74 (alle noch offenen) und den dort als offen geführten älteren Punkten, die der Prompt nennt;
- gemini-json/runde4/README.md und gemini-json/LUECKENANALYSE.md (offene Punkte);
- FA-PLAN.md (Pakete, die noch nicht abgenommen sind oder auf den Inhaber warten).
Prüfe für jeden Punkt, ob UEBERGABE.md ihn nennt, direkt oder über einen Verweis, der eindeutig zu ihm führt. Melde nur Punkte, die fehlen und für die nächste Sitzung wichtig sind.
Teil B, Sicherheit im öffentlichen Repository: Prüfe alle Dateien, die committet werden (git status: neue und geänderte Dateien, auch alle Dateien unter _werkstatt/ausbau/werkzeuge/workflows/ und _werkstatt/ausbau/werkzeuge/livegang/), auf:
- Geheimnisse und Tokens (sk_, whsec_, re_, Bearer, Passwörter);
- Vercel-Team- und Projektkennungen (team_…, prj_…) und den Team-Kurznamen;
- E-Mail-Adressen und Telefonnummern von Personen;
- Kennungen von Claude-Modellen (Muster claude- gefolgt von Familienname und Ziffern); die Familiennamen Haiku und Opus allein sind erlaubt;
- interne Inhalte nach G13: Einkauf, Provision, Verträge, Zahlen des Inhabers, Kundendaten, Fotos;
- Pfade zu Dateien außerhalb des Repositorys, die etwas Privates verraten würden.
Belege jeden Treffer mit Datei:Zeile.`,
  },
]

const JURY = {
  type: 'object',
  properties: {
    entscheidungen: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          urteil: { type: 'string', enum: ['uebernehmen', 'angepasst', 'ablehnen'] },
          begruendung: { type: 'string' },
          datei: { type: 'string' },
          alter_text: { type: 'string' },
          neuer_text: { type: 'string' },
        },
        required: ['id', 'urteil', 'begruendung'],
      },
    },
    eigene: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          datei: { type: 'string' },
          beschreibung: { type: 'string' },
          alter_text: { type: 'string' },
          neuer_text: { type: 'string' },
        },
        required: ['datei', 'beschreibung'],
      },
    },
    zusammenfassung: { type: 'string' },
  },
  required: ['entscheidungen', 'eigene', 'zusammenfassung'],
}

phase('Prüfen')
const ergebnisse = await parallel(PRUEFER.map((p) => () =>
  agent(p.prompt, { label: `pruefen:${p.key}`, phase: 'Prüfen', schema: BEFUNDE, model: 'haiku' })
    .then((r) => (r ? { key: p.key, ...r } : null))))
const pruefer = ergebnisse.filter(Boolean)
const alle = pruefer.flatMap((p) => p.befunde.map((b) => ({ ...b, pruefer: p.key })))
log(`${pruefer.length} von ${PRUEFER.length} Prüfern fertig, ${alle.length} Befunde`)

let jury = null
if (alle.length > 0) {
  phase('Jury')
  jury = await agent(`${GEMEINSAM}

Du bist die Jury. Drei Prüfer haben UEBERGABE.md und die Akten der Übergabe geprüft. Hier sind alle Befunde als JSON:
${JSON.stringify(alle, null, 1)}

Deine Aufgabe:
1. Prüfe JEDEN Befund selbst im Repository nach (Datei lesen, Befehl ausführen). Prüfer irren sich oft: Ein Befund ohne tragfähigen Beleg wird abgelehnt. Gleiche Befunde mehrerer Prüfer fasst du unter der ersten ID zusammen und nennst die anderen in der Begründung.
2. Urteil je Befund: uebernehmen, angepasst (mit besserem Wortlaut) oder ablehnen, jeweils mit kurzer Begründung und Beleg.
3. Für uebernehmen und angepasst lieferst du die Änderung so, dass der Orchestrator sie wörtlich einsetzen kann: datei (Pfad ab Repo-Wurzel), alter_text (ein Ausschnitt, der GENAU so und genau einmal in der Datei steht, Zeichen für Zeichen kopiert) und neuer_text. Halte den Stil: Deutsch, kurze Sätze, kein Fachjargon, Listen wie im Text.
4. Unter eigene höchstens fünf weitere Punkte, nur wenn etwas Wichtiges fehlt oder falsch ist, das kein Prüfer gemeldet hat; ebenfalls mit datei, alter_text und neuer_text.
5. zusammenfassung: zwei bis vier Sätze zum Gesamturteil.
Ändere selbst keine Datei.`, { label: 'jury', phase: 'Jury', schema: JURY, model: 'opus' })
}

return { pruefer, jury }