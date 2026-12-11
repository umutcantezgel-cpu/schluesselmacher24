import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Paket B28-PZ88-02: Preisregeln der Zylindersysteme BKS PZ 88 und ABUS Magtec.1500 im Admin (Global
 * „Zylindersysteme (PZ 88, Magtec)“, Gruppe Shop).
 *
 * Nur additiv (G6): eine neue Tabelle für das Global und je System eine Tabelle für die Ausführungen. Bestehende
 * Tabellen bleiben unberührt. Die Migration legt keine Werte an; den Startwert übernimmt der Seed einmal exakt
 * aus content/bks-pz88.json und content/abus-magtec.json. Bis dahin liest die Datenschicht diese Dateien.
 */

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "zylindersysteme_bks_pz88_ausfuehrungen" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kennung" varchar NOT NULL,
  	"bezeichnung" varchar,
  	"angeboten" boolean DEFAULT true,
  	"aussen_mm" varchar NOT NULL,
  	"innen_mm" varchar
  );
  
  CREATE TABLE "zylindersysteme_abus_magtec_ausfuehrungen" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kennung" varchar NOT NULL,
  	"bezeichnung" varchar,
  	"angeboten" boolean DEFAULT true,
  	"aussen_mm" varchar NOT NULL,
  	"innen_mm" varchar
  );
  
  CREATE TABLE "zylindersysteme" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"bks_pz88_preisstand" varchar NOT NULL,
  	"bks_pz88_doppelzylinder" numeric NOT NULL,
  	"bks_pz88_knaufzylinder" numeric NOT NULL,
  	"bks_pz88_halbzylinder" numeric NOT NULL,
  	"bks_pz88_gefahrenfunktion_aufpreis" numeric NOT NULL,
  	"bks_pz88_verlaengerung_je_stufe_und_seite" numeric NOT NULL,
  	"bks_pz88_schluessel_inklusive" numeric NOT NULL,
  	"bks_pz88_schluessel_preis" numeric NOT NULL,
  	"bks_pz88_schluessel_min" numeric NOT NULL,
  	"bks_pz88_schluessel_max" numeric NOT NULL,
  	"abus_magtec_preise_bestaetigt" boolean DEFAULT false,
  	"abus_magtec_preisstand" varchar NOT NULL,
  	"abus_magtec_doppelzylinder" numeric NOT NULL,
  	"abus_magtec_knaufzylinder" numeric NOT NULL,
  	"abus_magtec_halbzylinder" numeric NOT NULL,
  	"abus_magtec_gefahrenfunktion_aufpreis" numeric NOT NULL,
  	"abus_magtec_verlaengerung_je_stufe_und_seite" numeric NOT NULL,
  	"abus_magtec_schluessel_inklusive" numeric NOT NULL,
  	"abus_magtec_schluessel_preis" numeric NOT NULL,
  	"abus_magtec_schluessel_min" numeric NOT NULL,
  	"abus_magtec_schluessel_max" numeric NOT NULL,
  	"abus_magtec_nachbestellung_schluessel" numeric NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "zylindersysteme_bks_pz88_ausfuehrungen" ADD CONSTRAINT "zylindersysteme_bks_pz88_ausfuehrungen_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."zylindersysteme"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "zylindersysteme_abus_magtec_ausfuehrungen" ADD CONSTRAINT "zylindersysteme_abus_magtec_ausfuehrungen_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."zylindersysteme"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "zylindersysteme_bks_pz88_ausfuehrungen_order_idx" ON "zylindersysteme_bks_pz88_ausfuehrungen" USING btree ("_order");
  CREATE INDEX "zylindersysteme_bks_pz88_ausfuehrungen_parent_id_idx" ON "zylindersysteme_bks_pz88_ausfuehrungen" USING btree ("_parent_id");
  CREATE INDEX "zylindersysteme_abus_magtec_ausfuehrungen_order_idx" ON "zylindersysteme_abus_magtec_ausfuehrungen" USING btree ("_order");
  CREATE INDEX "zylindersysteme_abus_magtec_ausfuehrungen_parent_id_idx" ON "zylindersysteme_abus_magtec_ausfuehrungen" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "zylindersysteme_bks_pz88_ausfuehrungen" CASCADE;
  DROP TABLE "zylindersysteme_abus_magtec_ausfuehrungen" CASCADE;
  DROP TABLE "zylindersysteme" CASCADE;`)
}
