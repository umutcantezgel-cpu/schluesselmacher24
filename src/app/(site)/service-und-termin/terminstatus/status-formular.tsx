'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

import { fetchRecordStatus } from '@/lib/actions/booking';
import { formatCents, formatDate, formatDateTime, formatDuration } from '@/lib/format';
import type { AppointmentInfo, PaymentInfo, RecordStatus, SummarySection } from '@/lib/types';
import { scrollVerhalten } from '@/lib/bewegung';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/forms/field';
import { TextInput } from '@/components/forms/controls';
import { SummaryList } from '@/components/layout/summary-list';
import { GlyphSuche } from '@/components/visual/glyphen/suche';

const STATUS_TON: Record<RecordStatus, 'neutral' | 'accent' | 'success' | 'warning' | 'danger'> = {
  neu: 'accent',
  'in-pruefung': 'accent',
  geprueft: 'accent',
  freigegeben: 'success',
  'nicht-moeglich': 'danger',
  'wartet-auf-kunde': 'warning',
  'in-fertigung': 'accent',
  terminiert: 'success',
  versendet: 'success',
  abgeschlossen: 'success',
  storniert: 'danger',
};

const ZAHLUNG_TEXT: Record<PaymentInfo['status'], string> = {
  offen: 'offen',
  bezahlt: 'bezahlt',
  fehlgeschlagen: 'nicht abgeschlossen',
  erstattet: 'erstattet',
  'teilweise-erstattet': 'teilweise erstattet',
};

interface Ergebnis {
  reference: string;
  status: RecordStatus;
  /** Name und Erklärung des Status in einfacher Sprache, vom Server aus derselben Quelle wie die Vorgangsseite. */
  statusLabel: string;
  statusText: string;
  statusHinweis?: string;
  /** Nach dem Versand: Dienstleister, Sendungsnummer, Verfolgungslink. */
  sendung?: { dienstleister?: string; nummer?: string; link?: string };
  /** Sendung des Kunden zur Werkstatt (Einsendung). */
  sendungZuUns?: { nummer: string; dienstleister?: string; link?: string; variante?: string };
  createdAt: string;
  updatedAt: string;
  appointment?: AppointmentInfo;
  /** Ort des Termins mit Werkstatt-Anschrift, vom Server gebildet. */
  ort?: string;
  /** Ohne Kennungen des Zahlungsdienstleisters. */
  payment?: Pick<PaymentInfo, 'scope' | 'amountCents' | 'status' | 'paidAt'>;
  summary: SummarySection[];
  timeline: Array<{ at: string; actor: string; message: string }>;
}

export function TerminStatusFormular() {
  const [nummer, setNummer] = useState('');
  const [email, setEmail] = useState('');
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<{ text: string; grenze: boolean } | null>(null);
  const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null);
  const ergebnisRef = useRef<HTMLDivElement>(null);
  const fehlerRef = useRef<HTMLDivElement>(null);

  // Am Telefon liegt das Ergebnis unter dem sichtbaren Bereich: hinspringen und den Fokus mitnehmen.
  useEffect(() => {
    if (!ergebnis) return;
    ergebnisRef.current?.focus({ preventScroll: true });
    ergebnisRef.current?.scrollIntoView({ block: 'start', behavior: scrollVerhalten() });
  }, [ergebnis]);

  // Die Meldung liest das Vorleseprogramm selbst vor (role="alert"); der Fokus bleibt am Formular, nur das Bild rollt mit.
  useEffect(() => {
    if (fehler) fehlerRef.current?.scrollIntoView({ block: 'center', behavior: scrollVerhalten() });
  }, [fehler]);

  async function suchen(event: React.FormEvent) {
    event.preventDefault();
    setLaeuft(true);
    setFehler(null);
    setErgebnis(null);

    const antwort = await fetchRecordStatus(nummer, email);
    setLaeuft(false);

    if (!antwort.ok) {
      setFehler({ text: antwort.error, grenze: 'grenze' in antwort });
      return;
    }

    // Die Zeitleiste zeigt nur, was auch für Kundinnen und Kunden bestimmt ist.
    setErgebnis(antwort.record as Ergebnis);
  }

  return (
    <div className="max-w-3xl">
      <form onSubmit={suchen} className="rounded-karte bg-surface-muted p-5 md:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Vorgangsnummer"
            required
            hint="Die Nummer steht auf der Bestätigungsseite und in Ihrer Bestätigungsmail."
          >
            {({ id, describedBy }) => (
              <TextInput
                id={id}
                aria-describedby={describedBy}
                value={nummer}
                onChange={(e) => setNummer(e.target.value)}
                placeholder="SM24-…"
                className="font-mono"
                required
              />
            )}
          </Field>

          <Field label="E-Mail-Adresse" required hint="Die Adresse, die Sie bei Ihrem Auftrag oder Ihrer Anfrage angegeben haben.">
            {({ id, describedBy }) => (
              <TextInput
                id={id}
                aria-describedby={describedBy}
                type="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            )}
          </Field>
        </div>

        <Button type="submit" className="mt-5" loading={laeuft}>
          <GlyphSuche size={16} />
          Stand ansehen
        </Button>
      </form>

      {fehler && (
        <div ref={fehlerRef}>
          {/* An der Abfragegrenze wurde nicht gesucht: „Nichts gefunden“ klänge, als gäbe es den Vorgang nicht. */}
          <Alert tone="warning" title={fehler.grenze ? 'Bitte später noch einmal versuchen' : 'Nichts gefunden'} className="mt-6" role="alert">
            {fehler.text} {fehler.grenze ? 'Wenn es eilt' : 'Wenn Sie die Nummer nicht mehr haben'}, helfen wir Ihnen über die{' '}
            <Link href="/service-und-termin/kontakt" className="font-semibold underline">
              Kontaktseite
            </Link>
            {' '}weiter.
          </Alert>
        </div>
      )}

      {ergebnis && (
        <div
          ref={ergebnisRef}
          tabIndex={-1}
          role="group"
          aria-label={`Stand Ihres Auftrags ${ergebnis.reference}`}
          className="mt-8 scroll-mt-24 space-y-6 outline-none"
        >
          <div>
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
              <div>
                <p className="text-caption font-semibold text-foreground-muted">
                  Vorgangsnummer
                </p>
                <p className="mt-1 break-words font-mono text-title-sm font-semibold tabular-nums text-foreground">
                  {ergebnis.reference}
                </p>
              </div>
              <Badge tone={STATUS_TON[ergebnis.status]}>{ergebnis.statusLabel}</Badge>
            </div>

            <p className="mt-4 text-body text-foreground-muted">
              {ergebnis.statusText}
              {ergebnis.statusHinweis && <span className="mt-2 block">{ergebnis.statusHinweis}</span>}
            </p>

            <dl className="mt-5 border-t border-border">
              <div className="grid gap-1 border-b border-border py-3 sm:grid-cols-12 sm:gap-4">
                <dt className="text-small font-semibold text-foreground-muted sm:col-span-5">Eingegangen am</dt>
                <dd className="text-body tabular-nums text-foreground sm:col-span-7 sm:text-right">
                  {formatDateTime(ergebnis.createdAt)}
                </dd>
              </div>
              <div className="grid gap-1 border-b border-border py-3 sm:grid-cols-12 sm:gap-4">
                <dt className="text-small font-semibold text-foreground-muted sm:col-span-5">
                  Zuletzt geändert
                </dt>
                <dd className="text-body tabular-nums text-foreground sm:col-span-7 sm:text-right">
                  {formatDateTime(ergebnis.updatedAt)}
                </dd>
              </div>

              {ergebnis.appointment && (
                <div className="grid gap-1 border-b border-border py-3 sm:grid-cols-12 sm:gap-4">
                  <dt className="text-small font-semibold text-foreground-muted sm:col-span-5">Termin</dt>
                  <dd className="text-body text-foreground sm:col-span-7 sm:text-right">
                    {formatDate(ergebnis.appointment.date)}, {ergebnis.appointment.time} Uhr ·{' '}
                    <span className="tabular-nums">
                      {formatDuration(ergebnis.appointment.durationMinutes)}
                    </span>
                    {ergebnis.ort && <span className="block">{ergebnis.ort}</span>}
                  </dd>
                </div>
              )}

              {ergebnis.sendung && (
                <div className="grid gap-1 border-b border-border py-3 sm:grid-cols-12 sm:gap-4">
                  <dt className="text-small font-semibold text-foreground-muted sm:col-span-5">Sendung</dt>
                  <dd className="text-body text-foreground sm:col-span-7 sm:text-right">
                    {ergebnis.sendung.dienstleister}
                    {ergebnis.sendung.nummer && (
                      <span className="block font-mono tabular-nums">{ergebnis.sendung.nummer}</span>
                    )}
                    {ergebnis.sendung.link && (
                      <a
                        href={ergebnis.sendung.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex min-h-touch items-center font-semibold text-accent underline"
                      >
                        Sendung verfolgen
                      </a>
                    )}
                  </dd>
                </div>
              )}

              {ergebnis.sendungZuUns && (
                <div className="grid gap-1 border-b border-border py-3 sm:grid-cols-12 sm:gap-4">
                  <dt className="text-small font-semibold text-foreground-muted sm:col-span-5">Ihre Sendung an uns</dt>
                  <dd className="text-body text-foreground sm:col-span-7 sm:text-right">
                    {ergebnis.sendungZuUns.variante ?? ergebnis.sendungZuUns.dienstleister}
                    <span className="block font-mono tabular-nums">{ergebnis.sendungZuUns.nummer}</span>
                    {ergebnis.sendungZuUns.link && (
                      <a
                        href={ergebnis.sendungZuUns.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex min-h-touch items-center font-semibold text-accent underline"
                      >
                        Sendung verfolgen
                      </a>
                    )}
                  </dd>
                </div>
              )}

              {ergebnis.payment && (
                <div className="grid gap-1 border-b border-border py-3 sm:grid-cols-12 sm:gap-4">
                  <dt className="text-small font-semibold text-foreground-muted sm:col-span-5">Zahlung</dt>
                  <dd className="text-body text-foreground sm:col-span-7 sm:text-right">
                    {ergebnis.payment.scope === 'anzahlung' ? 'Anzahlung' : 'Gesamtbetrag'}{' '}
                    <span className="tabular-nums">{formatCents(ergebnis.payment.amountCents)}</span>:{' '}
                    {ZAHLUNG_TEXT[ergebnis.payment.status]}
                    {ergebnis.payment.paidAt && `, bezahlt am ${formatDateTime(ergebnis.payment.paidAt)}`}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <SummaryList sections={ergebnis.summary} variante="schriftfeld" />

          {ergebnis.timeline.length > 0 && (
            <div>
              <h2 className="text-title-sm font-semibold text-foreground">Verlauf</h2>
              <ol className="mt-4 space-y-4 border-l border-border pl-5">
                {ergebnis.timeline.map((entry, index) => (
                  <li key={`${entry.at}-${index}`} className="relative">
                    <p className="relative text-caption tabular-nums text-foreground-muted">
                      <span
                        aria-hidden
                        className="absolute -left-5 top-1/2 h-px w-5 bg-border"
                      />
                      <span
                        aria-hidden
                        className="absolute -left-6 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-accent ring-4 ring-background"
                      />
                      {formatDateTime(entry.at)}
                    </p>
                    <p className="text-small text-foreground">{entry.message}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <Alert tone="info">
            Wenn etwas nicht stimmt oder Sie einen Termin verschieben möchten, schreiben Sie uns
            über die{' '}
            <Link href="/service-und-termin/kontakt" className="font-semibold underline">
              Kontaktseite
            </Link>
            . Bitte nennen Sie dabei Ihre Vorgangsnummer.
          </Alert>
        </div>
      )}
    </div>
  );
}
