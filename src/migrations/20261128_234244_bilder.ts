import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Paket FA-INHALT-04 (Teil A): eigene Fotos für die Bildstellen, die heute nur gezeichnet werden.
 *
 * Nur additiv (G6):
 * - Global „Bildstellen“ (Gruppe Inhalte): eine Tabelle für das Global, eine für die Zeilen (Stelle und Foto), dazu
 *   die Auswahl der Stellen als Typ. Die Stellen stehen fest im Code (src/lib/data/bildstellen-liste.ts).
 * - Fahrzeugmarken: je Modell ein freiwilliges Foto der Modellseite (`bild_id`), auch in den Fassungen.
 * Bestehende Tabellen und Werte bleiben unberührt; die Migration legt keine Werte an. Ohne Eintrag zeigt jede
 * Stelle ihre Zeichnung.
 */

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_bildstellen_fotos_stelle" AS ENUM('startseite-kopf', 'autoschluessel-bart-zeichnung', 'autoschluessel-transponder', 'autoschluessel-marken', 'autoschluessel-schluesselarten', 'autoschluessel-funkschluessel', 'autoschluessel-funkschluessel-aufbau', 'autoschluessel-kopieren', 'autoschluessel-kopieren-vergleich', 'autoschluessel-nachmachen', 'autoschluessel-programmieren', 'autoschluessel-bart-fraesen', 'autoschluessel-schluesselverlust', 'autoschluessel-smart-key', 'autoschluessel-smart-key-notschluessel', 'autoschluessel-fahrzeugoeffnung', 'autoschluessel-art-mechanisch', 'autoschluessel-art-funk', 'autoschluessel-art-klapp', 'autoschluessel-art-keyless', 'vorlage-transponder', 'gleichschliessend-kopf', 'gleichschliessend-schema', 'gleichschliessend-stifte', 'bks-pz-88-kopf', 'bks-pz-88-produkt', 'abus-magtec-kopf', 'abus-magtec-produkt', 'warenkorb-gleichschliessend', 'schliessanlagen-kopf', 'schliessanlagen-schliessstellen', 'schliessanlagen-schliessplan', 'schliessanlagen-sicherungskarte', 'schliessanlagen-info-gleichschliessung', 'schliessanlagen-info-z', 'schliessanlagen-info-hs', 'schliessanlagen-info-ghs', 'schliessanlagen-info-erweiterbar', 'schliessanlagen-erweiterbar', 'schliessanlagen-gleichschliessung', 'schliessanlagen-konfigurator-rechte', 'schliessanlagen-konfigurator-hauptschluessel', 'zutritt-werkstatt', 'zutritt-transponderverlust', 'zutritt-tuerenuebersicht', 'zutritt-hotels', 'zutritt-hotels-rezeption', 'zutritt-klinik', 'zutritt-behoerden', 'zutritt-gewerbe', 'tuer-schliesstechnik-kopf', 'sicherheitstechnik-hauseingang', 'sicherheitscheck-oeffnungen', 'standorte-kopf', 'kontakt-eingang', 'kontakt-anfahrt', 'vor-ort-montage');
  CREATE TABLE "bildstellen_fotos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"stelle" "enum_bildstellen_fotos_stelle" NOT NULL,
  	"bild_id" integer NOT NULL
  );
  
  CREATE TABLE "bildstellen" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "fahrzeugmarken_modelle" ADD COLUMN "bild_id" integer;
  ALTER TABLE "_fahrzeugmarken_v_version_modelle" ADD COLUMN "bild_id" integer;
  ALTER TABLE "bildstellen_fotos" ADD CONSTRAINT "bildstellen_fotos_bild_id_medien_id_fk" FOREIGN KEY ("bild_id") REFERENCES "public"."medien"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "bildstellen_fotos" ADD CONSTRAINT "bildstellen_fotos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."bildstellen"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "bildstellen_fotos_order_idx" ON "bildstellen_fotos" USING btree ("_order");
  CREATE INDEX "bildstellen_fotos_parent_id_idx" ON "bildstellen_fotos" USING btree ("_parent_id");
  CREATE INDEX "bildstellen_fotos_bild_idx" ON "bildstellen_fotos" USING btree ("bild_id");
  ALTER TABLE "fahrzeugmarken_modelle" ADD CONSTRAINT "fahrzeugmarken_modelle_bild_id_medien_id_fk" FOREIGN KEY ("bild_id") REFERENCES "public"."medien"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_fahrzeugmarken_v_version_modelle" ADD CONSTRAINT "_fahrzeugmarken_v_version_modelle_bild_id_medien_id_fk" FOREIGN KEY ("bild_id") REFERENCES "public"."medien"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "fahrzeugmarken_modelle_bild_idx" ON "fahrzeugmarken_modelle" USING btree ("bild_id");
  CREATE INDEX "_fahrzeugmarken_v_version_modelle_bild_idx" ON "_fahrzeugmarken_v_version_modelle" USING btree ("bild_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // Reihenfolge der Abnahme: zuerst Fremdschlüssel und Indizes (IF EXISTS), dann die Spalten, dann die Tabellen von
  // innen nach außen, zuletzt der Typ.
  await db.execute(sql`
   ALTER TABLE IF EXISTS "bildstellen_fotos" DROP CONSTRAINT IF EXISTS "bildstellen_fotos_bild_id_medien_id_fk";
  ALTER TABLE IF EXISTS "bildstellen_fotos" DROP CONSTRAINT IF EXISTS "bildstellen_fotos_parent_id_fk";
  ALTER TABLE IF EXISTS "fahrzeugmarken_modelle" DROP CONSTRAINT IF EXISTS "fahrzeugmarken_modelle_bild_id_medien_id_fk";
  ALTER TABLE IF EXISTS "_fahrzeugmarken_v_version_modelle" DROP CONSTRAINT IF EXISTS "_fahrzeugmarken_v_version_modelle_bild_id_medien_id_fk";
  DROP INDEX IF EXISTS "bildstellen_fotos_order_idx";
  DROP INDEX IF EXISTS "bildstellen_fotos_parent_id_idx";
  DROP INDEX IF EXISTS "bildstellen_fotos_bild_idx";
  DROP INDEX IF EXISTS "fahrzeugmarken_modelle_bild_idx";
  DROP INDEX IF EXISTS "_fahrzeugmarken_v_version_modelle_bild_idx";
  ALTER TABLE IF EXISTS "fahrzeugmarken_modelle" DROP COLUMN IF EXISTS "bild_id";
  ALTER TABLE IF EXISTS "_fahrzeugmarken_v_version_modelle" DROP COLUMN IF EXISTS "bild_id";
  DROP TABLE IF EXISTS "bildstellen_fotos" CASCADE;
  DROP TABLE IF EXISTS "bildstellen" CASCADE;
  DROP TYPE IF EXISTS "public"."enum_bildstellen_fotos_stelle";`)
}
