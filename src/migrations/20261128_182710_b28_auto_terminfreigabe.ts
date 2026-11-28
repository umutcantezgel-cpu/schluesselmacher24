import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Paket B28-AUTO-01: Autoschlüssel erst kostenlos anfragen, später verbindlich buchen (Anzahlung 49,90 €).
 *
 * Nur additiv (G6): die Gruppe „Terminbuchung freigeben“ am Vorgang (verbindlicher Gesamtpreis, Anzahlung,
 * „frühestens ab“, Hinweis, Freigabe- und Buchungszeitpunkt, Nummer des gebuchten Termins) und eine Tabelle mit
 * Werteliste für die Zahlarten des Rests. Bestehende Vorgänge haben leere Spalten und verhalten sich wie bisher.
 * Die Anzahlung von 49,90 € steht in den Einstellungen (content/settings.json); den Wert einer bestehenden
 * Datenbank ändert diese Migration nicht.
 */
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_vorgaenge_terminfreigabe_rest_zahlarten" AS ENUM('bar', 'karte', 'ueberweisung');
  CREATE TABLE "vorgaenge_terminfreigabe_rest_zahlarten" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_vorgaenge_terminfreigabe_rest_zahlarten",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  ALTER TABLE "vorgaenge" ADD COLUMN "terminfreigabe_gesamtpreis_cent" numeric;
  ALTER TABLE "vorgaenge" ADD COLUMN "terminfreigabe_anzahlung_cent" numeric;
  ALTER TABLE "vorgaenge" ADD COLUMN "terminfreigabe_fruehestens_ab" timestamp(3) with time zone;
  ALTER TABLE "vorgaenge" ADD COLUMN "terminfreigabe_hinweis" varchar;
  ALTER TABLE "vorgaenge" ADD COLUMN "terminfreigabe_freigegeben_am" timestamp(3) with time zone;
  ALTER TABLE "vorgaenge" ADD COLUMN "terminfreigabe_termin_nummer" varchar;
  ALTER TABLE "vorgaenge" ADD COLUMN "terminfreigabe_gebucht_am" timestamp(3) with time zone;
  ALTER TABLE "vorgaenge_terminfreigabe_rest_zahlarten" ADD CONSTRAINT "vorgaenge_terminfreigabe_rest_zahlarten_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."vorgaenge"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "vorgaenge_terminfreigabe_rest_zahlarten_order_idx" ON "vorgaenge_terminfreigabe_rest_zahlarten" USING btree ("order");
  CREATE INDEX "vorgaenge_terminfreigabe_rest_zahlarten_parent_idx" ON "vorgaenge_terminfreigabe_rest_zahlarten" USING btree ("parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "vorgaenge_terminfreigabe_rest_zahlarten" CASCADE;
  ALTER TABLE "vorgaenge" DROP COLUMN "terminfreigabe_gesamtpreis_cent";
  ALTER TABLE "vorgaenge" DROP COLUMN "terminfreigabe_anzahlung_cent";
  ALTER TABLE "vorgaenge" DROP COLUMN "terminfreigabe_fruehestens_ab";
  ALTER TABLE "vorgaenge" DROP COLUMN "terminfreigabe_hinweis";
  ALTER TABLE "vorgaenge" DROP COLUMN "terminfreigabe_freigegeben_am";
  ALTER TABLE "vorgaenge" DROP COLUMN "terminfreigabe_termin_nummer";
  ALTER TABLE "vorgaenge" DROP COLUMN "terminfreigabe_gebucht_am";
  DROP TYPE "public"."enum_vorgaenge_terminfreigabe_rest_zahlarten";`)
}
