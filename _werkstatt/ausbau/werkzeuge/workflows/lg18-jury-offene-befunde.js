export const meta = {
  name: 'lg18-jury-offene-befunde',
  description: 'Livegang 18: offene und widersprüchliche Befunde unabhängig beurteilen (Jury)',
  phases: [{ title: 'Jury', detail: 'zwei unabhängige Jury-Agenten, je eine Befundgruppe' }],
}

const S = args.scratch
const URTEIL = {
  type: 'object',
  properties: {
    urteile: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          bestaetigt: { type: 'boolean', description: 'true = echter Mangel der Produktion (Abweichung vom festgelegten Soll), false = kein Mangel oder so festgelegt' },
          regression: { type: 'string', enum: ['ja', 'nein', 'unklar'], description: 'ja = durch den Livegang 18 (b231b0e..6925b1b) neu entstanden; nein = Bestand oder kein Mangel' },
          schwere: { type: 'string', enum: ['hoch', 'mittel', 'niedrig', 'info'] },
          begruendung: { type: 'string' },
          beleg: { type: 'string', description: 'Pfad(e) zu Rohdaten oder gespeicherten Ausgaben, die das Urteil tragen' },
        },
        required: ['id', 'bestaetigt', 'regression', 'schwere', 'begruendung', 'beleg'],
      },
    },
    nebenbefunde: { type: 'array', items: { type: 'string' } },
  },
  required: ['urteile', 'nebenbefunde'],
}

const GEMEINSAM = `Du bist Jury im Livegang 18 von schluesselmacher24.de. Seit 07:34 liefert die Produktion https://www.schluesselmacher24.de den Stand 6925b1b aus (Shop-Umbau, A-110 in /home/user/schluesselmacher24/_werkstatt/ausbau/ENTSCHEIDUNGEN.md). Vorgänger in Produktion war b231b0e. Die Produktion läuft absichtlich im Schaufenster-Modus (scripts/schaufenster.json aktiv): keine Bestellungen, Anfragen oder Zahlungen, noindex. Alle Codelinien und Standardartikel sind Beispiele und öffentlich verborgen. Das ist festgelegt und kein Mangel.

Die Befunde stehen in ${S}/lg18-agenten/offene-befunde.json, die Rohdaten der ersten Prüfrunde unter ${S}/lg18-agenten/ (z. B. jury-browser.json, ergebnis.json), ${S}/lg18-shop/bericht.json, ${S}/lg18-browser/bericht.json, ${S}/lg18-http.json.

Deine Aufgabe: Fälle zu jeder dir zugeteilten ID ein eigenes Urteil. Prüfe selbst, übernimm kein früheres Urteil ungeprüft. Versuche zuerst, den Befund zu widerlegen. Bestätige ihn nur, wenn die Rohdaten oder deine eigene Nachmessung ihn tragen. Stimmen Urteil und Rohdaten nicht überein, gelten die Rohdaten.
- bestaetigt=true heißt: Die Produktion weicht vom festgelegten Soll ab (Entscheidungen in ENTSCHEIDUNGEN.md, besonders A-110, A-092, A-108; Grenzen und rote Linien in CLAUDE.md). Wenn es so festgelegt ist, gilt bestaetigt=false.
- regression=ja heißt: Der Stand entstand erst mit b231b0e..6925b1b. Belege das mit git (git -C /home/user/schluesselmacher24 show b231b0e:<pfad>, git diff b231b0e..6925b1b -- <pfad>). Bestand vor dem Livegang heißt regression=nein.
- Ein Urteil bestaetigt=false mit regression=ja ist nur zulässig, wenn die Änderung neu, aber kein Mangel ist. Dann sag das ausdrücklich.
- beleg: Pfade zu Rohdaten oder zu deinen eigenen Ausgaben. Eigene Dateien legst du nur unter ${S}/lg18-nach/jury/ ab.

Regeln:
- Die Produktion nur lesend prüfen. HTTP höchstens ein Abruf je Sekunde (User-Agent 'Mozilla/5.0 Livegang-Pruefung').
- Browser nur über /home/user/schluesselmacher24/_werkstatt/ausbau/werkzeuge/lib.mjs: browserStarten, kontextFuer, attrappenSetzen. Setze die Attrappen vor dem ersten Aufruf (G5). Nichts absenden, nichts bestellen, keine Formulare senden.
- BASIS_URL setzt du über die Umgebung SM24_BASIS_URL=https://www.schluesselmacher24.de. Skripte importieren lib.mjs über pathToFileURL. Skripte legst du unter ${S}/lg18-nach/jury/ ab und rufst sie mit node auf.
- Das Repository nicht ändern, nichts committen, keine Einstellungen bei Vercel, Supabase, Stripe oder Resend ändern.
- Schreib die Begründung auf Deutsch, knapp und mit Messwerten.`

const GRUPPEN = [
  {
    key: 'darstellung',
    ids: 'LG18-01 (Browser-Linse und Recht-Linse: ABUS-Preis „Zylinder ab 39,90 €“ im Kopf von /abus-magtec), LG18-06 (Brotkrumen mobil), LG18-07 (/shop: Raster mit 4 Spalten und 3 Kacheln), LG18-08 (Suche: doppelte Suchfelder, Produkteinträge als Kategorie), LG18-S4 (Enter auf C214 → /suche?q=C214 meldet „keine Seite gefunden“)',
    extra: `Zu LG18-01: Prüfe mit git, ob der Kopf von /abus-magtec den Betrag schon in b231b0e zeigte (src/app/(site)/abus-magtec/page.tsx, fakten und abPreis). Lies dazu, was A-110 und frühere Entscheidungen zu „Preise in Abstimmung“ und MA-68 sagen (grep in ENTSCHEIDUNGEN.md und MENSCHEN.md unter _werkstatt/ausbau). Zu LG18-06 und LG18-07 gelten die Felder in ${S}/lg18-agenten/jury-browser.json (seiten[3].raster, seiten[5].krumen, seiten[6].krumen); miss bei Bedarf selbst nach. Zu LG18-S4: src/app/(site)/suche/page.tsx nutzt codeVorschlag aus src/lib/suche/index.ts nicht. Prüfe, ob das schon in b231b0e so war.`,
  },
  {
    key: 'schublade-und-vercel',
    ids: 'LG18-S1 (Schublade nach Escape „sichtbar“), LG18-S2 (Fokus bei 360 px nach dem Öffnen), LG18-S3 (kein Schließen per Hintergrundklick auf Mobilgeräten), LG18-V-02 (Build-Warnung Node-Version), LG18-V-03 (neue Route /suche/index-daten, Seitenzahl 208 statt 207), LG18-V-04 (Commit-Nachricht des Livegang-Deployments ist ein Herzschlag)',
    extra: `Zu S1 bis S3: Miss in einem eigenen Playwright-Lauf bei 1440, 390 und 360 px auf https://www.schluesselmacher24.de/ nach. Öffne die Warenkorb-Schublade über den Kopf (Link mit aria-label „Warenkorb, …“). Danach: Escape, Lage, aria-hidden und inert der Schublade, document.activeElement nach dem Öffnen und nach dem Schließen, Klick auf den Hintergrund bei 390 und 360 px. Festgelegt ist in A-110 P6 und A-092-14 (grep in ENTSCHEIDUNGEN.md), wie die Schublade sich verhält. Prüfe mit git, ob das Verhalten schon in b231b0e so war (src/components/warenkorb/warenkorb-schublade.tsx). Zu V-02 bis V-04: Nur lesend bei Vercel über das MCP (ToolSearch „select:mcp__Vercel__list_deployment_events,mcp__Vercel__get_deployment“). Team <Team-Kennung über list_teams>, Projekt <Projekt-Kennung über list_projects>, Deployment dpl_911RBCLynCYSsdQ6LKitwXEmxrQe, Vorgänger dpl_8hSTTVktN5JAUrtCeWvWbWnVGPXW. Prüfe, ob die Node-Warnung schon im Vorgänger-Build stand und was package.json (engines) sowie die Projekteinstellung sagen. Ändere dort nichts.`,
  },
]

phase('Jury')
const ergebnisse = await parallel(GRUPPEN.map((g) => () =>
  agent(`${GEMEINSAM}\n\nDeine IDs: ${g.ids}\n\n${g.extra}`, { label: `jury:${g.key}`, phase: 'Jury', schema: URTEIL, model: 'opus' })
    .then((r) => ({ gruppe: g.key, ...r }))
))
return ergebnisse.filter(Boolean)
