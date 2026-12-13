import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * A-166: WhatsApp-Nummer in den Einstellungen (Firma). Ist sie eingetragen, zeigt jede Seite den WhatsApp-Knopf.
 *
 * Nur additiv (G6): eine Spalte `firma_whatsapp`, ohne Standardwert. `up` ist wiederholbar, `down` entfernt nur
 * diese Spalte. Der Generator schlug zusätzlich vor, zwei Fremdschlüssel umzubenennen (neue Kürzungsregel für lange
 * Namen); das ist keine Änderung dieses Pakets und bleibt aus, ebenso im Schnappschuss.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "einstellungen" ADD COLUMN IF NOT EXISTS "firma_whatsapp" varchar;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "einstellungen" DROP COLUMN IF EXISTS "firma_whatsapp";`)
}
