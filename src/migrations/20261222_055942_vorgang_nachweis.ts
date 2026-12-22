import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * E-07: Stand des Berechtigungsnachweises am Vorgang („fehlt“, „liegt vor, bitte prüfen“, „geprüft“). Ohne Vorgabe:
 * Bestehende Vorgänge bleiben leer, die Vorgangsseite leitet dort aus den Unterlagen ab, ob etwas fehlt.
 *
 * Nur additiv (G6): ein Auswahltyp, eine Spalte, ein Index. `up` ist wiederholbar, `down` entfernt nur diese drei. Von
 * Hand nach dem Muster von 20261222_005511_schluesselprofil geschrieben, Schnappschuss ebenso.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  DO $$ BEGIN
    CREATE TYPE "public"."enum_vorgaenge_nachweis" AS ENUM('fehlt', 'liegt-vor', 'geprueft');
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;
  ALTER TABLE "vorgaenge" ADD COLUMN IF NOT EXISTS "nachweis" "enum_vorgaenge_nachweis";
  CREATE INDEX IF NOT EXISTS "vorgaenge_nachweis_idx" ON "vorgaenge" USING btree ("nachweis");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP INDEX IF EXISTS "vorgaenge_nachweis_idx";
  ALTER TABLE "vorgaenge" DROP COLUMN IF EXISTS "nachweis";
  DROP TYPE IF EXISTS "public"."enum_vorgaenge_nachweis";`)
}
