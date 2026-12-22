import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Befüllung des Kundenkontos (E-14), eigener Block: beim Zusammenführen mit einer anderen Migration unverändert
 * übernehmen, nach dem Anlegen der Spalte "kontakt_email_schluessel".
 *
 * Schreibt an jeden vorhandenen Vorgang den Vergleichswert seiner E-Mail-Adresse: ohne Leerzeichen am Rand, A–Z klein.
 * Neue und geänderte Vorgänge bekommen ihn vom Hook am Feld. Beide Wege müssen gleich rechnen: `COLLATE "C"` ändert
 * wie `emailSchluessel()` in src/lib/konto/regeln.ts nur A–Z, gleich mit welcher Sprache die Datenbank läuft.
 * Wiederholbar: Geschrieben wird nur, wo der Wert fehlt oder abweicht. "updated_at" bleibt, wie es ist.
 */
const BEFUELLUNG = sql`
  UPDATE "vorgaenge"
  SET "kontakt_email_schluessel" = lower(btrim("kontakt_email") COLLATE "C")
  WHERE "kontakt_email" IS NOT NULL
    AND "kontakt_email_schluessel" IS DISTINCT FROM lower(btrim("kontakt_email") COLLATE "C");`

/**
 * REQ-56 Stufe 1, E-14: Kundenkonto mit Einmal-Link. Drei Tabellen (Konten, Links, Anmeldungen), eine Spalte mit Index
 * am Vorgang und die Verweise für die Bearbeitungssperren des Backends.
 *
 * Nur additiv (G6), `up` ist wiederholbar, `down` entfernt nur, was hier dazukam. Der Generator schlug wieder vor, zwei
 * Fremdschlüssel umzubenennen (siehe 20261213_195951_firma_whatsapp); das bleibt aus, ebenso im Schnappschuss.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE IF NOT EXISTS "kunden" (
    "id" serial PRIMARY KEY NOT NULL,
    "email" varchar NOT NULL,
    "email_schluessel" varchar NOT NULL,
    "letzte_anmeldung_am" timestamp(3) with time zone NOT NULL,
    "erinnert_am" timestamp(3) with time zone,
    "gesperrt" boolean DEFAULT false,
    "sperr_grund" varchar,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  CREATE TABLE IF NOT EXISTS "kundenlinks" (
    "id" serial PRIMARY KEY NOT NULL,
    "token_hash" varchar NOT NULL,
    "email_schluessel" varchar NOT NULL,
    "laeuft_ab_am" timestamp(3) with time zone NOT NULL,
    "verbraucht_am" timestamp(3) with time zone,
    "ziel" varchar NOT NULL,
    "versand" varchar,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  CREATE TABLE IF NOT EXISTS "kundensitzungen" (
    "id" serial PRIMARY KEY NOT NULL,
    "token_hash" varchar NOT NULL,
    "kunde_id" integer NOT NULL,
    "laeuft_ab_am" timestamp(3) with time zone NOT NULL,
    "beendet_am" timestamp(3) with time zone,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  ALTER TABLE "vorgaenge" ADD COLUMN IF NOT EXISTS "kontakt_email_schluessel" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "kunden_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "kundenlinks_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "kundensitzungen_id" integer;
  DO $$ BEGIN
    ALTER TABLE "kundensitzungen" ADD CONSTRAINT "kundensitzungen_kunde_id_kunden_id_fk" FOREIGN KEY ("kunde_id") REFERENCES "public"."kunden"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;
  DO $$ BEGIN
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_kunden_fk" FOREIGN KEY ("kunden_id") REFERENCES "public"."kunden"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;
  DO $$ BEGIN
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_kundenlinks_fk" FOREIGN KEY ("kundenlinks_id") REFERENCES "public"."kundenlinks"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;
  DO $$ BEGIN
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_kundensitzungen_fk" FOREIGN KEY ("kundensitzungen_id") REFERENCES "public"."kundensitzungen"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;
  CREATE UNIQUE INDEX IF NOT EXISTS "kunden_email_schluessel_idx" ON "kunden" USING btree ("email_schluessel");
  CREATE INDEX IF NOT EXISTS "kunden_letzte_anmeldung_am_idx" ON "kunden" USING btree ("letzte_anmeldung_am");
  CREATE INDEX IF NOT EXISTS "kunden_updated_at_idx" ON "kunden" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "kunden_created_at_idx" ON "kunden" USING btree ("created_at");
  CREATE UNIQUE INDEX IF NOT EXISTS "kundenlinks_token_hash_idx" ON "kundenlinks" USING btree ("token_hash");
  CREATE INDEX IF NOT EXISTS "kundenlinks_email_schluessel_idx" ON "kundenlinks" USING btree ("email_schluessel");
  CREATE INDEX IF NOT EXISTS "kundenlinks_laeuft_ab_am_idx" ON "kundenlinks" USING btree ("laeuft_ab_am");
  CREATE INDEX IF NOT EXISTS "kundenlinks_updated_at_idx" ON "kundenlinks" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "kundenlinks_created_at_idx" ON "kundenlinks" USING btree ("created_at");
  CREATE UNIQUE INDEX IF NOT EXISTS "kundensitzungen_token_hash_idx" ON "kundensitzungen" USING btree ("token_hash");
  CREATE INDEX IF NOT EXISTS "kundensitzungen_kunde_idx" ON "kundensitzungen" USING btree ("kunde_id");
  CREATE INDEX IF NOT EXISTS "kundensitzungen_laeuft_ab_am_idx" ON "kundensitzungen" USING btree ("laeuft_ab_am");
  CREATE INDEX IF NOT EXISTS "kundensitzungen_updated_at_idx" ON "kundensitzungen" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "kundensitzungen_created_at_idx" ON "kundensitzungen" USING btree ("created_at");
  CREATE INDEX IF NOT EXISTS "vorgaenge_kontakt_kontakt_email_schluessel_idx" ON "vorgaenge" USING btree ("kontakt_email_schluessel");
  CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_kunden_id_idx" ON "payload_locked_documents_rels" USING btree ("kunden_id");
  CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_kundenlinks_id_idx" ON "payload_locked_documents_rels" USING btree ("kundenlinks_id");
  CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_kundensitzungen_id_idx" ON "payload_locked_documents_rels" USING btree ("kundensitzungen_id");`)
  await db.execute(BEFUELLUNG)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "kunden_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "kundenlinks_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "kundensitzungen_id";
  ALTER TABLE "vorgaenge" DROP COLUMN IF EXISTS "kontakt_email_schluessel";
  DROP TABLE IF EXISTS "kundensitzungen";
  DROP TABLE IF EXISTS "kundenlinks";
  DROP TABLE IF EXISTS "kunden";`)
}
