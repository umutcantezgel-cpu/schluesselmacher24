export const meta = {
  name: 'sm24-livegang-anforderungen',
  description: 'Read-only: what the code expects from env vars, database, storage, mail and payment before go-live',
  phases: [{ title: 'Verstehen', detail: 'drei Leser, nur lesen, keine Befehle mit Wirkung' }],
}

const COMMON = `You are a READ-ONLY code reader in the repository at /home/user/schluesselmacher24 (Next.js + Payload CMS on Postgres, German code and docs).
Rules: only read files (Read, Grep, Glob, and Bash only for cat/grep/sed/ls). Do NOT run npm, node, builds, tests, git commands with side effects, or anything that writes. Do NOT open .env files or anything under _werkstatt/ausbau/daten. Never print secret values. Quote file paths with line numbers for every claim. If something is not in the code, say "nicht im Code" instead of guessing.`

const ENV_SCHEMA = {
  type: 'object',
  properties: {
    variablen: { type: 'array', items: { type: 'object', properties: {
      name: { type: 'string' },
      pflicht_in: { type: 'string', description: 'z.B. "voller Betrieb", "Vorschau mit Verwaltung", "nie", "Build"' },
      zweck: { type: 'string' },
      format: { type: 'string', description: 'erwartetes Format oder erlaubte Werte, Standardwert, Aliasnamen' },
      fehlt_dann: { type: 'string', description: 'Warnung, Abbruch, stiller Ersatz ...' },
      fundstelle: { type: 'string' },
    }, required: ['name', 'pflicht_in', 'zweck', 'format', 'fehlt_dann', 'fundstelle'] } },
    build_ablauf: { type: 'string', description: 'was scripts/build.mjs je Betriebsart tut, in Reihenfolge, mit Fundstellen' },
    livegang_pruefung: { type: 'string', description: 'was die Pflicht-/Livegang-Prüfung im vollen Betrieb verlangt' },
  },
  required: ['variablen', 'build_ablauf', 'livegang_pruefung'],
}

const DB_SCHEMA = {
  type: 'object',
  properties: {
    adapter_konfig: { type: 'string', description: 'Datei, Pool-Optionen, schemaName, prepare/pgbouncer, max connections' },
    url_verwendung: { type: 'string', description: 'wofür DATABASE_URL und DATABASE_URL_UNPOOLED jeweils benutzt werden (Laufzeit, Migration, Seed), Fallbacks' },
    ssl: { type: 'string', description: 'wie DATABASE_CA_CERT gelesen wird (Format, \\n-Ersatz, base64?), rejectUnauthorized, sslmode-Parameter in der URL, was ohne Zertifikat passiert' },
    rechte: { type: 'string', description: 'was die Migrationen und der Seed an Rechten brauchen: CREATE EXTENSION, Schemas, GRANT, RLS, Rollen-Namen wie postgres/anon/authenticated, Besitz von Tabellen' },
    supabase_hinweise: { type: 'string', description: 'alles Supabase-Spezifische aus Code und docs (Pooler, Ports, Region, Zeitlimits, Seed-Dauer, Wiederaufnahme)' },
    risiken_eigene_rolle: { type: 'string', description: 'würde eine eigene Login-Rolle statt postgres (nur Rechte auf Schema public) mit diesem Code funktionieren? Was spräche dagegen?' },
  },
  required: ['adapter_konfig', 'url_verwendung', 'ssl', 'rechte', 'supabase_hinweise', 'risiken_eigene_rolle'],
}

const DIENSTE_SCHEMA = {
  type: 'object',
  properties: {
    dateiablage: { type: 'string', description: 'STORAGE_*: Adapter, Endpoint-Format, forcePathStyle, Region, Bucket, Präfixe (kundendateien/), was ohne Dateiablage je Betriebsart passiert' },
    mail: { type: 'string', description: 'MAIL_*: Anbieter, Absender, Antwortadresse, Team-Adresse, MAIL_FROM_NAME, Testmail im Backend, was docs/betrieb/mail-einrichten.md zu Postfach/Zoho/Empfang sagt' },
    zahlung: { type: 'string', description: 'PAYMENT_*: Stripe-API-Version, Webhook-Pfad, behandelte Ereignisse, PAYMENT_METHODS-Werte, Unterscheidung sk_test/sk_live (Warnung, Sperre?), was im Vorschau-Modus passiert' },
    cron: { type: 'string', description: 'Cron-Routen aus vercel.json, CRON_SECRET-Prüfung, was sie tun' },
    adressen: { type: 'string', description: 'NEXT_PUBLIC_SITE_URL vs NEXT_PUBLIC_SERVER_URL: wofür jeweils (Canonical, Sitemap, Admin serverURL, CSRF/CORS, Mail-Links, Stripe-Rückkehr), Standardwerte, Folgen von www gegenüber ohne www' },
    erster_zugang: { type: 'string', description: 'SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD: wann angelegt, Rolle, was bei erneutem Build passiert, Passwort-vergessen-Ablauf' },
  },
  required: ['dateiablage', 'mail', 'zahlung', 'cron', 'adressen', 'erster_zugang'],
}

phase('Verstehen')
const [env, db, dienste] = await parallel([
  () => agent(`${COMMON}

Task: list EVERY environment variable the app reads and when it is required. Start with src/lib/umgebung.ts (read it completely), then scripts/build.mjs, scripts/schaufenster.json, vercel.json, docs/LIVEGANG.md (variables section), any .env.example, and grep -rn "process.env" src scripts (exclude node_modules). The three modes are: Schaufenster (no database), "Vorschau mit Verwaltung" (database set, switch on), "voller Betrieb" (switch off). Also describe what scripts/build.mjs does in each mode and what the go-live check (Livegang-Prüfung / Pflichtprüfung) requires in full mode.`, { label: 'Variablen und Build', phase: 'Verstehen', schema: ENV_SCHEMA, model: 'haiku' }),
  () => agent(`${COMMON}

Task: explain exactly how the app connects to Postgres. Find the Payload config (grep -rn "postgresAdapter" src) and every use of DATABASE_URL, DATABASE_URL_UNPOOLED, DATABASE_CA_CERT. Read the migrations directory (find it via grep for "migrations" in the payload config) and grep the migrations and seed scripts for: CREATE EXTENSION, CREATE SCHEMA, GRANT, ROW LEVEL SECURITY, "postgres", "anon", "authenticated", "service_role", OWNER. Read docs/LIVEGANG.md and docs/betrieb/*.md parts about Supabase. Answer whether a dedicated login role (not the postgres role) that owns everything it creates in schema public would work with this code, connecting through the Supabase Supavisor pooler (transaction mode 6543 for DATABASE_URL, session mode 5432 for DATABASE_URL_UNPOOLED).`, { label: 'Datenbank', phase: 'Verstehen', schema: DB_SCHEMA, model: 'haiku' }),
  () => agent(`${COMMON}

Task: explain how file storage, mail, payment, cron jobs, public URLs and the first admin account work. Grep for STORAGE_, MAIL_, PAYMENT_, CRON_SECRET, NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_SERVER_URL, SEED_ADMIN in src and scripts. Read docs/betrieb/mail-einrichten.md, docs/LIVEGANG.md and vercel.json. For payment, find the Stripe webhook route and the list of handled event types, the pinned API version, and whether the code treats sk_test and sk_live keys differently.`, { label: 'Dienste', phase: 'Verstehen', schema: DIENSTE_SCHEMA, model: 'haiku' }),
])
return { env, db, dienste }
