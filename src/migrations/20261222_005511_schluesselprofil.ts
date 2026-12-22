import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * REQ-42 Stufe 2: Schlüsselprofil der Schließanlagen in den Einstellungen. Vorgabe ist das Werksprofil, damit ändert
 * sich auf der Seite nichts; das Eigenprofil gilt erst mit dem Text, den der Inhaber dazu pflegt.
 *
 * Nur additiv (G6): ein Auswahltyp und zwei Spalten. `up` ist wiederholbar, `down` entfernt nur diese drei. Der
 * Generator schlug wieder vor, zwei Fremdschlüssel umzubenennen (siehe 20261213_195951_firma_whatsapp); das bleibt
 * aus, ebenso im Schnappschuss.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  DO $$ BEGIN
    CREATE TYPE "public"."enum_einstellungen_schliessanlagen_profil" AS ENUM('werksprofil', 'eigenprofil');
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;
  ALTER TABLE "einstellungen" ADD COLUMN IF NOT EXISTS "schliessanlagen_profil" "enum_einstellungen_schliessanlagen_profil" DEFAULT 'werksprofil';
  ALTER TABLE "einstellungen" ADD COLUMN IF NOT EXISTS "schliessanlagen_eigenprofil_text" varchar;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "einstellungen" DROP COLUMN IF EXISTS "schliessanlagen_eigenprofil_text";
  ALTER TABLE "einstellungen" DROP COLUMN IF EXISTS "schliessanlagen_profil";
  DROP TYPE IF EXISTS "public"."enum_einstellungen_schliessanlagen_profil";`)
}
