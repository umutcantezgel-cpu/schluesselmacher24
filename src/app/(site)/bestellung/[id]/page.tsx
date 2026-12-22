import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';

import { nameMitAnrede } from '@/lib/anrede';
import { getRecord, getSettings } from '@/lib/data';
import { istFotoanfrage } from '@/lib/foto-freigabe';
import { einsendeAnschrift } from '@/lib/mail/einsendung';
import { verifyAccessToken } from '@/lib/server/access-token';
import { mailStatus, paymentStatus, storageStatus } from '@/lib/integrations';
import { kundenkontoVerfuegbar } from '@/lib/umgebung';
import { KONTO_LINK, widerrufErklaerenHref } from '@/lib/navigation';
import { formatCents, formatDate, formatDateTime, formatDuration } from '@/lib/format';
import { mailHinweis } from '@/lib/mail/hinweise';
import { vorgangOrtText, werkstattAnschrift } from '@/lib/terminort';
import { auftragswegVon, auftragswegZeilen, istPartnerAnfrage, terminortZeile } from '@/lib/auftragsweg';
import { ERST_MIT_BUCHUNG, freigabeZeilen, restZahlartenText, terminBuchenPfad, terminFreigabeOffen } from '@/lib/autoschluessel-anfrage';
import type { OrderLine, OrderTotals, PaymentInfo, RecordStatus, SummarySection } from '@/lib/types';
import { naechsteSchritte } from '@/lib/wege/naechste-schritte';
import { begleitscheinAnzeigen, einsendeAngebotFuerVorgang } from '@/lib/einsenden/schein';
import { einsendeKundenStatus, einsendeStand, kundenEinsendeSendung, nummerEintragWeg } from '@/lib/einsenden/sendung';
import { istEinsendung, type EinsendePayload } from '@/lib/einsenden/vorgang';
import { defaults } from '@/lib/data/defaults';
import { VERPACKUNG_HINWEIS } from '@/lib/versand/varianten';
import { ART_FUER_KUNDEN, kundenErstattung, kundenSendung, zahlungZeigen } from '@/lib/kundenstatus';
import { zahlungsAnsicht } from '@/lib/zahlung/ansicht';
import { neuBuchenWeg, type NeuBuchenWeg } from '@/lib/server/autoschluessel-buchung';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/layout/page-header';
import { SummaryList } from '@/components/layout/summary-list';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { Vorgangsnummer } from '@/components/weg/vorgangsnummer';

import { VarianteBeschreibung } from '../../schluessel-einschicken/versand-variante';
import { FotoErgebnis } from './foto-ergebnis';
import { JetztBezahlen } from './jetzt-bezahlen';
import { NachweisBereich } from './nachweis-bereich';
import { SendungsnummerFormular } from './sendungsnummer-formular';

interface BestellungSeiteProps {
  params: Promise<{ id: string }>;
  /**
   * `t` ist der geheime Link-Schlüssel aus der Bestätigung. `abbruch=1` kommt
   * von der Zahlungsseite (abgebrochen), `rueckkehr=1` nach dem Bezahlen.
   */
  searchParams: Promise<{ t?: string | string[]; abbruch?: string | string[]; rueckkehr?: string | string[] }>;
}

type Tonfall = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'outline';

const STATUS_TONE: Record<RecordStatus, Tonfall> = {
  neu: 'accent',
  'in-pruefung': 'accent',
  geprueft: 'accent',
  freigegeben: 'success',
  'nicht-moeglich': 'danger',
  'wartet-auf-kunde': 'warning',
  'in-fertigung': 'accent',
  terminiert: 'accent',
  versendet: 'success',
  abgeschlossen: 'success',
  storniert: 'danger',
};

const PAYMENT_LABELS: Record<PaymentInfo['status'], string> = {
  offen: 'Offen',
  bezahlt: 'Bezahlt',
  fehlgeschlagen: 'Nicht abgeschlossen',
  erstattet: 'Erstattet',
  'teilweise-erstattet': 'Teilweise erstattet',
};

const PAYMENT_TONE: Record<PaymentInfo['status'], Tonfall> = {
  offen: 'warning',
  bezahlt: 'success',
  fehlgeschlagen: 'danger',
  erstattet: 'neutral',
  'teilweise-erstattet': 'neutral',
};

const PAYMENT_SCOPE_LABELS: Record<PaymentInfo['scope'], string> = {
  anzahlung: 'Anzahlung',
  gesamt: 'Gesamtbetrag',
};

export const metadata: Metadata = {
  // Ohne Vorgangsnummer im Titel: Tab-Titel landen in Verläufen und Freigaben.
  title: 'Bestätigung',
  description:
    'Bestätigung Ihres Vorgangs mit Vorgangsnummer, Status, Zahlungsstatus und Zusammenfassung.',
  // Vorgangsdaten sind persönlich und gehören nicht in den Suchindex.
  robots: { index: false, follow: false },
  // Der Link-Schlüssel steht in der Adresse und darf nicht an andere Seiten gehen.
  referrer: 'strict-origin',
};

/** Beim Bestellen festgeschriebene Positionen — unabhängig von späteren Preisänderungen. */
function BestelltePositionen({ lines, totals }: { lines: OrderLine[]; totals?: OrderTotals }) {
  return (
    <section className="border-t border-border pt-8">
      <p className="text-caption font-semibold text-foreground-muted">Positionen</p>
      <h2 className="mt-1 text-title font-semibold text-foreground">Bestellte Artikel</h2>

      <ul className="mt-6 divide-y divide-border border-y border-border">
        {lines.map((line, index) => (
          <li key={`${line.productId}-${index}`} className="py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <p className="text-body font-semibold text-foreground">{line.label}</p>
              <p className="text-body font-semibold tabular-nums text-foreground">{formatCents(line.totalCents)}</p>
            </div>
            {line.details && (
              <p className="mt-1 whitespace-pre-line text-small leading-relaxed text-foreground-muted">
                {line.details}
              </p>
            )}
            <p className="mt-1 text-small text-foreground-muted"><span className="tabular-nums">{line.qty}</span> Stück zu je <span className="tabular-nums">{formatCents(line.unitPriceCents)}</span> · inkl. <span className="tabular-nums">{line.vatPercent}</span> % USt.</p>
          </li>
        ))}
      </ul>

      {totals && (
        <dl className="mt-6 space-y-3 text-small">
          <div className="flex flex-wrap justify-between gap-4">
            <dt className="text-foreground-muted">Artikel</dt>
            <dd className="font-semibold tabular-nums text-foreground">{formatCents(totals.itemsCents)}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-4">
            <dt className="text-foreground-muted">
              Versand{totals.shippingLabel ? ` · ${totals.shippingLabel}` : ''}
            </dt>
            <dd className="font-semibold tabular-nums text-foreground">{formatCents(totals.shippingCents)}</dd>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-t border-border pt-4">
            <dt className="text-body font-semibold text-foreground">Gesamtbetrag</dt>
            <dd className="text-title font-bold tabular-nums text-foreground">{formatCents(totals.totalCents)}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-4">
            <dt className="text-foreground-muted">Enthaltene Umsatzsteuer</dt>
            <dd className="font-semibold tabular-nums text-foreground">{formatCents(totals.vatCents)}</dd>
          </div>
        </dl>
      )}
    </section>
  );
}

const erster = (wert: string | string[] | undefined) => (Array.isArray(wert) ? wert[0] : wert);

/**
 * „Termin neu buchen“ (B28-AUTO-01B): ein Link zur Buchung (Assistent bzw. Buchungsseite der Freigabe) oder,
 * wenn der persönliche Link der Freigabe nicht mehr gilt, der Hinweis mit dem Weg zum Kontakt.
 */
function NeuBuchenVerweis({ weg }: { weg: NeuBuchenWeg }) {
  return weg.art === 'link' ? (
    <Link href={weg.href} className="font-semibold text-accent hover:underline">
      Termin neu buchen
    </Link>
  ) : (
    <>
      {weg.text}{' '}
      <Link href={weg.href} className="font-semibold text-accent hover:underline">
        Kontakt aufnehmen
      </Link>
    </>
  );
}

async function loadAuthorisedRecord(props: BestellungSeiteProps) {
  const [{ id }, suche] = await Promise.all([props.params, props.searchParams]);
  const token = erster(suche.t);
  const record = await getRecord(id);
  // Unbekannter Vorgang und falscher Schlüssel sehen gleich aus — so lässt
  // sich nicht herausfinden, welche Nummern existieren.
  if (!record || !token || !verifyAccessToken(token, record.accessTokenHash)) return null;
  return { record, token, abbruch: erster(suche.abbruch) === '1', rueckkehr: erster(suche.rueckkehr) === '1' };
}

export default async function BestellungSeite(props: BestellungSeiteProps) {
  // Persönliche Daten: immer zur Anfragezeit rendern, nie aus einem Seiten-Cache.
  await connection();
  const geladen = await loadAuthorisedRecord(props);

  if (!geladen) notFound();
  const { record, token } = geladen;
  const fotoanfrage = istFotoanfrage(record);
  // Anschrift für die Einsendung nur, wenn die Freigabe sie verlangt.
  const einsendeZeilen = fotoanfrage && record.approval?.sendInRequired
    ? einsendeAnschrift((await getSettings().catch(() => null))?.company)
    : [];

  const kindLabel = ART_FUER_KUNDEN[record.kind];
  // Kundenstatus aus einer Quelle (E6-OPUS-04): dieselben Wörter wie im Terminstatus; bei der Einsendung
  // mit Sendungsnummer zusätzlich der Stand „unterwegs zu uns“ (FA-SHOP-03B).
  const stand = einsendeKundenStatus(record);
  const sendung = kundenSendung(record);
  // Dieselben Schritte wie in der Bestätigung am Ende des Weges (G-38, R4).
  const schritte = naechsteSchritte(record);
  const freigegeben = fotoanfrage && record.status === 'freigegeben';
  // Einsendung (E6-OPUS-02): eigene Namen für die ersten Status, Begleitschein bis zum Eingang.
  const begleitscheinHref = begleitscheinAnzeigen(record)
    ? `/bestellung/${encodeURIComponent(record.id)}/begleitschein?t=${encodeURIComponent(token)}`
    : null;
  // Versandvarianten mit Kosten vor dem Begleitschein (A-050, Punkt 4): bei der Einsendung die gewählte,
  // bei der Freigabe mit Einsendung die Wahl zwischen den Varianten, je mit eigenem Begleitschein.
  const sendIn = (await getSettings().catch(() => null))?.sendIn ?? defaults.settings().sendIn!;
  const versandAngebot = begleitscheinHref ? einsendeAngebotFuerVorgang(record, sendIn) : null;
  // Sendung des Kunden zu uns (FA-SHOP-03B): Nummer nachtragen, solange wir die Sendung erwarten.
  const zuUns = kundenEinsendeSendung(record, sendIn);
  const einsendeSchritte = einsendeStand(record);
  const einsendung = istEinsendung(record);
  // Freigabe mit Einsendung ohne angebotene Variante: nichts zu wählen, also kein Formular, sondern der Weg zur Kontaktseite.
  const eintragWeg = nummerEintragWeg(record, versandAngebot?.optionen ?? []);
  const nummerEintragbar = eintragWeg !== null;
  const ohneVariante = eintragWeg === 'kontakt';
  const gewaehlteVariante = einsendung && versandAngebot
    ? [...versandAngebot.optionen, ...versandAngebot.sonderfaelle].find((o) => o.art === (record.payload as unknown as EinsendePayload).versand)
    : undefined;
  const zahlung = zahlungsAnsicht(record, {
    online: paymentStatus().configured,
    abbruch: geladen.abbruch,
    rueckkehr: geladen.rueckkehr,
    jetzt: new Date(),
  });
  // Widerrufsbutton: nur bei Verträgen (Bestellung, Termin mit Anzahlung).
  const widerrufbar = record.kind === 'bestellung' || record.kind === 'termin';

  // Hinweise zu diesem Vorgang: ob die Bestätigung per E-Mail rausging
  // (Mailprotokoll) und ob die Dateien gespeichert werden konnten.
  const hinweise: string[] = [];
  const mail = mailHinweis(record, mailStatus().configured);
  if (mail) hinweise.push(mail);
  if (record.uploads.length > 0 && !storageStatus().configured) {
    hinweise.push(
      'Ihre Dateien sind noch nicht dauerhaft gespeichert. '
      + 'Brauchen wir sie noch einmal, melden wir uns bei Ihnen.',
    );
  }

  const anschrift: SummarySection['rows'] = [
    {
      label: 'Name',
      value: nameMitAnrede(record.contact.salutation, record.contact.firstName, record.contact.lastName),
    },
  ];
  if (record.contact.company) {
    anschrift.push({ label: 'Firma', value: record.contact.company });
  }
  anschrift.push(
    { label: 'E-Mail', value: record.contact.email },
    { label: 'Telefon', value: record.contact.phone },
  );
  if (record.contact.street) {
    anschrift.push({ label: 'Straße', value: record.contact.street });
  }
  if (record.contact.postalCode || record.contact.city) {
    anschrift.push({
      label: 'PLZ und Ort',
      value: [record.contact.postalCode, record.contact.city].filter(Boolean).join(' '),
    });
  }
  anschrift.push({ label: 'Land', value: record.contact.country });

  // Bei Bestellungen fasst die Zusammenfassung nur Artikel und Summen zusammen —
  // die festgeschriebenen Positionen ersetzen sie, sofern vorhanden.
  const positionen = record.kind === 'bestellung' && record.lines?.length ? record.lines : null;
  const angaben = positionen ? [] : record.summary;

  const abschnitte: SummarySection[] = [...angaben, { title: 'Kontakt und Lieferanschrift', rows: anschrift }];

  if (record.appointment) {
    // Werkstatt mit Anschrift (Erg. Leitfaden §1); die Firmendaten nur für Termine laden.
    const ort = vorgangOrtText(record, (await getSettings()).company);
    abschnitte.push({
      title: 'Termin',
      rows: [
        { label: 'Datum', value: formatDate(record.appointment.date) },
        { label: 'Uhrzeit', value: `${record.appointment.time} Uhr` },
        { label: 'Dauer', value: formatDuration(record.appointment.durationMinutes) },
        { label: 'Ort', value: ort ?? '' },
      ],
    });
  }

  // Terminort und Beträge (FA-KERN-03): bei Autoschlüssel-Terminen und Partner-Anfragen.
  const weg = record.kind === 'termin' || istPartnerAnfrage(record) ? auftragswegVon(record) : undefined;
  const terminort = weg ? terminortZeile(weg, werkstattAnschrift((await getSettings().catch(() => null))?.company)?.city, record.appointment?.location) : null;
  if (weg) {
    // Den Rest erst nach dem Zahlungseingang zeigen: Vorher ist nichts angerechnet, und ein Rest neben dem
    // offenen Betrag wäre missverständlich.
    const zahlungOffen = Boolean(record.payment && record.payment.status !== 'bezahlt' && record.payment.status !== 'teilweise-erstattet');
    const betraege = auftragswegZeilen(record).filter(([name]) => name !== 'Auftragsweg' && !(zahlungOffen && name.startsWith('Rest')));
    // Zahlart des Rests, wie das Team sie bei der Freigabe genannt hat (B28-AUTO-01).
    const restZahlart = weg !== 'partner' ? restZahlartenText(record.payload?.restZahlarten as unknown[] | undefined) : null;
    if (restZahlart && !betraege.some(([name]) => name === 'Zahlart beim Termin')) betraege.push(['Zahlart des Rests', restZahlart]);
    if (betraege.length) abschnitte.push({ title: 'Beträge', rows: betraege.map(([label, value]) => ({ label, value })) });
  }
  // Freigegebene kostenlose Autoschlüssel-Anfrage (B28-AUTO-01): verbindlicher Preis und der Weg zur Terminbuchung.
  const terminBuchbar = terminFreigabeOffen(record);
  // Termin verfallen oder storniert (B28-AUTO-01B): Ein Termin aus einer Freigabe führt zurück auf deren
  // Buchungsseite, solange ihr persönlicher Link gilt, sonst Hinweis mit Kontakt; ältere Termine in den Assistenten.
  const neuBuchen = zahlung?.neuBuchen ? await neuBuchenWeg(record, token) : null;
  if (terminBuchbar) {
    abschnitte.push({ title: 'Verbindlicher Preis', rows: freigabeZeilen(record.terminFreigabe).map(([label, value]) => ({ label, value })) });
  }

  return (
    <>
      <PageHeader
        art="arbeit"
        eyebrow={record.kind === 'bestellung' ? 'Direkt kaufen' : kindLabel}
        title={stand.titel}
        lead={
          freigegeben
            ? 'Wir können Ihren Schlüssel nach Ihrer Vorlage anfertigen. Mit der Zahlung erteilen Sie den Auftrag.'
            : 'Bitte heben Sie die Vorgangsnummer auf. Mit ihr und Ihrer E-Mail-Adresse sehen Sie den Stand jederzeit nach.'
        }
        crumbs={[{ href: `/bestellung/${record.id}`, label: `${kindLabel} ${record.reference}` }]}
      />

      <div className="shell py-8 md:py-12">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="space-y-12 lg:col-span-7">
            {/* Vorgangsnummer und Stand */}
            <section className="border-t border-border pt-8">
              <h2 className="mb-4 text-title font-semibold text-foreground">Bestätigung</h2>
              <Vorgangsnummer reference={record.reference} hinweis={<>Eingegangen am {formatDateTime(record.createdAt)}.</>} />

              <div className="mt-4 flex flex-wrap gap-2">
                <Badge tone={STATUS_TONE[record.status]}>
                  Status: {stand.label}
                </Badge>
                {record.payment && zahlungZeigen(record.status, record.payment.status) && (
                  <Badge tone={PAYMENT_TONE[record.payment.status]}>
                    Zahlung: {PAYMENT_LABELS[record.payment.status]}
                  </Badge>
                )}
              </div>
            </section>

            {hinweise.length > 0 && (
              <Alert tone="info" title="Bitte beachten">
                <ul className="list-disc space-y-1 pl-4">
                  {hinweise.map((hinweis) => (
                    <li key={hinweis}>{hinweis}</li>
                  ))}
                </ul>
              </Alert>
            )}

            {/* Was gerade geschieht, in einfacher Sprache; nach dem Versand mit Sendungsnummer (G-25). */}
            <div className="space-y-3">
              <p className="max-w-measure text-body text-foreground-muted">{stand.text}</p>
              {terminort && <p className="max-w-measure text-body font-semibold text-foreground">{terminort}</p>}
              {sendung && (
                <p className="text-small text-foreground">
                  {[sendung.dienstleister, sendung.nummer && `Sendungsnummer ${sendung.nummer}`].filter(Boolean).join(', ')}
                  {sendung.link && (
                    <a
                      href={sendung.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-2 inline-flex min-h-touch items-center gap-1.5 font-semibold text-accent hover:underline"
                    >
                      Sendung verfolgen
                      <GlyphPfeilRechts size={18} />
                    </a>
                  )}
                </p>
              )}
            </div>

            <NachweisBereich record={record} token={token} />

            {terminBuchbar && (
              <section className="border-t border-border pt-8">
                <h2 className="text-title-sm font-semibold text-foreground">Termin buchen</h2>
                <p className="mt-2 max-w-measure text-small leading-relaxed text-foreground-muted">
                  {record.terminFreigabe?.bookedReference
                    ? `Zu dieser Anfrage haben Sie den Termin ${record.terminFreigabe.bookedReference} gebucht. Ist er storniert, weil die Anzahlung nicht eingegangen ist, können Sie hier neu buchen.`
                    : `Wir haben Ihre Anfrage geprüft. Wählen Sie jetzt Ihren Termin. ${ERST_MIT_BUCHUNG}`}
                </p>
                <Link
                  href={terminBuchenPfad(record.id, token)}
                  className="mt-4 inline-flex min-h-touch items-center gap-1.5 text-small font-semibold text-accent hover:underline"
                >
                  Termin wählen und verbindlich buchen
                  <GlyphPfeilRechts size={18} />
                </Link>
              </section>
            )}

            {begleitscheinHref && (
              <section className="border-t border-border pt-8">
                <h2 className="text-title-sm font-semibold text-foreground">Begleitschein</h2>
                <p className="mt-2 max-w-measure text-small leading-relaxed text-foreground-muted">
                  Drucken Sie den Begleitschein aus und legen Sie ihn dem Schlüssel bei. {VERPACKUNG_HINWEIS} Die Anschrift steht auf dem Begleitschein.
                </p>
                {einsendung || !versandAngebot ? (
                  <>
                    {gewaehlteVariante && (
                      <div className="mt-4 max-w-measure rounded-karte bg-surface-muted p-5 text-small text-foreground-muted sm:p-6">
                        <p className="font-semibold text-foreground">Ihr Versand: {gewaehlteVariante.titel}</p>
                        <p className="mt-1">
                          <VarianteBeschreibung option={gewaehlteVariante} mitStand />
                        </p>
                      </div>
                    )}
                    <a
                      href={begleitscheinHref}
                      className="mt-4 inline-flex min-h-touch items-center gap-1.5 text-small font-semibold text-accent hover:underline"
                    >
                      Begleitschein herunterladen (PDF)
                      <GlyphPfeilRechts size={18} />
                    </a>
                  </>
                ) : (
                  <>
                    <p className="mt-2 max-w-measure text-small leading-relaxed text-foreground-muted">
                      Wählen Sie, wie Sie den Schlüssel schicken. Ihre Wahl steht auf dem Begleitschein; die Kosten sehen Sie vorher.
                    </p>
                    <ul className="mt-4 grid max-w-measure gap-4">
                      {versandAngebot.optionen.map((option) => (
                        <li key={option.art} className="rounded-karte bg-surface-muted p-5 text-small text-foreground-muted sm:p-6">
                          <p className="flex flex-wrap items-center gap-2 font-semibold text-foreground">
                            {option.titel}
                            {option.empfohlen && <Badge tone="success">Empfehlung</Badge>}
                            {option.nurSonderfall && <Badge tone="outline">Sonderfall, von uns freigegeben</Badge>}
                          </p>
                          <p className="mt-1">
                            <VarianteBeschreibung option={option} mitStand />
                          </p>
                          <a
                            href={`${begleitscheinHref}&v=${encodeURIComponent(option.art)}`}
                            className="mt-2 inline-flex min-h-touch items-center gap-1.5 font-semibold text-accent hover:underline"
                          >
                            Begleitschein für {option.titel} (PDF)
                            <GlyphPfeilRechts size={18} />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </section>
            )}

            {(zuUns || nummerEintragbar) && (
              <section className="border-t border-border pt-8">
                <h2 className="text-title-sm font-semibold text-foreground">Ihre Sendung an uns</h2>
                {zuUns ? (
                  <p className="mt-2 max-w-measure text-small leading-relaxed text-foreground">
                    {[zuUns.variante, zuUns.dienstleister].filter(Boolean).join(', ')}
                    {(zuUns.variante || zuUns.dienstleister) && ': '}
                    Sendungsnummer <span className="select-all break-all font-mono tabular-nums">{zuUns.nummer}</span>
                    {zuUns.link && (
                      <a
                        href={zuUns.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-2 inline-flex min-h-touch items-center gap-1.5 font-semibold text-accent hover:underline"
                      >
                        Sendung verfolgen
                        <GlyphPfeilRechts size={18} />
                      </a>
                    )}
                  </p>
                ) : ohneVariante ? null : (
                  <p className="mt-2 max-w-measure text-small leading-relaxed text-foreground-muted">
                    Haben Sie den Schlüssel abgeschickt? Tragen Sie die Sendungsnummer vom Einlieferungsbeleg ein. Dann sehen Sie und wir, wo die Sendung ist.
                  </p>
                )}
                {nummerEintragbar && ohneVariante && (
                  <p className="mt-2 max-w-measure text-small leading-relaxed text-foreground-muted">
                    Haben Sie den Schlüssel abgeschickt? Nennen Sie uns die Sendungsnummer bitte über die{' '}
                    <Link href="/service-und-termin/kontakt" className="font-semibold text-accent hover:underline">
                      Kontaktseite
                    </Link>
                    .
                  </p>
                )}
                {nummerEintragbar && !ohneVariante && (
                  <SendungsnummerFormular
                    recordId={record.id}
                    token={token}
                    gespeichert={zuUns?.nummer}
                    {...(!einsendung && versandAngebot
                      ? {
                          varianten: versandAngebot.optionen.map((o) => ({ art: o.art, titel: o.titel })),
                          // Ohne gespeicherte Wahl keine Vorauswahl: Der Kunde wählt die Art von seinem Begleitschein.
                          vorauswahl: record.einsendeSendung?.variant,
                        }
                      : {})}
                  />
                )}
              </section>
            )}

            {einsendeSchritte && (
              <section className="border-t border-border pt-8">
                <h2 className="text-title-sm font-semibold text-foreground">Stand Ihrer Einsendung</h2>
                <ol className="mt-4 max-w-measure divide-y divide-border border-y border-border">
                  {einsendeSchritte.map((schritt) => (
                    <li
                      key={schritt.kennung}
                      className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 text-small"
                      aria-current={schritt.stand === 'aktuell' ? 'step' : undefined}
                    >
                      <span className={schritt.stand === 'offen' ? 'text-foreground-muted' : 'font-semibold text-foreground'}>
                        {schritt.titel}
                        {schritt.zusatz && <span className="ml-2 break-all font-mono font-normal tabular-nums">{schritt.zusatz}</span>}
                      </span>
                      <span className="text-foreground-muted">
                        {schritt.stand === 'erledigt' ? 'erledigt' : schritt.stand === 'aktuell' ? 'jetzt' : 'folgt'}
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {fotoanfrage && <FotoErgebnis record={record} einsendeAnschrift={einsendeZeilen} />}

            {positionen && <BestelltePositionen lines={positionen} totals={record.totals} />}

            {/* Zahlung */}
            {record.payment && (
              <section className="border-t border-border pt-8">
                <p className="text-caption font-semibold text-foreground-muted">Abrechnung</p>
                <h2 className="mt-1 text-title font-semibold text-foreground">Zahlung</h2>

                <dl className="mt-6 divide-y divide-border border-y border-border text-small">
                  <div className="flex flex-wrap items-baseline justify-between gap-4 py-3">
                    <dt className="text-foreground-muted">
                      {PAYMENT_SCOPE_LABELS[record.payment.scope]}
                    </dt>
                    <dd className="text-body font-semibold tabular-nums text-foreground">
                      {formatCents(record.payment.amountCents)}
                    </dd>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-4 py-3">
                    <dt className="text-foreground-muted">Zahlungsstatus</dt>
                    <dd className="font-semibold text-foreground">
                      {PAYMENT_LABELS[record.payment.status]}
                    </dd>
                  </div>
                  {record.payment.paidAt && (
                    <div className="flex flex-wrap items-baseline justify-between gap-4 py-3">
                      <dt className="text-foreground-muted">Bezahlt am</dt>
                      <dd className="font-semibold text-foreground">
                        {formatDateTime(record.payment.paidAt)}
                      </dd>
                    </div>
                  )}
                </dl>

                {kundenErstattung(record) && (
                  <p className="mt-6 text-body leading-relaxed text-foreground">{kundenErstattung(record)}</p>
                )}

                {zahlung && (
                  <div className="mt-6 space-y-4">
                    <Alert tone={zahlung.ton} title={zahlung.titel} role={zahlung.ton === 'info' ? 'status' : 'note'}>
                      {zahlung.text}
                      {neuBuchen && (
                        <>
                          {' '}
                          <NeuBuchenVerweis weg={neuBuchen} />
                        </>
                      )}
                    </Alert>
                    {zahlung.knopf && (
                      <JetztBezahlen
                        recordId={record.id}
                        token={token}
                        label={zahlung.knopf === 'erneut' ? 'Erneut bezahlen' : 'Jetzt bezahlen'}
                      />
                    )}
                  </div>
                )}
              </section>
            )}

            {/* Angaben */}
            <section className="border-t border-border pt-8">
              <p className="text-caption font-semibold text-foreground-muted">Übersicht</p>
              <h2 className="mt-1 text-title font-semibold text-foreground">Ihre Angaben</h2>
              <div className="mt-6">
                <SummaryList sections={abschnitte} variante="schriftfeld" hervorheben="Gesamtbetrag" />
              </div>
            </section>
          </div>

          {/* Nächste Schritte und Fragen: Seitenleiste mit Haarlinien */}
          <aside className="space-y-12 lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
            <section className="border-t border-border pt-8">
              <h2 className="text-title-sm font-semibold text-foreground">Wie es weitergeht</h2>

              {/* Erledigte Vorgänge versprechen keine weiteren Schritte (E6-OPUS-04). */}
              {stand.erledigt && neuBuchen ? (
                <p className="mt-4 text-small leading-relaxed text-foreground-muted">
                  Dieser Termin ist storniert.{neuBuchen.art === 'link' ? ' Einen neuen Termin können Sie jederzeit buchen.' : ''}{' '}
                  <NeuBuchenVerweis weg={neuBuchen} />
                </p>
              ) : stand.erledigt ? (
                <p className="mt-4 text-small leading-relaxed text-foreground-muted">
                  Sie müssen nichts mehr tun. Bei Fragen erreichen Sie uns über die Kontaktseite.
                </p>
              ) : (
                <ol className="mt-6 divide-y divide-border border-y border-border">
                  {schritte.map((schritt, index) => (
                    <li key={schritt.titel} className="py-4">
                      <p className="text-body font-semibold text-foreground">{index + 1}. {schritt.titel}</p>
                      <p className="mt-1 text-small leading-relaxed text-foreground-muted">{schritt.text}</p>
                    </li>
                  ))}
                </ol>
              )}

              <div className="mt-6">
                <p className="text-small leading-relaxed text-foreground-muted">
                  Den Stand sehen Sie jederzeit mit Ihrer Vorgangsnummer und Ihrer E-Mail-Adresse nach.
                </p>
                <Link
                  href="/service-und-termin/terminstatus"
                  className="mt-3 inline-flex min-h-touch items-center gap-1.5 text-small font-semibold text-accent hover:underline"
                >
                  Stand ansehen
                  <GlyphPfeilRechts size={18} />
                </Link>
                {kundenkontoVerfuegbar() && (
                  <p className="mt-3 text-small leading-relaxed text-foreground-muted">
                    Alle Vorgänge zu Ihrer E-Mail-Adresse sehen Sie in{' '}
                    <Link href={KONTO_LINK.href} prefetch={false} className="font-semibold text-accent underline">
                      {KONTO_LINK.label}
                    </Link>
                    , ohne Passwort.
                  </p>
                )}
              </div>
            </section>

            <section className="border-t border-border pt-8">
              <h2 className="text-title-sm font-semibold text-foreground">Fragen und Hilfe</h2>
              <ul className="mt-4 divide-y divide-border border-y border-border">
                {[
                  { href: '/service-und-termin/kontakt', label: 'Kontakt aufnehmen' },
                  { href: '/rechtliches/versand-und-zahlung', label: 'Zahlung und Versand' },
                  { href: '/rechtliches/widerruf', label: 'Widerruf und Rückgabe' },
                  { href: '/rechtliches/agb', label: 'AGB' },
                  ...(widerrufbar
                    ? [{ href: widerrufErklaerenHref(record.reference), label: 'Vertrag widerrufen' }]
                    : []),
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group flex min-h-touch items-center justify-between gap-4 py-3 text-small font-semibold text-foreground transition-colors duration-quick hover:text-accent"
                    >
                      {link.label}
                      <GlyphPfeilRechts
                        size={18}
                        className="shrink-0 text-accent transition-transform duration-quick group-hover:translate-x-1"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </>
  );
}
