import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';

import {
  ANFRAGE_KOSTENLOS,
  anfrageKurz,
  baujahrGueltig,
  baujahrText,
  buchungsQuote,
  istAutoschluesselAnfrage,
  restZahlartenText,
  terminFreigabeOffen,
} from '@/lib/autoschluessel-anfrage';
import { heuteInBerlin } from '@/lib/berliner-zeit';
import { getRecord, getRecordByReference, getSettings } from '@/lib/data';
import { erreichbarkeit } from '@/lib/erreichbarkeit';
import { paymentStatus } from '@/lib/integrations';
import { standorteErmitteln } from '@/lib/partner/partnerweg-daten';
import { verifyAccessToken } from '@/lib/server/access-token';
import { verifyAusAnfrage } from '@/lib/server/autoschluessel-buchung';
import { verifyCarKeyBooking } from '@/lib/server/create-record';
import { terminNochBezahlbar, terminOhneAnbindung } from '@/lib/zahlung/ansicht';
import { werkstattAngaben } from '@/components/vertrauen/werkstatt-zeile';
import { Alert } from '@/components/ui/alert';
import { ButtonLink } from '@/components/ui/button';
import { PageHeader } from '@/components/layout/page-header';

import { TerminBuchung } from './termin-buchung';

/* ==========================================================================
   Verbindliche Terminbuchung (B28-AUTO-01, Schritt 3)
   Nur über den persönlichen Link aus der Freigabe-Mail (`?t=`). Die Seite zeigt Fahrzeug, Leistung,
   verbindlichen Preis, Anzahlung, Rest und Terminort; Terminwahl, Zustimmungen und Zahlung folgen
   in `TerminBuchung`. Persönliche Daten: nicht im Suchindex, kein Referrer, immer frisch gerendert.
   ========================================================================== */

interface TerminBuchenSeiteProps {
  params: Promise<{ id: string }>;
  /** `t` ist der geheime Link-Schlüssel aus der Freigabe-Mail. */
  searchParams: Promise<{ t?: string | string[] }>;
}

export const metadata: Metadata = {
  // Ohne Vorgangsnummer im Titel: Tab-Titel landen in Verläufen und Freigaben.
  title: 'Termin buchen',
  description: 'Verbindliche Terminbuchung zu Ihrer geprüften Autoschlüssel-Anfrage.',
  robots: { index: false, follow: false },
  // Der Link-Schlüssel steht in der Adresse und darf nicht an andere Seiten gehen.
  referrer: 'strict-origin',
};

const erster = (wert: string | string[] | undefined) => (Array.isArray(wert) ? wert[0] : wert);

/** Ganze Tage zwischen zwei ISO-Daten. */
function tageZwischen(von: string, bis: string): number {
  return Math.round((Date.parse(`${bis}T12:00:00Z`) - Date.parse(`${von}T12:00:00Z`)) / 86_400_000);
}

const CRUMBS = (id: string) => [
  { href: '/autoschluessel', label: 'Autoschlüssel' },
  { href: `/autoschluessel/termin-buchen/${encodeURIComponent(id)}`, label: 'Termin buchen' },
];

function Hinweisseite({ id, titel, text, nummer }: { id: string; titel: string; text: string; nummer: string }) {
  return (
    <>
      <PageHeader art="arbeit" eyebrow="Termin buchen" title={titel} crumbs={CRUMBS(id)} />
      <div className="shell space-y-6 py-8 md:py-12">
        <Alert tone="info" title={`Ihre Anfrage ${nummer}`}>
          {text}
        </Alert>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/service-und-termin/terminstatus" variant="outline">
            Stand ansehen
          </ButtonLink>
          <ButtonLink href="/service-und-termin/kontakt" variant="ghost">
            Kontakt aufnehmen
          </ButtonLink>
        </div>
      </div>
    </>
  );
}

export default async function TerminBuchenSeite(props: TerminBuchenSeiteProps) {
  // Persönliche Daten: immer zur Anfragezeit rendern, nie aus einem Seiten-Cache.
  await connection();
  const [{ id }, suche] = await Promise.all([props.params, props.searchParams]);
  const token = erster(suche.t);
  const anfrage = await getRecord(id);
  // Unbekannte Anfrage und falscher Schlüssel sehen gleich aus.
  if (!anfrage || !token || !verifyAccessToken(token, anfrage.accessTokenHash) || !istAutoschluesselAnfrage(anfrage)) notFound();

  if (anfrage.status === 'nicht-moeglich' || anfrage.status === 'storniert') {
    return (
      <Hinweisseite
        id={anfrage.id}
        nummer={anfrage.reference}
        titel="Keine Terminbuchung möglich"
        text="Zu dieser Anfrage ist keine Terminbuchung möglich. Einzelheiten stehen in unserer E-Mail. Ihnen entstehen keine Kosten."
      />
    );
  }
  const freigabe = anfrage.terminFreigabe;
  if (!terminFreigabeOffen(anfrage) || !freigabe) {
    return (
      <Hinweisseite
        id={anfrage.id}
        nummer={anfrage.reference}
        titel="Noch in Prüfung"
        text={`${ANFRAGE_KOSTENLOS} Wir prüfen sie gerade und melden uns mit dem verbindlichen Preis und dem Link zur Terminbuchung.`}
      />
    );
  }
  // Schon gebucht: Nur ein stornierter Termin (etwa: Anzahlung nicht eingegangen) gibt die Buchung wieder frei.
  const gebucht = freigabe.bookedReference ? await getRecordByReference(freigabe.bookedReference) : null;
  if (gebucht && gebucht.status !== 'storniert') {
    // Reservierung abgelaufen, Termin aber noch nicht storniert (B28-AUTO-01B): „Neu buchen“ kann hierher führen.
    // Neu gebucht wird erst nach dem Storno; bis dahin kann die Zahlung noch eingehen.
    const verfallen =
      paymentStatus().configured
      && gebucht.status === 'neu'
      && (gebucht.payment?.status === 'offen' || gebucht.payment?.status === 'fehlgeschlagen')
      && !terminOhneAnbindung(gebucht)
      && !terminNochBezahlbar(gebucht, new Date());
    return (
      <Hinweisseite
        id={anfrage.id}
        nummer={anfrage.reference}
        titel={verfallen ? 'Reservierung abgelaufen' : 'Ihr Termin ist gebucht'}
        text={
          verfallen
            ? `Für Ihren Termin ${gebucht.reference} ist die Zahlung nicht rechtzeitig eingegangen. Sobald er storniert ist, können Sie über diesen Link neu buchen. Haben Sie inzwischen bezahlt, müssen Sie nichts tun.`
            : `Zu dieser Anfrage ist der Termin ${gebucht.reference} gebucht. Den Stand sehen Sie über den Link in Ihrer Bestätigung oder mit der Terminnummer und Ihrer E-Mail-Adresse.`
        }
      />
    );
  }

  const verify = verifyAusAnfrage(anfrage.payload);
  const settings = await getSettings();
  const basis = verify ? await verifyCarKeyBooking(verify, undefined) : null;
  const quote = basis?.ok ? buchungsQuote(freigabe, settings.booking, basis.quote) : null;
  if (!verify || !quote) {
    return (
      <Hinweisseite
        id={anfrage.id}
        nummer={anfrage.reference}
        titel="Buchung gerade nicht möglich"
        text="Die Terminbuchung ist gerade nicht möglich. Bitte rufen Sie uns an, wir buchen den Termin mit Ihnen."
      />
    );
  }

  const ermittlung = await standorteErmitteln({
    postleitzahl: anfrage.contact.postalCode ?? '',
    land: anfrage.contact.country,
    leistung: verify.serviceId,
  });
  // „Frühestens ab“ über den Vorlauf: Die Zeitfenster beginnen dann an diesem Tag.
  const heute = heuteInBerlin();
  const vorlauf = freigabe.earliestDate
    ? Math.max(quote.leadTimeDays, tageZwischen(heute, freigabe.earliestDate))
    : quote.leadTimeDays;
  const kurz = anfrageKurz(anfrage.summary);
  const werkstatt = werkstattAngaben(settings.company);
  const online = paymentStatus().configured;

  return (
    <>
      <PageHeader
        art="arbeit"
        eyebrow="Termin buchen"
        title="Termin verbindlich buchen"
        lead={`Ihre Anfrage ${anfrage.reference} ist geprüft. ${
          online
            ? 'Wählen Sie Ihren Termin; erst mit der Zahlung wird die Buchung verbindlich.'
            : 'Wählen Sie Ihren Termin. Die Angaben zur Anzahlung erhalten Sie danach von uns.'
        }`}
        crumbs={CRUMBS(anfrage.id)}
      />
      <div className="shell py-8 md:py-12">
        <TerminBuchung
          recordId={anfrage.id}
          token={token}
          anfrageNummer={anfrage.reference}
          leistung={kurz.leistung}
          fahrzeug={[kurz.fahrzeug, kurz.modellKunde].filter(Boolean).join(' ') || undefined}
          baujahr={baujahrGueltig(anfrage.payload.year) ? baujahrText(anfrage.payload.year) : undefined}
          quote={quote}
          standorte={ermittlung.standorte}
          serviceId={verify.serviceId}
          hinweis={freigabe.note}
          restZahlart={restZahlartenText(freigabe.restMethods)}
          fruehestens={freigabe.earliestDate}
          vorlaufTage={vorlauf}
          paymentConfigured={online}
          werkstatt={werkstatt}
          eigenbereichName={settings.booking.ownArea?.label}
          erreichbarkeit={erreichbarkeit(settings)}
        />
      </div>
    </>
  );
}
