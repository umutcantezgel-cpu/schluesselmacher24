import { APIError, type CollectionBeforeChangeHook } from 'payload';

import { anzahlungFuerBuchung, istAutoschluesselAnfrage, terminFreigabeFehler } from '../../lib/autoschluessel-anfrage';
import { formatCents } from '../../lib/format';
import type { AreaKey } from '../../lib/types';
import type { Vorgaenge } from '../../payload-types';
import { SYSTEM_AENDERUNG, benutzerName, einstellungenLaden, vorhabenErgaenzen } from './vorgang-benachrichtigen';

/* ==========================================================================
   Terminfreigabe der kostenlosen Autoschlüssel-Anfrage (B28-AUTO-01)

   Das Team prüft die Anfrage, trägt im Reiter „Terminbuchung freigeben“ den verbindlichen
   Gesamtpreis ein und setzt den Status „Freigegeben“. Dieser Hook
   - lehnt eine Freigabe ohne Gesamtpreis oder mit unzulässiger Anzahlung ab (Meldung in Klartext),
   - trägt die Anzahlung aus den Einstellungen ein, wenn das Team keine nennt,
   - setzt den Zeitpunkt der ersten Freigabe,
   - merkt die Freigabe-Mail mit neuem Link erneut vor, wenn Preis, Anzahlung oder Datum sich nach der
     Freigabe ändern (wie der nachgetragene Preis der Foto-Freigabe),
   - sperrt Preis und Anzahlung, solange ein gebuchter Termin läuft: Dort gelten sie dann.
   Die Mail selbst und der Link-Schlüssel entstehen nach dem Speichern (vorgang-benachrichtigen.ts).

   Nur relative Importe und kein 'server-only': Die Sammlung lädt auch `payload migrate`.
   ========================================================================== */

type Gruppe = NonNullable<Vorgaenge['terminfreigabe']>;

/** Felder, deren Änderung die Freigabe-Mail erneut auslöst. */
const BINDEND = ['gesamtpreisCent', 'anzahlungCent', 'fruehestensAb'] as const;

const zahl = (wert: unknown): number | undefined =>
  typeof wert === 'number' && Number.isFinite(wert) ? wert : undefined;

/** Datum oder Zeitpunkt vergleichbar machen; leer bleibt leer. */
const vergleichswert = (wert: unknown): string => {
  if (wert === null || wert === undefined || wert === '') return '';
  if (typeof wert === 'string') {
    const zeit = Date.parse(wert);
    return Number.isNaN(zeit) ? wert : String(zeit);
  }
  return String(wert);
};

export const MELDUNG_EINSTELLUNGEN =
  'Die Einstellungen ließen sich gerade nicht laden, deshalb ist die Anzahlung nicht prüfbar. Bitte speichern Sie noch einmal.';

/** Termin zur Nummer noch aktiv (nicht storniert)? Ohne Treffer gilt er als nicht mehr aktiv. */
async function terminAktiv(req: Parameters<CollectionBeforeChangeHook<Vorgaenge>>[0]['req'], nummer: string): Promise<boolean> {
  const treffer = await req.payload.find({
    collection: 'vorgaenge',
    where: { nummer: { equals: nummer } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  });
  const termin = treffer.docs[0] as Vorgaenge | undefined;
  return Boolean(termin && termin.status !== 'storniert');
}

export const terminfreigabeVorAenderung: CollectionBeforeChangeHook<Vorgaenge> = async ({ data, originalDoc, operation, req }) => {
  if (operation !== 'update' || !req.user || req.context?.[SYSTEM_AENDERUNG] || !originalDoc) return data;
  const anfrage = istAutoschluesselAnfrage({
    kind: originalDoc.art,
    area: originalDoc.bereich as AreaKey,
    payload: (originalDoc.daten ?? undefined) as Record<string, unknown> | undefined,
  });
  if (!anfrage) return data;

  const alt: Gruppe = originalDoc.terminfreigabe ?? {};
  const formular: Gruppe = data.terminfreigabe ?? {};
  const neu: Gruppe = { ...alt, ...formular };
  const status = data.status ?? originalDoc.status;
  const statusWechsel = data.status === 'freigegeben' && originalDoc.status !== 'freigegeben';
  const geaendert = BINDEND.filter((feld) => feld in formular && vergleichswert(formular[feld]) !== vergleichswert(alt[feld]));
  if (status !== 'freigegeben' || (!statusWechsel && geaendert.length === 0)) return data;

  // Ein laufender Termin hat Preis und Anzahlung schon übernommen; ein stornierter (Anzahlung nicht eingegangen) nicht mehr.
  if (alt.terminNummer && geaendert.length > 0 && (await terminAktiv(req, alt.terminNummer))) {
    throw new APIError(
      `Zu dieser Anfrage ist schon der Termin ${alt.terminNummer} gebucht. Preis und Anzahlung gelten dort; `
        + 'ändern Sie sie bitte im Termin (Reiter „Zahlung“).',
      400,
    );
  }

  const settings = await einstellungenLaden(req);
  if (!settings) throw new APIError(MELDUNG_EINSTELLUNGEN, 503);
  const angaben = { totalCents: zahl(neu.gesamtpreisCent), depositCents: zahl(neu.anzahlungCent) };
  const fehler = terminFreigabeFehler(angaben, settings.booking);
  if (fehler) throw new APIError(fehler, 400);

  const jetzt = new Date().toISOString();
  const anzahlung = angaben.depositCents ?? anzahlungFuerBuchung(angaben, settings.booking);
  data.terminfreigabe = {
    ...neu,
    anzahlungCent: anzahlung,
    ...(statusWechsel && !alt.freigegebenAm ? { freigegebenAm: jetzt } : {}),
  };

  const bearbeiter = benutzerName(req.user);
  const betraege = `Gesamtpreis ${formatCents(angaben.totalCents ?? 0)}, Anzahlung ${formatCents(anzahlung)}`;
  const notiz = statusWechsel
    ? `Terminbuchung freigegeben: ${betraege} (${bearbeiter}).`
    : `Angaben zur Terminbuchung geändert: ${betraege} (${bearbeiter}).`;
  data.notizen = [...(data.notizen ?? originalDoc.notizen ?? []), { am: jetzt, von: 'team', text: notiz }];

  // Beim Statuswechsel merkt `vorgangVorAenderung` die Freigabe-Mail schon vor. Geänderte Angaben danach: erneut senden.
  const informieren = (data.kundeInformieren ?? originalDoc.kundeInformieren) !== false;
  if (!statusWechsel && informieren) {
    const nachricht = (data.nachrichtAnKunde ?? originalDoc.nachrichtAnKunde ?? '').trim();
    vorhabenErgaenzen(req, originalDoc.id, { statusMail: { status: 'freigegeben', ...(nachricht ? { nachricht } : {}) } });
    data.nachrichtAnKunde = '';
    data.kundeInformieren = true;
  }
  return data;
};
