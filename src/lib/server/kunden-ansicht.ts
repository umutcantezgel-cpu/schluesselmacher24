import { einsendeKundenStatus, kundenEinsendeSendung, type KundenEinsendeSendung } from '@/lib/einsenden/sendung';
import { istEinsendung } from '@/lib/einsenden/vorgang';
import { kundenSendung, zahlungZeigen, type KundenSendung } from '@/lib/kundenstatus';
import { vorgangOrtText } from '@/lib/terminort';
import type { AppointmentInfo, BusinessRecord, PaymentInfo, RecordKind, RecordStatus, Settings, SummarySection } from '@/lib/types';

/**
 * Was Kundinnen und Kunden von einem Vorgang sehen: feste Feldliste für Statusabfrage und Kundenkonto (E-14, Konzept
 * Abschnitt 6). Nie der ganze Datensatz: keine Dateien (Ausweise, Fahrzeugscheine), Notizen, Vermittlung, Auszahlung,
 * Mail-Protokoll oder Kennungen des Zahlungsdienstes. Ein neues Feld gehört auch in den Test (kunden-ansicht.test.ts).
 */
export interface VorgangFuerKunden {
  reference: string;
  kind: RecordKind;
  status: RecordStatus;
  /** Name und Erklärung des Status in einfacher Sprache, dieselben Wörter wie auf der Vorgangsseite (E6-OPUS-04). */
  statusLabel: string;
  statusText: string;
  statusHinweis?: string;
  /** Nach dem Versand: Dienstleister, Sendungsnummer und öffentlicher Verfolgungslink (G-25). */
  sendung?: KundenSendung;
  /** Sendung des Kunden zur Werkstatt (FA-SHOP-03B). */
  sendungZuUns?: KundenEinsendeSendung;
  createdAt: string;
  updatedAt: string;
  appointment?: AppointmentInfo;
  /** Ort des Termins mit Werkstatt-Anschrift (Erg. Leitfaden §1). */
  ort?: string;
  payment?: Pick<PaymentInfo, 'scope' | 'amountCents' | 'status' | 'paidAt'>;
  summary: SummarySection[];
}

export function vorgangFuerKunden(record: BusinessRecord, settings: Pick<Settings, 'company' | 'sendIn'> | null): VorgangFuerKunden {
  const anzeige = einsendeKundenStatus(record);
  return {
    reference: record.reference,
    kind: record.kind,
    status: record.status,
    statusLabel: anzeige.label,
    statusText: anzeige.text,
    // Der Begleitschein liegt auf der Vorgangsseite; dorthin führt nur der Link aus der Eingangsbestätigung.
    statusHinweis:
      istEinsendung(record) && record.status === 'neu'
        ? 'Den Begleitschein finden Sie über den Knopf „Stand und Begleitschein ansehen“ in unserer Eingangsbestätigung.'
        : undefined,
    sendung: kundenSendung(record),
    sendungZuUns: kundenEinsendeSendung(record, settings?.sendIn),
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    appointment: record.appointment,
    ort: record.appointment ? vorgangOrtText(record, settings?.company) : undefined,
    payment: record.payment && zahlungZeigen(record.status, record.payment.status)
      ? {
          scope: record.payment.scope,
          amountCents: record.payment.amountCents,
          status: record.payment.status,
          paidAt: record.payment.paidAt,
        }
      : undefined,
    summary: record.summary,
  };
}
