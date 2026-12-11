export const meta = {
  name: 'lg19-gegenpruefung',
  description: 'Livegang 19: zwei unabhängige Skeptiker prüfen Gleichheit der Produktion mit LG18 und die vier Bilder; Jury nur bei Widerspruch',
  phases: [
    { title: 'Gegenprüfung', detail: 'zwei Skeptiker (haiku), je eine Behauptungsgruppe' },
    { title: 'Jury', detail: 'opus, nur für widerlegte Aussagen oder Befunde ab mittel', model: 'opus' },
  ],
}

const S = args.scratch
const REGELN = `Regeln (verbindlich):
- Nur lesen. Im Repository /home/user/schluesselmacher24 nichts ändern, nichts committen, keine Git-Konfiguration. Eigene Dateien nur unter ${S}/lg19/gegen/<dein-name>/.
- Produktion https://www.schluesselmacher24.de nur mit GET, höchstens ein Abruf je Sekunde, insgesamt höchstens 20 Abrufe. Keine Formulare absenden, nichts bestellen.
- Browser nur mit den Helfern aus /home/user/schluesselmacher24/_werkstatt/ausbau/werkzeuge/lib.mjs (browserStarten, kontextFuer, attrappenSetzen ist Pflicht vor jedem Aufruf, laden, durchscrollen; Umgebungsvariable SM24_BASIS_URL=https://www.schluesselmacher24.de).
- Keine Änderungen an Vercel, Supabase, Stripe, Resend, Domains.
- Urteile nur nach Rohdaten, die du selbst angesehen hast. Im Zweifel gilt eine Aussage als NICHT belegt, dann widerlegt=true mit Begründung „nicht belegt“.
- Antworte auf Deutsch, knapp und mit Pfaden oder Zahlen als Belege.`

const PRUEFER = [
  {
    key: 'gleichheit',
    prompt: `Du bist Gegenprüfer (Skeptiker) für Livegang 19 von schluesselmacher24.de. Versuche, die folgenden Aussagen zu WIDERLEGEN.

Hintergrund: main ging um 10:18 per Fast-Forward von 6925b1b (Livegang 18) auf 56a7954. Vercel liefert seit 10:21 das Deployment dpl_7h6uyxxGTb4cjVw3b4gV6SsKzBza aus (vorher dpl_911RBCLynCYSsdQ6LKitwXEmxrQe).

Material:
- Grundlinie LG18 (Abruf 07.12. 07:50 UTC): ${S}/lg18-nach/prod/bericht.json, ${S}/lg18-nach/prod/html/*.html, ${S}/lg18-nach/prod/index-daten.json
- Lauf LG19 (Abruf 09:22 UTC): ${S}/lg19/prod/ (gleicher Aufbau), erzeugt mit ${S}/lg18-nach/http2.mjs
- Vergleiche: ${S}/lg19/vergleich.mjs mit Ausgabe ${S}/lg19/vergleich.txt; ${S}/lg19/vergleich-tief.mjs mit Ausgabe ${S}/lg19/vergleich-tief.txt
- robots.txt LG19 ${S}/lg19/robots.txt, LG18 ${S}/lg18-agenten/v01/b_robots.txt.html

Aussagen:
A1: Zwischen 6925b1b und 56a7954 haben sich nur Markdown-Dateien unter _werkstatt/ geändert, und weder Build noch Laufzeit lesen diese Dateien. (Prüfe mit git diff --name-only, außerdem next.config.ts, package.json-Skripte, vercel.json, .vercelignore, scripts/ und Lesezugriffe auf _werkstatt in src/.)
A2: Alle 161 Seiten (154 aus der Sitemap und 7 Zusatzseiten) und die Fehlerseite liefern dieselben Messwerte wie in LG18: Status, noindex in Kopf und Meta, Satz zu KI-Symbolbildern, Startskript, Register-IDs, Platzhalter und 858 Beträge. Der Suchindex /suche/index-daten ist bytegleich, und alle 60 Beispiele antworten mit 404.
A3: Auf allen 162 Seiten sind nach dem Ersetzen der Deployment-Kennung Markup ohne Skripte, sichtbarer Text, Skriptdateien und die Zeilen der RSC-Nutzlast gleich. 142 Seiten sind bytegleich; bei 20 Seiten unterscheiden sich nur Reihenfolge, Nummerierung und Stückelung der RSC-Nutzlast.
A4: robots.txt ist unverändert.

Vorgehen:
1. A1 mit git (nur lesend) prüfen.
2. Die Vergleichsskripte auf blinde Flecken prüfen: Kann die Normalisierung echte Unterschiede verdecken? Zum Beispiel die neutralisierten $-Verweise in RSC-Zeilen, JSON-LD in <script type="application/ld+json">, Attribute, Kopf-Metadaten, Antwortköpfe.
3. Eigene Gegenprobe mit einer anderen Methode: Vergleiche für mindestens 12 Seiten (darunter /, /shop, /kasse, /warenkorb, /suche, /autoschluessel, /ratgeber und 5 weitere aus der Sitemap) aus den gespeicherten HTML-Dateien beider Läufe Titel, Meta-Description, Canonical, robots-Meta, alle JSON-LD-Blöcke (geparst), alle img src und alt, alle a href, h1 und h2. Hole zusätzlich höchstens 8 Seiten frisch aus der Produktion und vergleiche sie mit dem LG19-Lauf. Prüfe dabei den Kopf X-Robots-Tag.
4. Melde jede Abweichung als Zusatzbefund und gib an, ob sie mit LG19 neu ist.`,
  },
  {
    key: 'bilder',
    prompt: `Du bist Gegenprüfer (Skeptiker) für Livegang 19 von schluesselmacher24.de. Der Nutzer hat entschieden: „Die vier Bilder bleiben drin.“ Gemeint sind L03, L04, L50 und R04 (MA-71). Sie wurden nach A-100 neu erzeugt, L04 und L50 in F5c, L03 und R04 in F5d. Versuche, die folgenden Aussagen zu WIDERLEGEN.

Material:
- Browserlauf auf der Produktion (desktop 1440 × 900, mobil 390 × 844): ${S}/lg19/bilder/bericht.json, Ausschnitte ${S}/lg19/bilder/*.png, Skript ${S}/lg19/vier-bilder.mjs, Ausgabe ${S}/lg19/vier-bilder.txt
- Code: /home/user/schluesselmacher24/src (Register src/bilder/register.ts, src/lib/ratgeber-bilder.ts, src/lib/ratgeber/karten.ts, src/components/fahrzeug-anfrage/einstieg.tsx, src/app/(site)/autoschluessel/...)
- Bildaufträge und Motive: /home/user/schluesselmacher24/_werkstatt/ausbau/BILDPROMPTS.md (Abschnitte L03, L04, L50, R04), Bildrechte /home/user/schluesselmacher24/_werkstatt/ausbau/BILDRECHTE.md
- Entscheidungen A-100, A-103, A-107, A-112 in /home/user/schluesselmacher24/_werkstatt/ausbau/ENTSCHEIDUNGEN.md

Aussagen:
B1: Im Code haben die vier Bilder genau diese Bildstellen: L03 im Inhalt von /autoschluessel/marken; L04 im Kopf von /autoschluessel/funkschluessel und in der Leistungskarte Funkschlüssel auf /autoschluessel; L50 im Kopf von /seniorenmobile; R04 im Kopf von /ratgeber/welche-schliessanlage-passt und in den Ratgeber-Karten auf /ratgeber und /. Prüfe auch indirekte Wege wie Zuordnungstabellen, Karten-Listen, andere Fahrzeug-Einstiege, Tutorials, Menü und Suche.
B2: An allen 7 Stellen ist das Bild in Produktion bei 1440 und 390 px geladen und sichtbar, ohne Konsolenfehler und Fehlanfragen. Jede Bildadresse antwortet mit 200 als AVIF. Für keines der vier steht irgendwo noch ein Platzhalter.
B3: Die Motive auf den Ausschnitten passen zum jeweiligen Auftrag in BILDPROMPTS.md: L03 Rohlingsregal ohne Beschriftung; L04 geöffneter Funkschlüssel auf Reparaturmatte; L50 Bedienpult eines Seniorenmobils; R04 Hauseingang mit Klingeltableau ohne Namen. Kein Ausschnitt zeigt lesbare Schrift, Marken, Namen oder grobe Bildfehler, und kein Zuschnitt zerstört das Motiv. Sieh dir jede PNG-Datei selbst an (Read-Werkzeug zeigt Bilder).
B4: Die Alt-Texte im HTML entsprechen dem Register.

Wenn du an B2 zweifelst, lade höchstens zwei Stellen selbst im Browser nach (Regeln unten). Melde jede Abweichung als Zusatzbefund und gib an, ob sie mit LG19 neu ist; die Bilder sind seit LG16 und LG17 live.`,
  },
]

const SKEPTIKER = {
  type: 'object',
  properties: {
    aussagen: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          nr: { type: 'string' },
          widerlegt: { type: 'boolean' },
          begruendung: { type: 'string' },
          belege: { type: 'array', items: { type: 'string' } },
        },
        required: ['nr', 'widerlegt', 'begruendung', 'belege'],
      },
    },
    zusatzbefunde: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          befund: { type: 'string' },
          schwere: { type: 'string', enum: ['hoch', 'mittel', 'gering'] },
          neu_mit_lg19: { type: 'boolean' },
          belege: { type: 'array', items: { type: 'string' } },
        },
        required: ['befund', 'schwere', 'neu_mit_lg19', 'belege'],
      },
    },
  },
  required: ['aussagen', 'zusatzbefunde'],
}

const JURY = {
  type: 'object',
  properties: {
    urteile: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          gegenstand: { type: 'string' },
          urteil: { type: 'string', enum: ['Mangel', 'kein Mangel', 'Bestand', 'nicht entscheidbar'] },
          neu_mit_lg19: { type: 'boolean' },
          begruendung: { type: 'string' },
          massnahme: { type: 'string' },
        },
        required: ['gegenstand', 'urteil', 'neu_mit_lg19', 'begruendung', 'massnahme'],
      },
    },
  },
  required: ['urteile'],
}

phase('Gegenprüfung')
const ergebnisse = await pipeline(
  PRUEFER,
  (p) => agent(`${p.prompt}\n\n${REGELN}\nDein Name für Dateien: ${p.key}.`, { label: `skeptiker:${p.key}`, phase: 'Gegenprüfung', schema: SKEPTIKER, model: 'haiku' }),
  async (r, p) => {
    if (!r) return { key: p.key, skeptiker: null, jury: null }
    const strittig = [
      ...r.aussagen.filter((a) => a.widerlegt).map((a) => ({ art: 'Aussage widerlegt', ...a })),
      ...r.zusatzbefunde.filter((z) => z.schwere !== 'gering').map((z) => ({ art: 'Zusatzbefund', ...z })),
    ]
    if (!strittig.length) return { key: p.key, skeptiker: r, jury: null }
    log(`${p.key}: ${strittig.length} strittige Punkte gehen an die Jury`)
    const j = await agent(
      `Du bist die Jury für Livegang 19 von schluesselmacher24.de. Ein Gegenprüfer (Gruppe „${p.key}“) hat Aussagen widerlegt oder Befunde gemeldet. Prüfe jeden Punkt selbst an den Rohdaten nach, nicht an der Begründung des Prüfers. Entscheide: „Mangel“ (echter Fehler der Produktion oder der Aussage), „kein Mangel“ (Messfehler, Fehlschluss, so gewollt), „Bestand“ (gab es schon vor LG19) oder „nicht entscheidbar“. Gib an, ob der Punkt mit LG19 neu ist, und schlage eine Maßnahme vor.

Ursprünglicher Prüfauftrag:
${p.prompt}

Strittige Punkte (JSON):
${JSON.stringify(strittig, null, 1)}

${REGELN}
Dein Name für Dateien: jury-${p.key}.`,
      { label: `jury:${p.key}`, phase: 'Jury', schema: JURY, model: 'opus' },
    )
    return { key: p.key, skeptiker: r, jury: j }
  },
)
return ergebnisse
