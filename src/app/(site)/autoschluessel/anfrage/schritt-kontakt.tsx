'use client';

import { useState } from 'react';

import { Select, TextArea, TextInput, type TextInputProps } from '@/components/forms/controls';
import { Field } from '@/components/forms/field';
import { Alert } from '@/components/ui/alert';

import { kontaktFehler } from './schritt-fehler';
import { COUNTRIES, type AssistentData } from './schritte';

interface TextFeldProps extends TextInputProps {
  /** Kennung für den Fokus nach „Weiter“ (`data-feld`). */
  feld: string;
  label: string;
  hint?: string;
  fehler?: string;
  rahmen?: string;
}

/** Eingabefeld mit Beschriftung und Meldung. */
function TextFeld({ feld, label, hint, fehler, rahmen, required, ...eingabe }: TextFeldProps) {
  return (
    <Field label={label} required={required} hint={hint} error={fehler} className={rahmen}>
      {({ id, describedBy, invalid }) => <TextInput {...eingabe} id={id} data-feld={feld} aria-describedby={describedBy} invalid={invalid} />}
    </Field>
  );
}

type TextAngabe = 'company' | 'firstName' | 'lastName' | 'email' | 'phone' | 'street' | 'postalCode' | 'city';

export interface SchrittKontaktProps {
  data: AssistentData;
  onAendern: (neu: Partial<AssistentData>) => void;
  /** „Weiter“ wurde mit Lücken geklickt: Jetzt stehen auch die Meldungen leerer Pflichtfelder da. */
  geprueft: boolean;
  /** Hinweis für Kunden von außerhalb, dass Termine in der Werkstatt stattfinden. */
  werkstattHinweis?: string;
}

/**
 * Schritt 10 – Kontaktdaten. Jede Lücke hat ihre Meldung am Feld (REQ-08): eine ungültige Angabe beim Verlassen
 * des Felds, eine fehlende nach dem Klick auf „Weiter“. Das Anliegen ist freiwillig (REQ-09). Die Höchstlängen
 * sind die des Servers (record-schema.ts), damit das Absenden nicht erst dort scheitert.
 */
export function SchrittKontakt({ data, onAendern, geprueft, werkstattHinweis }: SchrittKontaktProps) {
  const [verlassen, setVerlassen] = useState<ReadonlySet<string>>(() => new Set());
  const fehler = kontaktFehler(data);
  const fehlerZu = (feld: string) => fehler.find((f) => f.feld === feld && (geprueft || (f.ungueltig && verlassen.has(feld))))?.text;
  const angabe = (name: TextAngabe, feld: string) => ({
    feld,
    fehler: fehlerZu(feld),
    value: data[name],
    onChange: (event: { target: { value: string } }) => onAendern({ [name]: event.target.value }),
  });

  return (
    <div
      className="space-y-5"
      onBlur={(event) => {
        const { feld } = (event.target as HTMLElement).dataset;
        if (feld) setVerlassen((bisher) => new Set(bisher).add(feld));
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Anrede (freiwillig)">
          {({ id, describedBy }) => (
            <Select id={id} aria-describedby={describedBy} value={data.salutation} onChange={(event) => onAendern({ salutation: event.target.value })}>
              <option value="">Keine Angabe</option>
              <option value="Frau">Frau</option>
              <option value="Herr">Herr</option>
            </Select>
          )}
        </Field>
        <TextFeld {...angabe('company', 'firma')} label="Firma (freiwillig)" autoComplete="organization" maxLength={200} />
        <TextFeld {...angabe('firstName', 'vorname')} label="Vorname" required autoComplete="given-name" maxLength={120} />
        <TextFeld {...angabe('lastName', 'nachname')} label="Nachname" required autoComplete="family-name" maxLength={120} />
        <TextFeld
          {...angabe('email', 'email')}
          label="E-Mail-Adresse"
          required
          hint="An diese Adresse geht die Bestätigung mit Ihrer Vorgangsnummer."
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={254}
        />
        <TextFeld
          {...angabe('phone', 'telefon')}
          label="Telefonnummer"
          required
          hint="Für Rückfragen zu Ihrem Fahrzeug oder zum Termin."
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={60}
        />
        <TextFeld {...angabe('street', 'strasse')} label="Straße und Hausnummer (freiwillig)" rahmen="sm:col-span-2" autoComplete="street-address" maxLength={200} />

        <div className="grid grid-cols-3 gap-4 sm:col-span-2">
          <TextFeld {...angabe('postalCode', 'plz')} label="Postleitzahl" required autoComplete="postal-code" inputMode="numeric" maxLength={5} />
          <TextFeld {...angabe('city', 'ort')} label="Ort" required rahmen="col-span-2" autoComplete="address-level2" maxLength={120} />
        </div>

        {werkstattHinweis && (
          <Alert tone="info" title="Termin in unserer Werkstatt" className="sm:col-span-2">
            {werkstattHinweis}
          </Alert>
        )}

        <Field
          label="Land"
          required
          info={{
            title: 'Wozu wir die Anschrift brauchen',
            body:
              'Termine finden in unserer Werkstatt statt. Ein Einsatz bei Ihnen ist nur nach '
              + 'individueller Prüfung möglich – dafür brauchen wir mindestens Postleitzahl und Ort.',
          }}
        >
          {({ id, describedBy, invalid }) => (
            <Select
              id={id}
              aria-describedby={describedBy}
              invalid={invalid}
              value={data.country}
              onChange={(event) => onAendern({ country: event.target.value })}
            >
              {COUNTRIES.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>

      <Field
        label="Ihr Anliegen (freiwillig)"
        hint="Zum Beispiel: Zweitschlüssel gewünscht, der Funkschlüssel klemmt."
        error={fehlerZu('anliegen')}
      >
        {({ id, describedBy, invalid }) => (
          <TextArea
            id={id}
            data-feld="anliegen"
            aria-describedby={describedBy}
            invalid={invalid}
            value={data.note}
            onChange={(event) => onAendern({ note: event.target.value })}
          />
        )}
      </Field>
    </div>
  );
}
