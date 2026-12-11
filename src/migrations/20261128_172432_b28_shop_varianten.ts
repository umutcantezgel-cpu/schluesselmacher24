import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Paket B28-SHOP-01: Varianten für Standardartikel (Reiter „Varianten“ unter Shop › Artikel).
 *
 * Nur additiv (G6): zwei neue Tabellen für Merkmale und Variantenzeilen, dieselben für den Versionsverlauf und
 * je eine Werteliste der Verfügbarkeit. Die Werte eines Merkmals liegen als Mehrfachtext in der vorhandenen
 * Tabelle `produkte_texts`; die Angabe „Varianten“ in der Liste ist virtuell und braucht keine Spalte.
 * Bestehende Artikel haben keine Zeilen und verhalten sich wie bisher.
 *
 * Teil B (Kachel „Onlineshop“, Shop-Kategorien) braucht keine Schemaänderung: Symbol „warenkorb“, Bereich und
 * Navigationsgruppe gibt es schon; die neuen Datensätze legt der Seed an (wie bei FA-SOFORT-05).
 */
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_produkte_varianten_verfuegbarkeit" AS ENUM('lieferbar', 'auf-anfrage', 'nicht-lieferbar');
  CREATE TYPE "public"."enum__produkte_v_version_varianten_verfuegbarkeit" AS ENUM('lieferbar', 'auf-anfrage', 'nicht-lieferbar');
  CREATE TABLE "produkte_varianten_merkmale" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar
  );
  
  CREATE TABLE "produkte_varianten" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"wert1" varchar,
  	"wert2" varchar,
  	"wert3" varchar,
  	"preis" numeric,
  	"verfuegbarkeit" "enum_produkte_varianten_verfuegbarkeit" DEFAULT 'lieferbar',
  	"artikelnummer" varchar,
  	"bild_id" integer,
  	"max_menge" numeric
  );
  
  CREATE TABLE "_produkte_v_version_varianten_merkmale" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_produkte_v_version_varianten" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"wert1" varchar,
  	"wert2" varchar,
  	"wert3" varchar,
  	"preis" numeric,
  	"verfuegbarkeit" "enum__produkte_v_version_varianten_verfuegbarkeit" DEFAULT 'lieferbar',
  	"artikelnummer" varchar,
  	"bild_id" integer,
  	"max_menge" numeric,
  	"_uuid" varchar
  );
  
  ALTER TABLE "produkte_varianten_merkmale" ADD CONSTRAINT "produkte_varianten_merkmale_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."produkte"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "produkte_varianten" ADD CONSTRAINT "produkte_varianten_bild_id_medien_id_fk" FOREIGN KEY ("bild_id") REFERENCES "public"."medien"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "produkte_varianten" ADD CONSTRAINT "produkte_varianten_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."produkte"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_produkte_v_version_varianten_merkmale" ADD CONSTRAINT "_produkte_v_version_varianten_merkmale_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_produkte_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_produkte_v_version_varianten" ADD CONSTRAINT "_produkte_v_version_varianten_bild_id_medien_id_fk" FOREIGN KEY ("bild_id") REFERENCES "public"."medien"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_produkte_v_version_varianten" ADD CONSTRAINT "_produkte_v_version_varianten_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_produkte_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "produkte_varianten_merkmale_order_idx" ON "produkte_varianten_merkmale" USING btree ("_order");
  CREATE INDEX "produkte_varianten_merkmale_parent_id_idx" ON "produkte_varianten_merkmale" USING btree ("_parent_id");
  CREATE INDEX "produkte_varianten_order_idx" ON "produkte_varianten" USING btree ("_order");
  CREATE INDEX "produkte_varianten_parent_id_idx" ON "produkte_varianten" USING btree ("_parent_id");
  CREATE INDEX "produkte_varianten_bild_idx" ON "produkte_varianten" USING btree ("bild_id");
  CREATE INDEX "_produkte_v_version_varianten_merkmale_order_idx" ON "_produkte_v_version_varianten_merkmale" USING btree ("_order");
  CREATE INDEX "_produkte_v_version_varianten_merkmale_parent_id_idx" ON "_produkte_v_version_varianten_merkmale" USING btree ("_parent_id");
  CREATE INDEX "_produkte_v_version_varianten_order_idx" ON "_produkte_v_version_varianten" USING btree ("_order");
  CREATE INDEX "_produkte_v_version_varianten_parent_id_idx" ON "_produkte_v_version_varianten" USING btree ("_parent_id");
  CREATE INDEX "_produkte_v_version_varianten_bild_idx" ON "_produkte_v_version_varianten" USING btree ("bild_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "produkte_varianten_merkmale" CASCADE;
  DROP TABLE "produkte_varianten" CASCADE;
  DROP TABLE "_produkte_v_version_varianten_merkmale" CASCADE;
  DROP TABLE "_produkte_v_version_varianten" CASCADE;
  DROP TYPE "public"."enum_produkte_varianten_verfuegbarkeit";
  DROP TYPE "public"."enum__produkte_v_version_varianten_verfuegbarkeit";`)
}
