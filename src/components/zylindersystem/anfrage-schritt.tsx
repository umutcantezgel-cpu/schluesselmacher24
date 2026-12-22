'use client';

import Link from 'next/link';

import type { SubmitInput, SubmitResult } from '@/lib/actions/records';
import type { ContactDetails } from '@/lib/types';
import { SCHRITTE_NACH_ART } from '@/lib/wege/naechste-schritte-listen';
import { SYSTEM_ANFRAGE_QUELLE, SYSTEM_NOTIZ_HOECHSTENS } from '@/lib/zylindersystem/anfrage';
import { summeText, type SystemAufstellung } from '@/lib/zylindersystem/kern';
import type { SystemBestellung, ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { AnredeFeld } from '@/components/forms/anrede';
import { Field } from '@/components/forms/field';
import { TextArea, TextInput } from '@/components/forms/controls';
import type { FormularSchutzHandle } from '@/components/forms/formular-schutz';
import { AnfrageHinweis } from '@/components/recht/anfrage-hinweis';
import { WegBestaetigung } from '@/components/weg/bestaetigung';

/*
 * Kostenlose Anfrage mit der vollständigen Zusammenstellung (Paket B28-MAGTEC-01): Hier endet der Konfigurator statt
 * im Warenkorb, solange die Preise eines Zylindersystems nicht freigegeben sind oder ein Zylinder keinen Preis hat
 * (verkürzt, Sondermaß; REQ-24, REQ-25). Kontakt, Nachricht und Einwilligung wie bei den übrigen Anfragen; der Server
 * prüft die Zusammenstellung selbst und baut den Vorgang neu (`systemAnfrageVorgang`).
 */

/** Wie der Konfigurator abschließt: in den Warenkorb oder als kostenlose Anfrage (`useSystemAbschluss`). */
export interface SystemAbschluss {
  /** Nur für Zusammenstellungen mit Preis; ob sie einen haben, entscheidet der Ablauf aus den Daten. */
  inDenWarenkorb: (bestellung: SystemBestellung, summeCents: number) => void;
  /** Server-Aktion `submitRecord`; vom Aufrufer gereicht, damit dieser Baustein keine Server-Abhängigkeit lädt. */
  senden: (eingabe: SubmitInput) => Promise<SubmitResult>;
  schutz: FormularSchutzHandle;
}

export interface SystemAnfrageDaten {
  /** Freiwillig; fehlt in Zwischenständen von vor dem 22.12.2026. */
  anrede?: string;
  vorname: string;
  nachname: string;
  firma: string;
  email: string;
  telefon: string;
  plz: string;
  ort: string;
  notiz: string;
  consent: boolean;
}

export const LEERE_ANFRAGE: SystemAnfrageDaten = {
  anrede: '',
  vorname: '',
  nachname: '',
  firma: '',
  email: '',
  telefon: '',
  plz: '',
  ort: '',
  notiz: '',
  consent: false,
};

/** Schritt der Anfrage im Ablauf; erst danach wird gesendet. */
export const ANFRAGE_SCHRITT = {
  id: 'anfrage',
  short: 'Anfrage',
  title: 'Kostenlos anfragen',
  hint: 'Sie schicken uns die Zusammenstellung, wie Sie sie geprüft haben. Wir melden uns mit einem Angebot. Die Anfrage ist kostenlos und unverbindlich.',
};

/** Pflichtangaben der Anfrage vollständig? */
export function anfrageVollstaendig(d: SystemAnfrageDaten | undefined): boolean {
  if (!d) return false;
  return Boolean(d.vorname.trim() && d.nachname.trim() && d.email.includes('@') && d.telefon.trim() && d.consent);
}

/** Eingabe für `submitRecord`: Zusammenstellung, Nachricht und Kontakt; Zusammenfassung und Preise bildet der Server. */
export function anfrageEingabe(daten: ZylinderSystemDaten, bestellung: SystemBestellung, d: SystemAnfrageDaten): Omit<SubmitInput, 'schutz'> {
  const contact: ContactDetails = {
    ...(d.anrede ? { salutation: d.anrede } : {}),
    firstName: d.vorname.trim(),
    lastName: d.nachname.trim(),
    ...(d.firma.trim() ? { company: d.firma.trim() } : {}),
    email: d.email.trim(),
    phone: d.telefon.trim(),
    ...(d.plz.trim() ? { postalCode: d.plz.trim() } : {}),
    ...(d.ort.trim() ? { city: d.ort.trim() } : {}),
    country: 'Deutschland',
  };
  return {
    kind: 'anfrage',
    area: 'gleichschliessende-zylinder',
    process: 'gefuehrte-anfrage',
    contact,
    payload: { quelle: SYSTEM_ANFRAGE_QUELLE, system: daten.id, bestellung, notiz: d.notiz.trim(), consent: d.consent },
    summary: [],
    uploads: [],
  };
}

/** Kontakt, Nachricht und Einwilligung der Anfrage. */
export function AnfrageFelder({
  wert,
  onChange,
  aufstellung,
  preisHinweis,
}: {
  wert: SystemAnfrageDaten;
  onChange: (wert: SystemAnfrageDaten) => void;
  aufstellung: SystemAufstellung;
  preisHinweis?: string;
}) {
  const setze = (patch: Partial<SystemAnfrageDaten>) => onChange({ ...wert, ...patch });
  return (
    <div className="space-y-5">
      <p className="rounded-karte bg-surface-muted p-5 sm:p-6 text-small leading-relaxed text-foreground-muted">
        Ihre Zusammenstellung: <span className="font-semibold text-foreground">{aufstellung.zylinderAnzahl} Zylinder</span> und{' '}
        <span className="font-semibold text-foreground">{aufstellung.schluesselGesamt} Schlüssel</span>,{' '}
        {aufstellung.summeCents > 0 && 'laut Preisraster '}
        <span className="font-semibold tabular-nums text-foreground">{summeText(aufstellung)}</span>.
        {preisHinweis ? ` ${preisHinweis}.` : ''} Den verbindlichen Preis nennen wir Ihnen im Angebot.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <AnredeFeld wert={wert.anrede ?? ''} onAendern={(anrede) => setze({ anrede })} className="sm:col-span-2 sm:max-w-xs" />
        <Field label="Vorname" required>
          {({ id }) => <TextInput id={id} autoComplete="given-name" value={wert.vorname} onChange={(e) => setze({ vorname: e.target.value })} />}
        </Field>
        <Field label="Nachname" required>
          {({ id }) => <TextInput id={id} autoComplete="family-name" value={wert.nachname} onChange={(e) => setze({ nachname: e.target.value })} />}
        </Field>
        <Field label="Firma (freiwillig)" className="sm:col-span-2">
          {({ id }) => <TextInput id={id} autoComplete="organization" value={wert.firma} onChange={(e) => setze({ firma: e.target.value })} />}
        </Field>
        <Field label="E-Mail-Adresse" required hint="Hierüber erhalten Sie unser Angebot.">
          {({ id, describedBy }) => (
            <TextInput id={id} type="email" autoComplete="email" aria-describedby={describedBy} value={wert.email} onChange={(e) => setze({ email: e.target.value })} />
          )}
        </Field>
        <Field label="Telefon" required hint="Für kurze Rückfragen.">
          {({ id, describedBy }) => (
            <TextInput id={id} type="tel" inputMode="tel" autoComplete="tel" aria-describedby={describedBy} value={wert.telefon} onChange={(e) => setze({ telefon: e.target.value })} />
          )}
        </Field>
        <Field label="Postleitzahl (freiwillig)">
          {({ id }) => <TextInput id={id} inputMode="numeric" autoComplete="postal-code" value={wert.plz} onChange={(e) => setze({ plz: e.target.value })} />}
        </Field>
        <Field label="Ort (freiwillig)">
          {({ id }) => <TextInput id={id} autoComplete="address-level2" value={wert.ort} onChange={(e) => setze({ ort: e.target.value })} />}
        </Field>
        <Field label="Nachricht (freiwillig)" className="sm:col-span-2" hint="Zum Beispiel Wunschtermin oder Fragen zu den Maßen.">
          {({ id, describedBy }) => (
            <TextArea id={id} rows={3} aria-describedby={describedBy} value={wert.notiz} maxLength={SYSTEM_NOTIZ_HOECHSTENS} onChange={(e) => setze({ notiz: e.target.value })} />
          )}
        </Field>
      </div>
      <label className="flex min-h-touch cursor-pointer items-start gap-3 rounded-karte bg-surface-muted p-5 sm:p-6">
        <input
          type="checkbox"
          checked={wert.consent}
          onChange={(e) => setze({ consent: e.target.checked })}
          className="mt-0.5 h-5 w-5 shrink-0 rounded border-border-strong"
        />
        <span className="text-small leading-relaxed text-foreground-muted">
          Ich habe die{' '}
          <Link href="/rechtliches/datenschutz" className="font-semibold text-accent hover:underline">
            Datenschutzerklärung
          </Link>{' '}
          gelesen und bin damit einverstanden, dass meine Angaben zur Bearbeitung dieser Anfrage verarbeitet werden.
          <span className="ml-1 text-danger" aria-hidden>
            *
          </span>
          <span className="sr-only"> (Pflichtangabe)</span>
        </span>
      </label>
      <AnfrageHinweis />
    </div>
  );
}

/** Bestätigung nach dem Absenden, mit Vorgangsnummer und den nächsten Schritten. */
export function AnfrageEingegangen({
  reference,
  notices,
  zurueck,
}: {
  reference: string;
  notices: string[];
  zurueck: { href: string; label: string };
}) {
  return (
    <div className="mx-auto max-w-3xl py-6">
      <WegBestaetigung
        marke="Anfrage eingegangen"
        titel="Ihre Anfrage ist bei uns"
        text="Danke. Ihre Zusammenstellung ist bei uns angekommen, mit allen Zylindern, Maßen und Schlüsseln. Wir prüfen sie und schicken Ihnen ein Angebot."
        reference={reference}
        notices={notices}
        schritte={SCHRITTE_NACH_ART.anfrage}
        zurueck={zurueck}
      />
    </div>
  );
}
