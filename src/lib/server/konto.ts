import 'server-only';

import { sql } from '@payloadcms/db-postgres';

import { KONTO_ZIELE, LINK_GUELTIG_MS, SITZUNG_MS, kontoZiel, type KontoZiel } from '@/lib/konto/regeln';

import { createAccessToken, hashToken } from './access-token';
import { sqlDatenbank } from './sql-datenbank';

/* ==========================================================================
   Kundenkonto: Einmal-Links und Anmeldungen (REQ-56, E-14)
   Der einzige Ort, der Links und Sitzungen schreibt und prüft. Muster ist der
   Zugriffslink der Vorgänge (access-token.ts): 32 Byte Zufall, gespeichert nur
   als SHA-256. Jeder Schritt, der auf einen anderen aufbaut, ist EINE
   SQL-Anweisung: Zwei gleichzeitige Versuche können sich so nicht überholen.
   Schlüssel erscheinen in keiner Meldung und keinem Protokoll.
   ========================================================================== */

/** Form der eigenen Schlüssel; alles andere fragt die Datenbank gar nicht erst. */
const SCHLUESSEL = /^[A-Za-z0-9_-]{43}$/;

export interface KontoSitzung {
  kundeId: number;
  email: string;
  emailSchluessel: string;
  /** Ende der Anmeldung, ISO. */
  laeuftAbAm: string;
}

/* ---------- Link ----------------------------------------------------------- */

/**
 * Adresse, an die ein Anmeldelink gehen darf: Es gibt dazu einen Vorgang oder ein Konto, und das Konto ist nicht
 * gesperrt. Geliefert wird die gespeicherte Schreibweise, nie die Eingabe aus dem Formular. Sonst `null`.
 */
export async function linkEmpfaenger(emailSchluessel: string): Promise<string | null> {
  const db = await sqlDatenbank();
  const { rows } = await db.execute(sql`
    SELECT k."gesperrt" IS TRUE AS "gesperrt",
           COALESCE((SELECT v."kontakt_email" FROM "vorgaenge" v
                     WHERE v."kontakt_email_schluessel" = ${emailSchluessel}
                     ORDER BY v."created_at" DESC LIMIT 1), k."email") AS "email"
    FROM (SELECT 1) AS eine
    LEFT JOIN "kunden" k ON k."email_schluessel" = ${emailSchluessel}
  `);
  const zeile = rows[0];
  return zeile && zeile.gesperrt !== true && typeof zeile.email === 'string' ? zeile.email : null;
}

/** Legt einen Link an und gibt den Schlüssel einmalig zurück. Gültig ist immer nur der neueste je Adresse (`linkEinloesen`). */
export async function linkAnlegen(emailSchluessel: string, ziel: KontoZiel, jetzt = new Date()): Promise<{ id: number; token: string }> {
  const { token, hash } = createAccessToken();
  const zeit = jetzt.toISOString();
  const ablauf = new Date(jetzt.getTime() + LINK_GUELTIG_MS).toISOString();
  const db = await sqlDatenbank();
  const { rows } = await db.execute(sql`
    INSERT INTO "kundenlinks" ("token_hash", "email_schluessel", "laeuft_ab_am", "ziel", "created_at", "updated_at")
    VALUES (${hash}, ${emailSchluessel}, ${ablauf}::timestamptz, ${ziel}, ${zeit}::timestamptz, ${zeit}::timestamptz)
    RETURNING "id"
  `);
  return { id: Number(rows[0]?.id), token };
}

/** Mail-Protokoll des Links: nur, ob er gesendet wurde. */
export async function linkVersandVermerken(id: number, versand: string): Promise<void> {
  const db = await sqlDatenbank();
  await db.execute(sql`UPDATE "kundenlinks" SET "versand" = ${versand}, "updated_at" = now() WHERE "id" = ${id}`);
}

/**
 * Löst einen Link ein: verbraucht ihn, legt beim ersten Mal das Konto an und beginnt eine neue Anmeldung, alles in
 * einer Anweisung. Von zwei gleichzeitigen Versuchen bekommt genau einer eine Zeile. Abgelaufen, verbraucht, ersetzt,
 * verändert und gesperrt sehen gleich aus: `null`.
 */
export async function linkEinloesen(token: unknown, jetzt = new Date()): Promise<{ sitzung: string; ziel: string } | null> {
  if (typeof token !== 'string' || !SCHLUESSEL.test(token)) return null;
  const { token: sitzung, hash } = createAccessToken();
  const zeit = jetzt.toISOString();
  const ablauf = new Date(jetzt.getTime() + SITZUNG_MS).toISOString();
  const db = await sqlDatenbank();
  const { rows } = await db.execute(sql`
    WITH link AS (
      UPDATE "kundenlinks" l SET "verbraucht_am" = ${zeit}::timestamptz, "updated_at" = ${zeit}::timestamptz
      WHERE l."token_hash" = ${hashToken(token)}
        AND l."verbraucht_am" IS NULL
        AND l."laeuft_ab_am" > ${zeit}::timestamptz
        AND NOT EXISTS (SELECT 1 FROM "kundenlinks" n WHERE n."email_schluessel" = l."email_schluessel" AND n."id" > l."id")
      RETURNING l."email_schluessel", l."ziel"
    ), konto AS (
      INSERT INTO "kunden" AS k ("email", "email_schluessel", "letzte_anmeldung_am", "gesperrt", "created_at", "updated_at")
      SELECT COALESCE((SELECT v."kontakt_email" FROM "vorgaenge" v
                       WHERE v."kontakt_email_schluessel" = link."email_schluessel"
                       ORDER BY v."created_at" DESC LIMIT 1), link."email_schluessel"),
             link."email_schluessel", ${zeit}::timestamptz, false, ${zeit}::timestamptz, ${zeit}::timestamptz
      FROM link
      ON CONFLICT ("email_schluessel") DO UPDATE
        SET "letzte_anmeldung_am" = EXCLUDED."letzte_anmeldung_am", "erinnert_am" = NULL, "updated_at" = EXCLUDED."updated_at"
        WHERE k."gesperrt" IS NOT TRUE
      RETURNING k."id"
    ), anmeldung AS (
      INSERT INTO "kundensitzungen" ("token_hash", "kunde_id", "laeuft_ab_am", "created_at", "updated_at")
      SELECT ${hash}::varchar, konto."id", ${ablauf}::timestamptz, ${zeit}::timestamptz, ${zeit}::timestamptz FROM konto
      RETURNING "id"
    )
    SELECT link."ziel" FROM link, anmeldung
  `);
  return rows[0] ? { sitzung, ziel: KONTO_ZIELE[kontoZiel(rows[0].ziel)] } : null;
}

/* ---------- Anmeldung ------------------------------------------------------ */

/** Gültige Anmeldung zu einem Cookie-Wert: nicht beendet, nicht abgelaufen, Konto vorhanden und nicht gesperrt. */
export async function sitzungLesen(token: string | undefined, jetzt = new Date()): Promise<KontoSitzung | null> {
  if (!token || !SCHLUESSEL.test(token)) return null;
  const db = await sqlDatenbank();
  const { rows } = await db.execute(sql`
    SELECT k."id", k."email", k."email_schluessel", s."laeuft_ab_am"
    FROM "kundensitzungen" s JOIN "kunden" k ON k."id" = s."kunde_id"
    WHERE s."token_hash" = ${hashToken(token)}
      AND s."beendet_am" IS NULL
      AND s."laeuft_ab_am" > ${jetzt.toISOString()}::timestamptz
      AND k."gesperrt" IS NOT TRUE
  `);
  const zeile = rows[0];
  if (!zeile) return null;
  return {
    kundeId: Number(zeile.id),
    email: String(zeile.email),
    emailSchluessel: String(zeile.email_schluessel),
    laeuftAbAm: new Date(zeile.laeuft_ab_am as string | Date).toISOString(),
  };
}

/** Beendet die Anmeldung zu diesem Cookie-Wert. */
export async function sitzungBeenden(token: string | undefined, jetzt = new Date()): Promise<void> {
  if (!token || !SCHLUESSEL.test(token)) return;
  const zeit = jetzt.toISOString();
  const db = await sqlDatenbank();
  await db.execute(sql`
    UPDATE "kundensitzungen" SET "beendet_am" = ${zeit}::timestamptz, "updated_at" = ${zeit}::timestamptz
    WHERE "token_hash" = ${hashToken(token)} AND "beendet_am" IS NULL
  `);
}

/** Beendet alle Anmeldungen eines Kontos, auf jedem Gerät. */
export async function alleSitzungenBeenden(kundeId: number, jetzt = new Date()): Promise<void> {
  const zeit = jetzt.toISOString();
  const db = await sqlDatenbank();
  await db.execute(sql`
    UPDATE "kundensitzungen" SET "beendet_am" = ${zeit}::timestamptz, "updated_at" = ${zeit}::timestamptz
    WHERE "kunde_id" = ${kundeId} AND "beendet_am" IS NULL
  `);
}

/** Löscht das Konto; Anmeldungen und Links nimmt der Hook der Sammlung mit (src/payload/hooks/kundenkonto.ts). */
export async function kontoEntfernen(kundeId: number): Promise<void> {
  const { payloadInstanz } = await import('@/lib/data/payload-adapter');
  const payload = await payloadInstanz();
  await payload.delete({ collection: 'kunden', id: kundeId, overrideAccess: true });
}
