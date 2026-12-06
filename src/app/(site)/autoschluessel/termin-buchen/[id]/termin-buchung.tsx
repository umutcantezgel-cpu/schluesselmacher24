'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

import { fetchSlots, type SlotsResponse } from '@/lib/actions/booking';
import { terminBuchen, type TerminBuchungErgebnis } from '@/lib/actions/termin-buchung';
import {
  PARTNER_NACH_ZAHLUNG,
  faelligZeilen,
  standortText,
  terminortZeile,
  zahlungsPlan,
  type Auftragsweg,
  type Terminstandort,
} from '@/lib/auftragsweg';
import { formatCents, formatDate } from '@/lib/format';
import { buchungsOrt, terminBeimKunden } from '@/lib/terminort';
import type { Erreichbarkeit, PriceQuote } from '@/lib/types';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { OptionCard } from '@/components/forms/option-card';
import { AbsendeFehler, HilfeBlock } from '@/components/forms/hilfe';
import { SchutzFelder, useFormularSchutz } from '@/components/forms/formular-schutz';
import { TerminAuswahl } from '@/components/autoschluessel/termin-auswahl';
import { Bestaetigung } from '@/components/autoschluessel/bestaetigung';
import { GlyphInfo } from '@/components/visual/glyphen/info';
import { WerkstattZeile, type WerkstattAngaben } from '@/components/vertrauen/werkstatt-zeile';

/* ==========================================================================
   Verbindliche Terminbuchung (B28-AUTO-01, Schritt 3): Terminstandort, Zeitfenster, Anzahlung und
   Zustimmungen. Der Wortlaut der Zustimmungen ist der des bisherigen Schritts „Anzahlung“ im Assistenten.
   Preise kommen vom Server (Freigabe des Teams); der Server prüft beim Buchen alles erneut.
   ========================================================================== */

export interface TerminBuchungProps {
  recordId: string;
  token: string;
  anfrageNummer: string;
  leistung?: string;
  fahrzeug?: string;
  baujahr?: string;
  /** Verbindlicher Preis mit Anzahlung und Rest, Terminlänge und Vorlauf. */
  quote: PriceQuote;
  /** Wählbare Terminstandorte; die Werkstatt steht immer zuerst. */
  standorte: Array<{ standort: Terminstandort; weg: Auftragsweg }>;
  serviceId: string;
  /** Hinweis des Teams aus der Freigabe. */
  hinweis?: string;
  /** Zahlart des Rests beim Termin, etwa „bar oder mit Karte“. */
  restZahlart?: string | null;
  /** Termin frühestens ab (ISO-Datum). */
  fruehestens?: string;
  /** Vorlauf für die Zeitfenster in Tagen (mit „frühestens ab“). */
  vorlaufTage: number;
  paymentConfigured: boolean;
  werkstatt?: WerkstattAngaben;
  eigenbereichName?: string;
  erreichbarkeit?: Erreichbarkeit;
}

/** Ende der Reservierung ab jetzt (Stripe hält die Zahlungsseite 31 Minuten offen, angezeigt werden 30). */
function reservierungsEnde(): string {
  return new Date(Date.now() + 30 * 60 * 1000).toISOString();
}

function Zeilen({ zeilen }: { zeilen: Array<{ label: string; value: string; code?: boolean }> }) {
  return (
    <dl className="divide-y divide-border border-y border-border">
      {zeilen.map((zeile) => (
        <div key={zeile.label} className="flex flex-wrap items-baseline justify-between gap-2 py-2.5">
          <dt className="text-small text-foreground-muted">{zeile.label}</dt>
          <dd className={zeile.code ? 'font-mono text-title-sm font-semibold tabular-nums text-foreground' : 'text-title-sm font-semibold tabular-nums text-foreground'}>{zeile.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function TerminBuchung({
  recordId,
  token,
  anfrageNummer,
  leistung,
  fahrzeug,
  baujahr,
  quote,
  standorte,
  serviceId,
  hinweis,
  restZahlart,
  fruehestens,
  vorlaufTage,
  paymentConfigured,
  werkstatt,
  eigenbereichName,
  erreichbarkeit,
}: TerminBuchungProps) {
  const [standort, setStandort] = useState<Terminstandort>('werkstatt');
  const [slot, setSlot] = useState<{ date: string; time: string }>({ date: '', time: '' });
  const [slots, setSlots] = useState<{ days: SlotsResponse['days']; error: string | null } | null>(null);
  const [depositAccepted, setDepositAccepted] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [earlyStartRequested, setEarlyStartRequested] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [done, setDone] = useState<(TerminBuchungErgebnis & { reserviertBis?: string }) | null>(null);
  const schutz = useFormularSchutz();

  const partnerAngebot = standorte.some((s) => s.standort === 'partner');
  const partner = standort === 'partner' && partnerAngebot;
  const weg: Auftragsweg = partner ? 'partner' : (standorte[0]?.weg ?? 'hauptzentrale');
  const plan = zahlungsPlan(weg, quote);
  const direktOrt = buchungsOrt(serviceId);
  const werkstattStadt = werkstatt?.standort?.city;
  const hilfe = { telefon: werkstatt?.telefon, erreichbarkeit };

  // Zeitfenster der Werkstatt; im Partnerweg stimmt der Partnerbetrieb den Termin ab.
  useEffect(() => {
    if (partner) return;
    let abgebrochen = false;
    const misslungen = 'Die freien Termine konnten nicht geladen werden. Bitte versuchen Sie es erneut.';
    fetchSlots(quote.slotMinutes, vorlaufTage)
      .then((antwort) => {
        if (abgebrochen) return;
        const tage = fruehestens ? antwort.days.filter((tag) => tag.date >= fruehestens) : antwort.days;
        setSlots(antwort.error ? { days: [], error: antwort.error } : { days: tage, error: null });
      })
      .catch(() => {
        if (!abgebrochen) setSlots({ days: [], error: misslungen });
      });
    return () => {
      abgebrochen = true;
    };
  }, [partner, quote.slotMinutes, vorlaufTage, fruehestens]);

  const slotFrei = Boolean(
    slots?.days.some((tag) => tag.date === slot.date && tag.slots.some((s) => s.time === slot.time && s.available)),
  );
  const veraltet = Boolean(slot.date) && slots !== null && !slotFrei;
  const zustimmungen = depositAccepted && termsAccepted && earlyStartRequested;
  const vollstaendig = zustimmungen && (partner || slotFrei);

  function standortWaehlen(neu: string) {
    // Anderer Standort, anderer Betrag: Die Zustimmung zur Zahlung muss neu gegeben werden.
    setStandort(neu === 'partner' ? 'partner' : 'werkstatt');
    setDepositAccepted(false);
  }

  async function buchen() {
    if (!vollstaendig) {
      setFehler(
        !partner && !slotFrei
          ? 'Bitte wählen Sie ein freies Zeitfenster aus.'
          : 'Bitte bestätigen Sie die Anzahlung, die AGB und den Beginn vor Ablauf der Widerrufsfrist, um fortzufahren.',
      );
      return;
    }
    setSubmitting(true);
    setFehler(null);
    try {
      const ergebnis = await terminBuchen({
        recordId,
        token,
        terminstandort: partner ? 'partner' : 'werkstatt',
        appointment: partner ? undefined : { date: slot.date, time: slot.time },
        consents: { terms: termsAccepted, deposit: depositAccepted, earlyStart: earlyStartRequested },
        schutz: await schutz.daten(),
      });
      schutz.antwortBeachten(ergebnis);
      if (ergebnis.ok && ergebnis.reference) {
        setDone({ ...ergebnis, reserviertBis: ergebnis.redirectUrl ? reservierungsEnde() : undefined });
        // Wie in der Kasse: sofort zur Zahlungsseite. Ohne Anzahlung wird das Zeitfenster wieder frei.
        if (ergebnis.redirectUrl) window.location.assign(ergebnis.redirectUrl);
      } else {
        setFehler(ergebnis.error ?? 'Ihr Termin konnte nicht gebucht werden. Bitte versuchen Sie es erneut.');
      }
    } catch {
      setFehler('Ihr Termin konnte nicht gebucht werden. Bitte versuchen Sie es erneut.');
    } finally {
      setSubmitting(false);
    }
  }

  if (done?.reference) {
    return (
      <Bestaetigung
        titel="Ihre Terminbuchung ist eingegangen"
        reference={done.reference}
        appointment={done.appointment}
        weg={done.weg ?? weg}
        quote={done.quote ?? quote}
        summary={done.summary ?? []}
        notices={done.notices}
        redirectUrl={done.redirectUrl}
        reserviertBis={done.reserviertBis}
        werkstatt={werkstatt?.standort}
        restZahlart={restZahlart}
      />
    );
  }

  const anfrageZeilen = [
    { label: 'Ihre Anfrage', value: anfrageNummer, code: true },
    ...(fahrzeug ? [{ label: 'Fahrzeug', value: fahrzeug }] : []),
    ...(baujahr ? [{ label: 'Baujahr / Erstzulassung', value: baujahr }] : []),
    ...(leistung ? [{ label: 'Leistung', value: leistung }] : []),
  ];
  const preisZeilen = [
    ...faelligZeilen(weg, quote),
    ...(restZahlart && !partner ? [{ label: 'Zahlart des Rests', value: restZahlart }] : []),
    ...(fruehestens && !partner ? [{ label: 'Termin frühestens ab', value: formatDate(fruehestens) }] : []),
  ];

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-gutter">
      <div className="space-y-10 lg:col-span-8">
        {fehler && <AbsendeFehler fehler={fehler} hilfe={hilfe} titel="Buchung nicht möglich" className="mb-0" />}

        <section className="space-y-4" aria-labelledby="buchung-anfrage">
          <h2 id="buchung-anfrage" className="text-title font-semibold text-foreground">Ihre geprüfte Anfrage</h2>
          <Zeilen zeilen={anfrageZeilen} />
          {hinweis && (
            <Alert tone="info" title="Hinweis von uns">
              <p className="whitespace-pre-line">{hinweis}</p>
            </Alert>
          )}
        </section>

        <section className="space-y-4" aria-labelledby="buchung-preis">
          <h2 id="buchung-preis" className="text-title font-semibold text-foreground">Verbindlicher Preis und Terminort</h2>
          {standorte.length > 1 && (
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Terminstandort">
              {standorte.map((angebot) => (
                <OptionCard
                  key={angebot.standort}
                  name="terminstandort"
                  value={angebot.standort}
                  checked={(partner ? 'partner' : 'werkstatt') === angebot.standort}
                  onSelect={standortWaehlen}
                  title={standortText(angebot.standort, werkstattStadt, direktOrt)}
                  description={
                    angebot.standort === 'partner'
                      ? 'Zahlung des Gesamtbetrags vorab, der Partnerbetrieb stimmt den Termin mit Ihnen ab.'
                      : 'Anzahlung jetzt, Rest beim Termin.'
                  }
                />
              ))}
            </div>
          )}
          <p className="text-body font-semibold text-foreground">{terminortZeile(weg, werkstattStadt, direktOrt)}</p>
          <Zeilen zeilen={preisZeilen} />
        </section>

        <section className="space-y-4" aria-labelledby="buchung-termin">
          <h2 id="buchung-termin" className="text-title font-semibold text-foreground">
            {partner ? 'Termin beim Partnerbetrieb' : 'Termin auswählen'}
          </h2>
          {partner ? (
            <p className="max-w-measure text-small leading-relaxed text-foreground-muted">{PARTNER_NACH_ZAHLUNG}</p>
          ) : (
            <TerminAuswahl
              days={slots?.days ?? []}
              loading={slots === null}
              error={slots?.error}
              leadTimeDays={quote.leadTimeDays}
              slotMinutes={quote.slotMinutes}
              requiresVehicleOnSite={quote.requiresVehicleOnSite}
              beimKunden={terminBeimKunden(serviceId)}
              eigenbereichName={eigenbereichName}
              werkstatt={werkstatt?.standort}
              staleSelection={veraltet}
              selectedDate={slot.date}
              selectedTime={slot.time}
              onSelect={(date, time) => setSlot({ date, time })}
            />
          )}
        </section>

        {/* Zustimmungen im Wortlaut des bisherigen Schritts „Anzahlung“ (G9). */}
        <section className="space-y-5" aria-labelledby="buchung-zahlung">
          <h2 id="buchung-zahlung" className="text-title font-semibold text-foreground">{partner ? 'Zahlung' : 'Anzahlung'}</h2>
          {partner ? (
            <>
              <p className="text-small leading-relaxed text-foreground-muted">{PARTNER_NACH_ZAHLUNG}</p>
              {!paymentConfigured && (
                <Alert tone="warning" title="Online-Zahlung ist noch nicht eingerichtet">
                  <p>
                    Ihr Vorgang wird mit dem Zahlungsstatus „offen“ angelegt. Wir melden uns mit den
                    Zahlungsinformationen. Bitte bewahren Sie Ihre Vorgangsnummer auf.
                  </p>
                </Alert>
              )}
              <OptionCard
                name="anzahlung"
                value="bestaetigt"
                multiple
                checked={depositAccepted}
                onSelect={() => setDepositAccepted(!depositAccepted)}
                title={
                  plan.art === 'gesamt'
                    ? `Ich habe verstanden, dass der Gesamtbetrag von ${formatCents(plan.jetztCents)} vorab fällig ist.`
                    : 'Ich habe verstanden, dass mein Auftrag erst mit der Zahlung des Gesamtpreises verbindlich wird.'
                }
                description="Eine Anzahlung allein reicht beim vermittelten Termin nicht aus."
              />
            </>
          ) : (
            <>
              <dl className="border-y border-border py-5">
                <dt className="text-caption font-semibold text-foreground-muted">Jetzt fällig</dt>
                <dd className="mt-1 text-title font-semibold tabular-nums text-foreground">{formatCents(quote.depositCents)}</dd>
              </dl>
              <div className="space-y-2">
                <p className="text-small leading-relaxed text-foreground-muted">
                  Die Anzahlung wird <strong className="font-semibold text-foreground">vollständig
                  auf den Gesamtpreis angerechnet</strong>. Sie ist kein Zuschlag und keine
                  Bearbeitungsgebühr.
                </p>
                {quote.remainderCents !== undefined && (
                  <p className="text-small leading-relaxed text-foreground-muted">
                    Beim Termin verbleiben damit <span className="font-semibold tabular-nums">{formatCents(quote.remainderCents)}</span>.
                    {restZahlart ? ` Den Rest zahlen Sie beim Termin ${restZahlart}.` : ''}
                  </p>
                )}
              </div>
              <div role="note" className="flex items-start gap-2 rounded-karte bg-surface-muted p-5 text-small leading-relaxed text-foreground-muted sm:p-6">
                <GlyphInfo size={16} className="mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">Wofür die Anzahlung steht</p>
                  <p className="mt-1">
                    Mit der Anzahlung reservieren wir Ihnen ein festes Zeitfenster und beginnen mit der
                    Beschaffung des passenden Rohlings beziehungsweise Gehäuses. Dadurch entsteht uns
                    Aufwand, bevor Sie in der Werkstatt sind.
                  </p>
                </div>
              </div>
              {!paymentConfigured && (
                <Alert tone="warning" title="Online-Zahlung ist noch nicht eingerichtet">
                  <p>
                    Ihr Vorgang wird mit dem Zahlungsstatus „offen“ angelegt. Wir melden uns mit den
                    Zahlungsinformationen. Bitte bewahren Sie Ihre Vorgangsnummer auf.
                  </p>
                </Alert>
              )}
              <OptionCard
                name="anzahlung"
                value="bestaetigt"
                multiple
                checked={depositAccepted}
                onSelect={() => setDepositAccepted(!depositAccepted)}
                title={`Ich habe verstanden, dass eine Anzahlung von ${formatCents(quote.depositCents)} anfällt.`}
                description="Sie wird vollständig auf den Gesamtpreis angerechnet."
              />
            </>
          )}

          <p className="text-small leading-relaxed text-foreground-muted">
            Bitte lesen Sie vor der Buchung unsere{' '}
            <Link href="/rechtliches/agb" target="_blank" className="font-semibold text-accent hover:underline">
              AGB
            </Link>{' '}
            und die{' '}
            <Link href="/rechtliches/widerruf" target="_blank" className="font-semibold text-accent hover:underline">
              Widerrufsbelehrung
            </Link>
            . Beide öffnen sich in einem neuen Fenster; Ihre Angaben bleiben hier erhalten.
          </p>

          <OptionCard
            name="agb"
            value="bestaetigt"
            multiple
            checked={termsAccepted}
            onSelect={() => setTermsAccepted(!termsAccepted)}
            title="Ich habe die AGB gelesen und die Widerrufsbelehrung zur Kenntnis genommen."
          />

          <OptionCard
            name="vorzeitiger-beginn"
            value="verlangt"
            multiple
            checked={earlyStartRequested}
            onSelect={() => setEarlyStartRequested(!earlyStartRequested)}
            title="Ich verlange ausdrücklich, dass Sie vor Ablauf der Widerrufsfrist mit der Leistung beginnen (z. B. Rohling bestellen)."
            description="Mir ist bekannt, dass ich bei vollständiger Vertragserfüllung mein Widerrufsrecht verliere und bei Widerruf Wertersatz leiste."
          />
        </section>

        <div className="space-y-4 border-t border-border pt-6">
          <SchutzFelder schutz={schutz} />
          {werkstatt?.standort && <WerkstattZeile standort={werkstatt.standort} telefon={werkstatt.telefon} />}
          <Button type="button" size="lg" onClick={buchen} loading={submitting} disabled={submitting} className="w-full sm:w-auto">
            Zahlungspflichtig buchen
          </Button>
          {!vollstaendig && (
            <p className="text-small text-foreground-muted" role="status">
              {!partner && !slotFrei
                ? 'Bitte wählen Sie ein freies Zeitfenster und bestätigen Sie die drei Punkte oben.'
                : 'Bitte bestätigen Sie die drei Punkte oben.'}
            </p>
          )}
        </div>
      </div>

      <aside className="lg:col-span-4">
        {/* Preis und Zahlung sind kritische Stellen: Telefon und Rückruf (FA Abschnitt 26, FA-QA-02). */}
        <HilfeBlock
          hilfe={hilfe}
          stelle="preis"
          titel="Fragen zu Preis oder Zahlung?"
          satz="Wir erklären Ihnen Preis und Ablauf gern am Telefon, bevor Sie buchen."
        />
      </aside>
    </div>
  );
}
