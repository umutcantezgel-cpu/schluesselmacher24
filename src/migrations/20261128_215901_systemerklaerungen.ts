import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Paket FA-INHALT-06: Erklärtexte der Schließsysteme (/schliessanlagen) und der Zutrittsbausteine
 * (/elektronische-zutrittsloesungen) im Admin (Global „Erklärtexte Schließanlagen und Zutritt“, Gruppe Inhalte).
 *
 * Nur additiv (G6): eine Tabelle für das Global, je Liste eine Tabelle für die Zeilen und eine für die
 * Stichpunkte, dazu die Auswahl der Kennungen als Typ. Bestehende Tabellen bleiben unberührt. Die Migration legt
 * keine Werte an; den Startwert übernimmt der Seed aus content/systemerklaerungen.json. Bis dahin zeigen die
 * Seiten die Standardtexte.
 */

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_systemerklaerungen_schliesssysteme_kennung" AS ENUM('gleichschliessung', 'z', 'hs', 'ghs', 'erweiterbar');
  CREATE TYPE "public"."enum_systemerklaerungen_zutrittsbausteine_kennung" AS ENUM('rfid', 'smartphone', 'pin', 'digitale-zylinder', 'beschlaege', 'zeitlich-begrenzt', 'benutzerverwaltung', 'zeitprofile', 'sperren', 'protokoll', 'kombination');
  CREATE TABLE "systemerklaerungen_schliesssysteme_stichpunkte" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "systemerklaerungen_schliesssysteme" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kennung" "enum_systemerklaerungen_schliesssysteme_kennung" NOT NULL,
  	"name" varchar,
  	"erklaerung" varchar,
  	"geeignet_fuer" varchar,
  	"was_oeffnet_was" varchar,
  	"typisch_fuer" varchar,
  	"erweiterbar" varchar,
  	"info_titel" varchar,
  	"info_text" varchar
  );
  
  CREATE TABLE "systemerklaerungen_zutrittsbausteine_stichpunkte" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "systemerklaerungen_zutrittsbausteine" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kennung" "enum_systemerklaerungen_zutrittsbausteine_kennung" NOT NULL,
  	"titel" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "systemerklaerungen" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "systemerklaerungen_schliesssysteme_stichpunkte" ADD CONSTRAINT "systemerklaerungen_schliesssysteme_stichpunkte_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."systemerklaerungen_schliesssysteme"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "systemerklaerungen_schliesssysteme" ADD CONSTRAINT "systemerklaerungen_schliesssysteme_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."systemerklaerungen"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "systemerklaerungen_zutrittsbausteine_stichpunkte" ADD CONSTRAINT "systemerklaerungen_zutrittsbausteine_stichpunkte_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."systemerklaerungen_zutrittsbausteine"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "systemerklaerungen_zutrittsbausteine" ADD CONSTRAINT "systemerklaerungen_zutrittsbausteine_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."systemerklaerungen"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "systemerklaerungen_schliesssysteme_stichpunkte_order_idx" ON "systemerklaerungen_schliesssysteme_stichpunkte" USING btree ("_order");
  CREATE INDEX "systemerklaerungen_schliesssysteme_stichpunkte_parent_id_idx" ON "systemerklaerungen_schliesssysteme_stichpunkte" USING btree ("_parent_id");
  CREATE INDEX "systemerklaerungen_schliesssysteme_order_idx" ON "systemerklaerungen_schliesssysteme" USING btree ("_order");
  CREATE INDEX "systemerklaerungen_schliesssysteme_parent_id_idx" ON "systemerklaerungen_schliesssysteme" USING btree ("_parent_id");
  CREATE INDEX "systemerklaerungen_zutrittsbausteine_stichpunkte_order_idx" ON "systemerklaerungen_zutrittsbausteine_stichpunkte" USING btree ("_order");
  CREATE INDEX "systemerklaerungen_zutrittsbausteine_stichpunkte_parent_id_idx" ON "systemerklaerungen_zutrittsbausteine_stichpunkte" USING btree ("_parent_id");
  CREATE INDEX "systemerklaerungen_zutrittsbausteine_order_idx" ON "systemerklaerungen_zutrittsbausteine" USING btree ("_order");
  CREATE INDEX "systemerklaerungen_zutrittsbausteine_parent_id_idx" ON "systemerklaerungen_zutrittsbausteine" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // Reihenfolge der Abnahme: zuerst Fremdschlüssel und Indizes (IF EXISTS), dann die Tabellen von innen nach außen,
  // zuletzt die Typen.
  await db.execute(sql`
   ALTER TABLE IF EXISTS "systemerklaerungen_schliesssysteme_stichpunkte" DROP CONSTRAINT IF EXISTS "systemerklaerungen_schliesssysteme_stichpunkte_parent_id_fk";
  ALTER TABLE IF EXISTS "systemerklaerungen_schliesssysteme" DROP CONSTRAINT IF EXISTS "systemerklaerungen_schliesssysteme_parent_id_fk";
  ALTER TABLE IF EXISTS "systemerklaerungen_zutrittsbausteine_stichpunkte" DROP CONSTRAINT IF EXISTS "systemerklaerungen_zutrittsbausteine_stichpunkte_parent_id_fk";
  ALTER TABLE IF EXISTS "systemerklaerungen_zutrittsbausteine" DROP CONSTRAINT IF EXISTS "systemerklaerungen_zutrittsbausteine_parent_id_fk";
  DROP INDEX IF EXISTS "systemerklaerungen_schliesssysteme_stichpunkte_order_idx";
  DROP INDEX IF EXISTS "systemerklaerungen_schliesssysteme_stichpunkte_parent_id_idx";
  DROP INDEX IF EXISTS "systemerklaerungen_schliesssysteme_order_idx";
  DROP INDEX IF EXISTS "systemerklaerungen_schliesssysteme_parent_id_idx";
  DROP INDEX IF EXISTS "systemerklaerungen_zutrittsbausteine_stichpunkte_order_idx";
  DROP INDEX IF EXISTS "systemerklaerungen_zutrittsbausteine_stichpunkte_parent_id_idx";
  DROP INDEX IF EXISTS "systemerklaerungen_zutrittsbausteine_order_idx";
  DROP INDEX IF EXISTS "systemerklaerungen_zutrittsbausteine_parent_id_idx";
  DROP TABLE IF EXISTS "systemerklaerungen_schliesssysteme_stichpunkte" CASCADE;
  DROP TABLE IF EXISTS "systemerklaerungen_zutrittsbausteine_stichpunkte" CASCADE;
  DROP TABLE IF EXISTS "systemerklaerungen_schliesssysteme" CASCADE;
  DROP TABLE IF EXISTS "systemerklaerungen_zutrittsbausteine" CASCADE;
  DROP TABLE IF EXISTS "systemerklaerungen" CASCADE;
  DROP TYPE IF EXISTS "public"."enum_systemerklaerungen_schliesssysteme_kennung";
  DROP TYPE IF EXISTS "public"."enum_systemerklaerungen_zutrittsbausteine_kennung";`)
}
