import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * A-202: Grundpreise ABUS Magtec 2500 und Aufpreis der Freilaufkupplung im Global „Zylindersysteme“. Die Spalten bleiben
 * leer, bis der Seed die Startwerte einträgt (`magtecAbgleichen` in src/payload/seed.ts); bis dahin gelten die aus
 * content/abus-magtec.json.
 *
 * Nur additiv (G6): vier Spalten, `up` ist wiederholbar, `down` entfernt nur diese vier. Aus dem Entwurf der Payload-CLI;
 * die Umbenennung zweier älterer Fremdschlüssel, die sie nebenbei vorschlug, ist nicht übernommen, auch nicht im
 * Schnappschuss.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "zylindersysteme" ADD COLUMN IF NOT EXISTS "abus_magtec_magtec2500_doppelzylinder" numeric;
  ALTER TABLE "zylindersysteme" ADD COLUMN IF NOT EXISTS "abus_magtec_magtec2500_knaufzylinder" numeric;
  ALTER TABLE "zylindersysteme" ADD COLUMN IF NOT EXISTS "abus_magtec_magtec2500_halbzylinder" numeric;
  ALTER TABLE "zylindersysteme" ADD COLUMN IF NOT EXISTS "abus_magtec_freilauf_aufpreis" numeric;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "zylindersysteme" DROP COLUMN IF EXISTS "abus_magtec_magtec2500_doppelzylinder";
  ALTER TABLE "zylindersysteme" DROP COLUMN IF EXISTS "abus_magtec_magtec2500_knaufzylinder";
  ALTER TABLE "zylindersysteme" DROP COLUMN IF EXISTS "abus_magtec_magtec2500_halbzylinder";
  ALTER TABLE "zylindersysteme" DROP COLUMN IF EXISTS "abus_magtec_freilauf_aufpreis";`)
}
