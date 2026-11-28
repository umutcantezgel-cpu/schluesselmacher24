import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Paket FA-SEO-01D: Feld „Canonical (nur bei Bedarf)“ in der Feldgruppe `seo` (seoFeld, src/payload/fields/gemeinsam.ts).
 *
 * Nur additiv (G6): je Sammlung mit SEO-Angaben eine freiwillige Textspalte `seo_canonical`, dazu
 * `version_seo_canonical` in der Versionstabelle. Betroffen sind die acht Sammlungen, die seoFeld() nutzen:
 * Produkte, Kategorien, Fahrzeugmarken, Seiten, Leistungsseiten, Ratgeber, Tutorials, Einsatzgebiete.
 * Keine Werte, kein Standardwert: Ohne Eintrag gilt wie bisher die berechnete Adresse der Seite.
 * `up` ist wiederholbar (IF NOT EXISTS), `down` entfernt nur diese Spalten (IF EXISTS).
 */

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "produkte" ADD COLUMN IF NOT EXISTS "seo_canonical" varchar;
  ALTER TABLE "_produkte_v" ADD COLUMN IF NOT EXISTS "version_seo_canonical" varchar;
  ALTER TABLE "kategorien" ADD COLUMN IF NOT EXISTS "seo_canonical" varchar;
  ALTER TABLE "_kategorien_v" ADD COLUMN IF NOT EXISTS "version_seo_canonical" varchar;
  ALTER TABLE "fahrzeugmarken" ADD COLUMN IF NOT EXISTS "seo_canonical" varchar;
  ALTER TABLE "_fahrzeugmarken_v" ADD COLUMN IF NOT EXISTS "version_seo_canonical" varchar;
  ALTER TABLE "seiten" ADD COLUMN IF NOT EXISTS "seo_canonical" varchar;
  ALTER TABLE "_seiten_v" ADD COLUMN IF NOT EXISTS "version_seo_canonical" varchar;
  ALTER TABLE "leistungsseiten" ADD COLUMN IF NOT EXISTS "seo_canonical" varchar;
  ALTER TABLE "_leistungsseiten_v" ADD COLUMN IF NOT EXISTS "version_seo_canonical" varchar;
  ALTER TABLE "ratgeber" ADD COLUMN IF NOT EXISTS "seo_canonical" varchar;
  ALTER TABLE "_ratgeber_v" ADD COLUMN IF NOT EXISTS "version_seo_canonical" varchar;
  ALTER TABLE "tutorials" ADD COLUMN IF NOT EXISTS "seo_canonical" varchar;
  ALTER TABLE "_tutorials_v" ADD COLUMN IF NOT EXISTS "version_seo_canonical" varchar;
  ALTER TABLE "einsatzgebiete" ADD COLUMN IF NOT EXISTS "seo_canonical" varchar;
  ALTER TABLE "_einsatzgebiete_v" ADD COLUMN IF NOT EXISTS "version_seo_canonical" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "produkte" DROP COLUMN IF EXISTS "seo_canonical";
  ALTER TABLE "_produkte_v" DROP COLUMN IF EXISTS "version_seo_canonical";
  ALTER TABLE "kategorien" DROP COLUMN IF EXISTS "seo_canonical";
  ALTER TABLE "_kategorien_v" DROP COLUMN IF EXISTS "version_seo_canonical";
  ALTER TABLE "fahrzeugmarken" DROP COLUMN IF EXISTS "seo_canonical";
  ALTER TABLE "_fahrzeugmarken_v" DROP COLUMN IF EXISTS "version_seo_canonical";
  ALTER TABLE "seiten" DROP COLUMN IF EXISTS "seo_canonical";
  ALTER TABLE "_seiten_v" DROP COLUMN IF EXISTS "version_seo_canonical";
  ALTER TABLE "leistungsseiten" DROP COLUMN IF EXISTS "seo_canonical";
  ALTER TABLE "_leistungsseiten_v" DROP COLUMN IF EXISTS "version_seo_canonical";
  ALTER TABLE "ratgeber" DROP COLUMN IF EXISTS "seo_canonical";
  ALTER TABLE "_ratgeber_v" DROP COLUMN IF EXISTS "version_seo_canonical";
  ALTER TABLE "tutorials" DROP COLUMN IF EXISTS "seo_canonical";
  ALTER TABLE "_tutorials_v" DROP COLUMN IF EXISTS "version_seo_canonical";
  ALTER TABLE "einsatzgebiete" DROP COLUMN IF EXISTS "seo_canonical";
  ALTER TABLE "_einsatzgebiete_v" DROP COLUMN IF EXISTS "version_seo_canonical";`)
}
