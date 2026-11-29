import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Paket FA-INHALT-04B (Bilder, Teil B): Angaben zu Kennzeichen und Personen und die Fassung mit Wortmarke in der
 * Medienablage.
 *
 * Nur additiv (G6):
 * - „Auf dem Bild sind“ (Mehrfachauswahl): Typ `enum_medien_auf_dem_bild` und Tabelle `medien_auf_dem_bild`.
 * - Drei Haken an `medien` (Kennzeichen unkenntlich, Einwilligung liegt vor, Mit Wortmarke versehen), Standard aus.
 * - Bildgröße `wortmarke` (Spalten `sizes_wortmarke_*` und Index auf den Dateinamen).
 * Kundendateien und interne Dateien bleiben unberührt. `up` ist wiederholbar, `down` entfernt nur diese Teile (IF EXISTS).
 *
 * Startwert für den Bestand (`STARTWERT_AUF_DEM_BILD`): „Nichts davon“ bekommt nur ein Foto, das heute schon auf der
 * Seite steht, also einen Alternativtext hat und an einer öffentlichen Stelle hängt (Global „Bildstellen“,
 * Zylinderkatalog, Kategorien, Herstellerlogo mit Freigabe, veröffentlichte und nicht gelöschte Datensätze). Jedes
 * andere Foto bleibt ohne Angabe: Es erscheint nicht auf der Seite, und die Angabe ist beim nächsten Speichern Pflicht.
 */

/** Startwert „Nichts davon“ für Fotos, die heute schon auf der Seite stehen. Wiederholbar (nur Fotos ohne Angabe). */
export const STARTWERT_AUF_DEM_BILD = sql`
  WITH "auf_der_seite" ("id") AS (
    SELECT "bild_id" FROM "bildstellen_fotos"
    UNION SELECT "mess_grafik_bild_id" FROM "zylinderkatalog"
    UNION SELECT "mess_info_grafik_bild_id" FROM "zylinderkatalog"
    UNION SELECT "grafik_bild_id" FROM "zylinderkatalog_bauformen"
    UNION SELECT "info_grafik_bild_id" FROM "zylinderkatalog_bauformen"
    UNION SELECT "info_grafik_bild_id" FROM "zylinderkatalog_extras"
    UNION SELECT "info_grafik_bild_id" FROM "zylinderkatalog_funktionen"
    UNION SELECT "bild_bild_id" FROM "kategorien" WHERE "deleted_at" IS NULL
    UNION SELECT "seo_social_bild_bild_id" FROM "kategorien" WHERE "deleted_at" IS NULL
    UNION SELECT "logo_bild_id" FROM "hersteller" WHERE "logo_freigabe" = true AND "deleted_at" IS NULL
    UNION SELECT "seo_social_bild_bild_id" FROM "einsatzgebiete" WHERE "_status" = 'published' AND "deleted_at" IS NULL
    UNION SELECT "bild_bild_id" FROM "fahrzeugmarken" WHERE "_status" = 'published' AND "deleted_at" IS NULL
    UNION SELECT "seo_social_bild_bild_id" FROM "fahrzeugmarken" WHERE "_status" = 'published' AND "deleted_at" IS NULL
    UNION SELECT k."bild_id" FROM "fahrzeugmarken_modelle" k JOIN "fahrzeugmarken" e ON e."id" = k."_parent_id" WHERE e."_status" = 'published' AND e."deleted_at" IS NULL
    UNION SELECT "bild_bild_id" FROM "leistungsseiten" WHERE "_status" = 'published' AND "deleted_at" IS NULL
    UNION SELECT "seo_social_bild_bild_id" FROM "leistungsseiten" WHERE "_status" = 'published' AND "deleted_at" IS NULL
    UNION SELECT "code_fundstelle_bild_id" FROM "produkte" WHERE "_status" = 'published' AND "deleted_at" IS NULL
    UNION SELECT "produktbild_bild_id" FROM "produkte" WHERE "_status" = 'published' AND "deleted_at" IS NULL
    UNION SELECT "seo_social_bild_bild_id" FROM "produkte" WHERE "_status" = 'published' AND "deleted_at" IS NULL
    UNION SELECT k."medien_id" FROM "produkte_rels" k JOIN "produkte" e ON e."id" = k."parent_id" WHERE e."_status" = 'published' AND e."deleted_at" IS NULL
    UNION SELECT k."bild_id" FROM "produkte_varianten" k JOIN "produkte" e ON e."id" = k."_parent_id" WHERE e."_status" = 'published' AND e."deleted_at" IS NULL
    UNION SELECT "bild_bild_id" FROM "ratgeber" WHERE "_status" = 'published' AND "deleted_at" IS NULL
    UNION SELECT "seo_social_bild_bild_id" FROM "ratgeber" WHERE "_status" = 'published' AND "deleted_at" IS NULL
    UNION SELECT "seo_social_bild_bild_id" FROM "seiten" WHERE "_status" = 'published'
    UNION SELECT k."bild_bild_id" FROM "seiten_abschnitte" k JOIN "seiten" e ON e."id" = k."_parent_id" WHERE e."_status" = 'published'
    UNION SELECT "seo_social_bild_bild_id" FROM "tutorials" WHERE "_status" = 'published' AND "deleted_at" IS NULL
    UNION SELECT "video_vorschaubild_id" FROM "tutorials" WHERE "_status" = 'published' AND "deleted_at" IS NULL
    UNION SELECT k."bild_bild_id" FROM "tutorials_schritte" k JOIN "tutorials" e ON e."id" = k."_parent_id" WHERE e."_status" = 'published' AND e."deleted_at" IS NULL
    UNION SELECT "vorher_bild_id" FROM "umbau_beispiele" WHERE "_status" = 'published' AND "deleted_at" IS NULL
    UNION SELECT "nachher_bild_id" FROM "umbau_beispiele" WHERE "_status" = 'published' AND "deleted_at" IS NULL
  )
  INSERT INTO "medien_auf_dem_bild" ("order", "parent_id", "value")
  SELECT 1, m."id", 'nichts' FROM "medien" m
  WHERE m."id" IN (SELECT "id" FROM "auf_der_seite" WHERE "id" IS NOT NULL)
    AND regexp_replace(coalesce(m."alt", ''), '[[:space:]]', '', 'g') <> ''
    AND NOT EXISTS (SELECT 1 FROM "medien_auf_dem_bild" a WHERE a."parent_id" = m."id");`

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  // Wiederholbar (IF NOT EXISTS, doppelte Typen und Fremdschlüssel übersprungen): Der Migrationstest der Tutorials
  // spielt spätere Migrationen, die Tutorials-Tabellen nennen, erneut vor; diese nennt sie im Startwert.
  await db.execute(sql`
   DO $$ BEGIN
    CREATE TYPE "public"."enum_medien_auf_dem_bild" AS ENUM('nichts', 'kennzeichen', 'personen');
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;
  CREATE TABLE IF NOT EXISTS "medien_auf_dem_bild" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_medien_auf_dem_bild",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  ALTER TABLE "medien" ADD COLUMN IF NOT EXISTS "kennzeichen_unkenntlich" boolean DEFAULT false;
  ALTER TABLE "medien" ADD COLUMN IF NOT EXISTS "einwilligung_liegt_vor" boolean DEFAULT false;
  ALTER TABLE "medien" ADD COLUMN IF NOT EXISTS "mit_wortmarke" boolean DEFAULT false;
  ALTER TABLE "medien" ADD COLUMN IF NOT EXISTS "sizes_wortmarke_url" varchar;
  ALTER TABLE "medien" ADD COLUMN IF NOT EXISTS "sizes_wortmarke_width" numeric;
  ALTER TABLE "medien" ADD COLUMN IF NOT EXISTS "sizes_wortmarke_height" numeric;
  ALTER TABLE "medien" ADD COLUMN IF NOT EXISTS "sizes_wortmarke_mime_type" varchar;
  ALTER TABLE "medien" ADD COLUMN IF NOT EXISTS "sizes_wortmarke_filesize" numeric;
  ALTER TABLE "medien" ADD COLUMN IF NOT EXISTS "sizes_wortmarke_filename" varchar;
  DO $$ BEGIN
    ALTER TABLE "medien_auf_dem_bild" ADD CONSTRAINT "medien_auf_dem_bild_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."medien"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;
  CREATE INDEX IF NOT EXISTS "medien_auf_dem_bild_order_idx" ON "medien_auf_dem_bild" USING btree ("order");
  CREATE INDEX IF NOT EXISTS "medien_auf_dem_bild_parent_idx" ON "medien_auf_dem_bild" USING btree ("parent_id");
  CREATE INDEX IF NOT EXISTS "medien_sizes_wortmarke_sizes_wortmarke_filename_idx" ON "medien" USING btree ("sizes_wortmarke_filename");`)
  await db.execute(STARTWERT_AUF_DEM_BILD)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // Reihenfolge der Abnahme: zuerst Fremdschlüssel und Indizes (IF EXISTS), dann die Spalten, dann die Tabelle,
  // zuletzt der Typ.
  await db.execute(sql`
   ALTER TABLE IF EXISTS "medien_auf_dem_bild" DROP CONSTRAINT IF EXISTS "medien_auf_dem_bild_parent_fk";
  DROP INDEX IF EXISTS "medien_auf_dem_bild_order_idx";
  DROP INDEX IF EXISTS "medien_auf_dem_bild_parent_idx";
  DROP INDEX IF EXISTS "medien_sizes_wortmarke_sizes_wortmarke_filename_idx";
  ALTER TABLE IF EXISTS "medien" DROP COLUMN IF EXISTS "kennzeichen_unkenntlich";
  ALTER TABLE IF EXISTS "medien" DROP COLUMN IF EXISTS "einwilligung_liegt_vor";
  ALTER TABLE IF EXISTS "medien" DROP COLUMN IF EXISTS "mit_wortmarke";
  ALTER TABLE IF EXISTS "medien" DROP COLUMN IF EXISTS "sizes_wortmarke_url";
  ALTER TABLE IF EXISTS "medien" DROP COLUMN IF EXISTS "sizes_wortmarke_width";
  ALTER TABLE IF EXISTS "medien" DROP COLUMN IF EXISTS "sizes_wortmarke_height";
  ALTER TABLE IF EXISTS "medien" DROP COLUMN IF EXISTS "sizes_wortmarke_mime_type";
  ALTER TABLE IF EXISTS "medien" DROP COLUMN IF EXISTS "sizes_wortmarke_filesize";
  ALTER TABLE IF EXISTS "medien" DROP COLUMN IF EXISTS "sizes_wortmarke_filename";
  DROP TABLE IF EXISTS "medien_auf_dem_bild" CASCADE;
  DROP TYPE IF EXISTS "public"."enum_medien_auf_dem_bild";`)
}
