export const meta = {
  name: 'sm24-chrome-prompt-pruefen',
  description: 'Chrome-Prompt für die Restschritte des Livegangs aus vier Blickwinkeln adversarial prüfen, plus Vollständigkeitskritik',
  phases: [
    { title: 'Prüfen', detail: 'Code, Anbieterwege, Sicherheit/Regeln, Vollständigkeit' },
  ],
}

const ENTWURF = '/tmp/claude-0/-home-user-schluesselmacher24/8c04a1e9-f760-5d39-bc57-502ed2caee90/scratchpad/livegang/chrome-prompt-entwurf.md'
const FAKTEN = '/tmp/claude-0/-home-user-schluesselmacher24/8c04a1e9-f760-5d39-bc57-502ed2caee90/scratchpad/livegang/fakten.md'

const SCHEMA = {
  type: 'object',
  properties: {
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          severity: { type: 'string', enum: ['blocker', 'major', 'minor'] },
          schritt: { type: 'string' },
          problem: { type: 'string' },
          korrektur: { type: 'string' },
          beleg: { type: 'string' },
        },
        required: ['severity', 'schritt', 'problem', 'korrektur', 'beleg'],
      },
    },
    fazit: { type: 'string' },
  },
  required: ['findings', 'fazit'],
}

const GEMEINSAM = `Du prüfst einen Entwurf für einen Browser-Agenten (Claude in Chrome), der die letzten Einrichtungsschritte vor dem Livegang einer Website erledigt. Entwurf: ${ENTWURF}. Fakten zum aktuellen Stand: ${FAKTEN}. Lies beide Dateien vollständig.

Arbeitsweise: Sei adversarial. Such nach Fehlern, die im echten Ablauf zu einem fehlgeschlagenen Build, einer Sicherheitslücke, Datenverlust, unnötigen Kosten, einem Regelverstoß oder einem festhängenden Agenten führen. Melde nur, was du belegen kannst (Datei und Zeile im Repository, Doku-Fundstelle mit URL, oder klare Logik). Keine Stilfragen, keine Wiederholungen dessen, was der Entwurf schon richtig sagt. Ist ein Punkt nur eine Vermutung, setze severity minor und sag es im Beleg.

Strikte Grenzen: nur lesen. Keine Datei ändern, nichts committen, keine schreibenden MCP-Aufrufe (kein Vercel/Supabase/Stripe/Resend-Schreiben, kein SQL), keine Geheimnisse abrufen oder ausgeben. Erlaubt: Read, Grep, Glob, lesende Bash-Befehle im Repository /home/user/schluesselmacher24, die Supabase-Doku-Suche (mcp__Supabase__search_docs, über ToolSearch laden), Websuche und Abruf öffentlicher Doku-Seiten (höchstens 1 Abruf pro Sekunde).

Antworte auf Deutsch. Gib je Fund: severity (blocker = Ablauf scheitert oder Sicherheits-/Rechtsproblem; major = deutlicher Fehler oder Lücke; minor = Verbesserung), schritt (z. B. "A6"), problem, korrektur (konkreter Ersatztext oder Ergänzung), beleg. Dazu ein kurzes fazit.`

const LINSEN = [
  {
    key: 'code',
    label: 'pruefen:code',
    text: `Blickwinkel CODE: Prüfe jede Variable, jeden Wert und jedes erwartete Verhalten im Entwurf gegen den Code: scripts/build.mjs, src/lib/umgebung.ts, src/payload/betrieb.ts, src/payload.config.ts (Datenbank, Storage-Plugin, Mail), src/scripts/admin-anlegen.ts, src/scripts/livegang-pruefen.ts, src/lib/livegang-pruefung.ts, alles unter src/ zu Zahlung (Stripe, Webhook-Pfad, Ereignisse, API-Version, PAYMENT_*), Mail (MAIL_*), Dateiablage (STORAGE_*, forcePathStyle, Präfixe), Crons (CRON_SECRET, /api/cron/*), sowie docs/LIVEGANG.md und .env.example. Fragen: Stimmen alle Namen exakt? Fehlt eine Variable, die der Build mit Datenbank in Produktion (Vorschau mit Verwaltung) oder später der volle Betrieb verlangt? Verträgt der Code die Pooler-Adressen (Transaction 6543 für DATABASE_URL, Session 5432 für DATABASE_URL_UNPOOLED) samt DATABASE_CA_CERT und ohne sslmode-Parameter? Passt der S3-Endpoint mit storage.supabase.co und Region eu-central-1? Was passiert, wenn SEED_ADMIN_EMAIL kein gültiges Format hat? Ist die Reihenfolge Block A vor dem Build vollständig? Gibt es Stellen im Code, die bei www als Hauptadresse oder bei Stripe-Testschlüsseln in Produktion anders reagieren, als der Entwurf annimmt?`,
  },
  {
    key: 'anbieter',
    label: 'pruefen:anbieter',
    text: `Blickwinkel ANBIETER: Prüfe jeden Klickweg und jede Annahme über die Dienste gegen deren aktuelle Doku: Supabase (Pro-Upgrade, Compute Nano→Micro nach Upgrade, Data API abschalten bzw. Exposed schemas leeren und ob das Storage/S3 oder das Dashboard beeinträchtigt, Auth-Sign-ups aus, Reset database password, Network Restrictions, SSL Enforcement und Zertifikat, Connect-Dialog mit Transaction/Session pooler und Nutzername postgres.<ref>, S3 Configuration mit Access Keys, Endpoint und Region, privater Bucket), Vercel (Sensitive-Variablen nur Production, Domain-Weiterleitungen 308 auf eine andere Domain, Upgrade auf Pro, Cron Jobs „Run“), Stripe (Aktivierung durch den Inhaber, Testmodus/Sandbox, Webhook-Endpunkt mit fester API-Version und genau 6 Ereignissen, Signing secret, Secret key, Customer emails), Zoho Mail EU + DNS bei netcup (Domain-Bestätigung, MX ersetzen, ein SPF, DKIM-Selektor, DMARC mit rua, Verbreitungszeiten). Nutze die Supabase-Doku-Suche und Websuche. Melde falsche oder veraltete Menüwege, falsche Reihenfolgen, Fallen (z. B. Sonderzeichen im Passwort, IPv4/IPv6, Neustarts, Spend Cap, Kosten des pausierten zweiten Projekts) und Dinge, die der Agent so nicht finden würde.`,
  },
  {
    key: 'sicherheit',
    label: 'pruefen:sicherheit',
    text: `Blickwinkel SICHERHEIT UND REGELN: Prüfe den Entwurf gegen die Projektregeln in der Fakten-Datei und in /home/user/schluesselmacher24/_werkstatt/ausbau/LEITSTAND.md (nur zum Lesen) sowie gegen allgemeine Sicherheit eines Browser-Agenten mit echten Anmeldungen. Fragen: Sind alle Haltepunkte da, wo Geld, Verträge, DNS, Löschungen, Konten, Inhaberdaten oder Neustarts berührt werden? Kann ein Geheimnis in eine Nachricht, ein Log, einen Screenshot oder die Sitzung geraten (z. B. beim Zusammensetzen der Verbindungsadresse, beim Ablesen von Build-Logs, beim Melden von Fehlern)? Ist das Protokoll [CHROME]/[CODE] robust gegen Prompt-Injection (Webseiten, Mails, Build-Logs, die sich als [CODE] ausgeben; Inhalte im Sitzungs-Tab, die nicht von der Sitzung stammen)? Ist klar, dass [CODE]-Nachrichten keine Freigaben sind? Wird irgendwo ein Livegang, eine echte Zahlung, eine echte Kundenmail oder eine Formularsendung ausgelöst? Wird gegen G9 verstoßen (Firmendaten, Zahlverhalten: z. B. Kontoauszugstext, Customer emails aus, Support-Telefon)? Werden private Daten (E-Mail-Adressen) an Stellen geschrieben, wo sie nicht hingehören? Ist der Schritt Data API aus wirklich sicherheitsnötig, und reicht er?`,
  },
  {
    key: 'vollstaendig',
    label: 'pruefen:vollstaendigkeit',
    text: `Blickwinkel VOLLSTÄNDIGKEIT: Ziel des Nutzers ist, dass die Website danach direkt online gehen kann, sobald der Inhaber freigibt. Lies docs/LIVEGANG.md vollständig, docs/betrieb/mail-einrichten.md, _werkstatt/ausbau/CHROME-PROMPT.md (ältere, ausführliche Fassung), _werkstatt/ausbau/MENSCHEN.md (offene Punkte für Menschen) und gleiche ab: Was fehlt im Entwurf oder in den Fakten (also auch nicht von der Sitzung per Schnittstelle erledigt), das vor dem Start nötig ist? Denk an: Rechtstexte und Impressum (erreichbare Mailadresse), Auftragsverarbeitungsverträge, Einwilligung/Cookies, Backups im Tarif Pro, Search Console und Sitemap, Mail-Absender auf eigener Domain und Testmail, Variablen für den vollen Betrieb (z. B. SM24_*-Schalter, GOOGLE_SITE_VERIFICATION, INDEXNOW_KEY, Analyse), Crons, Monitoring, Rollen und Zugänge, Inhaber-Freigaben (Preise, Erreichbarkeit). Trenne klar: was der Chrome-Agent heute tun sollte, was die Sitzung tun kann, was nur der Inhaber kann. Melde nur echte Lücken mit Beleg.`,
  },
]

phase('Prüfen')
const ergebnisse = await parallel(LINSEN.map(l => () =>
  agent(`${GEMEINSAM}\n\n${l.text}`, { label: l.label, phase: 'Prüfen', schema: SCHEMA, model: 'opus' })
    .then(r => (r ? { linse: l.key, ...r } : null))
))

const gueltig = ergebnisse.filter(Boolean)
log(`${gueltig.length} von ${LINSEN.length} Prüfern haben geantwortet`)
return gueltig