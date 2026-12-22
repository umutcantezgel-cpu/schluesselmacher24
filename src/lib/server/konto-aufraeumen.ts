import 'server-only';

import { sql } from '@payloadcms/db-postgres';

import { heuteInBerlin } from '@/lib/berliner-zeit';
import { erinnerungsgrenze, loeschgrenze, loeschungAb } from '@/lib/konto/regeln';
import { mailUmgebung } from '@/lib/mail/transport-resend';
import { kontoErinnerungMail } from '@/lib/mail/vorlagen/konto';
import { kundenkontoVerfuegbar } from '@/lib/umgebung';

import { fehlerArt } from './fehler-art';
import { kontoMailSenden } from './konto-mail';
import { sqlDatenbank } from './sql-datenbank';

/** Höchstens so viele Erinnerungen je Lauf; der Rest folgt am nächsten Tag. */
const ERINNERUNGEN_JE_LAUF = 25;

export interface KontoAufraeumErgebnis {
  links: number;
  anmeldungen: number;
  konten: number;
  erinnert: number;
  /** Nicht gelöschte Konten und nicht gesendete Erinnerungen; der nächste Lauf versucht es erneut. */
  fehlgeschlagen: number;
}

/** Täglicher Lauf zum Kundenkonto (E-14, api/cron/taeglich). Die Antwort nennt nur Zahlen. */
export async function kundenkontoAufraeumen(jetzt = new Date()): Promise<KontoAufraeumErgebnis> {
  const zeit = jetzt.toISOString();
  const db = await sqlDatenbank();
  const links = await db.execute(sql`DELETE FROM "kundenlinks" WHERE "laeuft_ab_am" <= ${zeit}::timestamptz RETURNING "id"`);
  const anmeldungen = await db.execute(
    sql`DELETE FROM "kundensitzungen" WHERE "laeuft_ab_am" <= ${zeit}::timestamptz OR "beendet_am" IS NOT NULL RETURNING "id"`,
  );
  // Vorgänge, die zwischen Migration und Auslieferung noch mit dem alten Stand entstanden sind, gehören auch ins Konto.
  await db.execute(sql`
    UPDATE "vorgaenge" SET "kontakt_email_schluessel" = lower(btrim("kontakt_email") COLLATE "C")
    WHERE "kontakt_email_schluessel" IS NULL AND "kontakt_email" IS NOT NULL
  `);

  const { payloadInstanz } = await import('@/lib/data/payload-adapter');
  const payload = await payloadInstanz();
  // Über Payload, damit der Hook Anmeldungen und Links mitnimmt.
  const geloescht = await payload.delete({
    collection: 'kunden',
    where: { letzteAnmeldungAm: { less_than_equal: loeschgrenze(jetzt).toISOString() } },
    depth: 0,
    overrideAccess: true,
  });
  const erinnerungen = await kontenErinnern(jetzt);
  return {
    links: links.rows.length,
    anmeldungen: anmeldungen.rows.length,
    konten: geloescht.docs.length,
    erinnert: erinnerungen.gesendet,
    fehlgeschlagen: geloescht.errors.length + erinnerungen.fehlgeschlagen,
  };
}

/** Erinnert einmal vor der Löschung. Vermerkt wird erst nach dem Versand; ein Fehlschlag kommt am nächsten Tag wieder dran. */
async function kontenErinnern(jetzt: Date): Promise<{ gesendet: number; fehlgeschlagen: number }> {
  const ergebnis = { gesendet: 0, fehlgeschlagen: 0 };
  // Ohne erreichbares Konto wäre die Bitte, sich anzumelden, falsch.
  if (!kundenkontoVerfuegbar()) return ergebnis;
  const { payloadInstanz } = await import('@/lib/data/payload-adapter');
  const payload = await payloadInstanz();
  const { docs } = await payload.find({
    collection: 'kunden',
    where: {
      and: [
        { letzteAnmeldungAm: { less_than_equal: erinnerungsgrenze(jetzt).toISOString() } },
        { erinnertAm: { exists: false } },
        { gesperrt: { not_equals: true } },
      ],
    },
    sort: 'letzteAnmeldungAm',
    limit: ERINNERUNGEN_JE_LAUF,
    depth: 0,
    overrideAccess: true,
  });
  // Nacheinander: Resend begrenzt die Anfragen je Sekunde.
  for (const konto of docs) {
    const anmeldung = new Date(konto.letzteAnmeldungAm ?? konto.createdAt);
    const letzteAnmeldung = heuteInBerlin(anmeldung);
    try {
      const status = await kontoMailSenden(konto.email, `${mailUmgebung()}-konto-erinnerung-${konto.id}-${letzteAnmeldung}`, (kontext) =>
        kontoErinnerungMail({ kontext, letzteAnmeldung, loeschungAb: heuteInBerlin(loeschungAb(anmeldung)) }),
      );
      if (status !== 'gesendet' && status !== 'moeglicherweise-gesendet') throw new Error(status);
      await payload.update({ collection: 'kunden', id: konto.id, data: { erinnertAm: jetzt.toISOString() }, overrideAccess: true });
      ergebnis.gesendet += 1;
    } catch (error) {
      console.error(`[konto] Erinnerung zu Konto ${konto.id} nicht gesendet:`, fehlerArt(error));
      ergebnis.fehlgeschlagen += 1;
    }
  }
  return ergebnis;
}
