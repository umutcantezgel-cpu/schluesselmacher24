import type { ReactNode } from 'react';
import Link from 'next/link';

import { formatCents, formatDate, formatDateTime, formatDuration } from '@/lib/format';
import type { VorgangFuerKunden } from '@/lib/server/kunden-ansicht';
import type { PaymentInfo, RecordStatus } from '@/lib/types';
import { SummaryList } from '@/components/layout/summary-list';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';

/*
 * Stand eines Vorgangs für Kundinnen und Kunden: Nummer, Status in einfacher Sprache, Termin, Sendung, Zahlung und
 * Zusammenfassung. Dieselbe Darstellung in der Statusabfrage und im Kundenkonto; welche Felder es gibt, legt
 * `vorgangFuerKunden` fest (src/lib/server/kunden-ansicht.ts, hier nur als Typ).
 */

export const STATUS_TON: Record<RecordStatus, 'neutral' | 'accent' | 'success' | 'warning' | 'danger'> = {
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

function Zeile({ name, zahlen, children }: { name: string; zahlen?: boolean; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-border py-3 sm:grid-cols-12 sm:gap-4">
      <dt className="text-small font-semibold text-foreground-muted sm:col-span-5">{name}</dt>
      <dd className={`text-body ${zahlen ? 'tabular-nums ' : ''}text-foreground sm:col-span-7 sm:text-right`}>{children}</dd>
    </div>
  );
}

function SendungVerfolgen({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-1 inline-flex min-h-touch items-center font-semibold text-accent underline"
    >
      Sendung verfolgen
    </a>
  );
}

export function VorgangStand({ vorgang }: { vorgang: VorgangFuerKunden }) {
  const { appointment, sendung, sendungZuUns, payment } = vorgang;
  return (
    <>
      <div>
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
          <div>
            <p className="text-caption font-semibold text-foreground-muted">Vorgangsnummer</p>
            <p className="mt-1 break-words font-mono text-title-sm font-semibold tabular-nums text-foreground">
              {vorgang.reference}
            </p>
          </div>
          <Badge tone={STATUS_TON[vorgang.status]}>{vorgang.statusLabel}</Badge>
        </div>

        <p className="mt-4 text-body text-foreground-muted">
          {vorgang.statusText}
          {vorgang.statusHinweis && <span className="mt-2 block">{vorgang.statusHinweis}</span>}
        </p>

        <dl className="mt-5 border-t border-border">
          <Zeile name="Eingegangen am" zahlen>
            {formatDateTime(vorgang.createdAt)}
          </Zeile>
          <Zeile name="Zuletzt geändert" zahlen>
            {formatDateTime(vorgang.updatedAt)}
          </Zeile>

          {appointment && (
            <Zeile name="Termin">
              {formatDate(appointment.date)}, {appointment.time} Uhr ·{' '}
              <span className="tabular-nums">{formatDuration(appointment.durationMinutes)}</span>
              {vorgang.ort && <span className="block">{vorgang.ort}</span>}
            </Zeile>
          )}

          {sendung && (
            <Zeile name="Sendung">
              {sendung.dienstleister}
              {sendung.nummer && <span className="block font-mono tabular-nums">{sendung.nummer}</span>}
              {sendung.link && <SendungVerfolgen href={sendung.link} />}
            </Zeile>
          )}

          {sendungZuUns && (
            <Zeile name="Ihre Sendung an uns">
              {sendungZuUns.variante ?? sendungZuUns.dienstleister}
              <span className="block font-mono tabular-nums">{sendungZuUns.nummer}</span>
              {sendungZuUns.link && <SendungVerfolgen href={sendungZuUns.link} />}
            </Zeile>
          )}

          {payment && (
            <Zeile name="Zahlung">
              {payment.scope === 'anzahlung' ? 'Anzahlung' : 'Gesamtbetrag'}{' '}
              <span className="tabular-nums">{formatCents(payment.amountCents)}</span>: {ZAHLUNG_TEXT[payment.status]}
              {payment.paidAt && `, bezahlt am ${formatDateTime(payment.paidAt)}`}
            </Zeile>
          )}
        </dl>
      </div>

      <SummaryList sections={vorgang.summary} variante="schriftfeld" />
    </>
  );
}

/** Hinweis unter dem Stand: wohin mit Fragen und Änderungen. */
export function VorgangHilfe() {
  return (
    <Alert tone="info">
      Wenn etwas nicht stimmt oder Sie einen Termin verschieben möchten, schreiben Sie uns über die{' '}
      <Link href="/service-und-termin/kontakt" className="font-semibold underline">
        Kontaktseite
      </Link>
      . Bitte nennen Sie dabei Ihre Vorgangsnummer.
    </Alert>
  );
}
