'use client';

import Link from 'next/link';

import { Select } from '@/components/forms/controls';
import { Field } from '@/components/forms/field';
import { Alert } from '@/components/ui/alert';
import { BAUJAHR_UNBEKANNT } from '@/lib/autoschluessel-anfrage';
import { generationText } from '@/lib/fahrzeuge/auswahl';
import type { VehicleModel } from '@/lib/types';

import type { AssistentData } from './schritte';

export interface SchrittBaujahrProps {
  data: Pick<AssistentData, 'generation' | 'year' | 'registrationMonth'>;
  onAendern: (neu: Partial<AssistentData>) => void;
  /** Marke und Modell als Text; „Ändern“ führt zum ersten Schritt. */
  fahrzeug: string;
  onFahrzeugAendern: () => void;
  generationen: AssistentData['generationen'];
  years: number[];
  months: Array<{ value: string; label: string }>;
  model: VehicleModel | null;
  /** Anfrage für ein Fahrzeug, das älter ist als das gepflegte Modell. */
  aeltereHref: string;
  fehlerZu: (feld: string) => string | undefined;
}

/** Schritt 3 – Baujahr oder Erstzulassung, bei Reihen mit Generationen auch die Generation (A-047). */
export function SchrittBaujahr({
  data,
  onAendern,
  fahrzeug,
  onFahrzeugAendern,
  generationen,
  years,
  months,
  model,
  aeltereHref,
  fehlerZu,
}: SchrittBaujahrProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <p className="flex flex-wrap items-baseline gap-x-3 text-body text-foreground sm:col-span-2">
        <span>
          Ihr Fahrzeug: <strong className="font-semibold">{fahrzeug}</strong>
        </span>
        <button type="button" onClick={onFahrzeugAendern} className="inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline">
          Ändern
        </button>
      </p>
      {generationen.length > 0 && (
        <div className="sm:col-span-2">
          <Field label="Generation (freiwillig)" hint="Mit bekanntem Bauzeitraum grenzt sie die Jahre ein. Quelle der Generationen: Wikidata (CC0).">
            {({ id, describedBy }) => (
              <Select
                id={id}
                aria-describedby={describedBy}
                value={data.generation}
                onChange={(event) => onAendern({ generation: event.target.value, year: '' })}
              >
                <option value="">Weiß ich nicht</option>
                {generationen.map((g) => (
                  <option key={g.bezeichnung} value={g.bezeichnung}>
                    {generationText(g)}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
      )}
      <Field
        label="Jahr"
        required
        error={fehlerZu('jahr')}
        info={{
          title: 'Wo Sie das Jahr finden',
          body:
            'Das Datum der Erstzulassung steht in der Zulassungsbescheinigung Teil I unter Feld B. '
            + 'Wenn Sie unsicher sind, nehmen Sie das Baujahr – wir gleichen es mit Ihren Fotos ab.',
        }}
      >
        {({ id, describedBy, invalid }) => (
          <Select
            id={id}
            data-feld="jahr"
            aria-describedby={describedBy}
            invalid={invalid}
            className="tabular-nums"
            value={data.year}
            onChange={(event) => onAendern({ year: event.target.value })}
          >
            <option value="">Bitte wählen</option>
            {/* Baujahr Pflicht oder ausdrücklich „weiß ich nicht“ (B28-AUTO-01); wir gleichen es mit den Unterlagen ab. */}
            <option value={BAUJAHR_UNBEKANNT}>Weiß ich nicht</option>
            {years.map((year) => (
              <option key={year} value={String(year)}>
                {year}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <Field label="Monat der Erstzulassung (freiwillig)" hint="Hilfreich, wenn die Schlüsseltechnik innerhalb eines Jahres gewechselt hat.">
        {({ id, describedBy }) => (
          <Select
            id={id}
            aria-describedby={describedBy}
            value={data.registrationMonth}
            onChange={(event) => onAendern({ registrationMonth: event.target.value })}
          >
            <option value="">Keine Angabe</option>
            {months.map((month) => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </Select>
        )}
      </Field>

      {/* Älter als das gepflegte Modell (FZ-24): Schlüsselarten und Jahre passen dort nicht, darum die Anfrage mit Fahrzeugschein. */}
      {model && (
        <p className="text-small text-foreground-muted sm:col-span-2">
          Ihr Fahrzeug ist älter als Baujahr {model.yearFrom}? Dafür gibt es eine eigene Anfrage.{' '}
          <Link href={aeltereHref} className="font-semibold text-accent hover:underline">
            Älteres Fahrzeug anfragen
          </Link>
        </p>
      )}

      {model?.notes && (
        <Alert tone="info" title="Hinweis zu diesem Modell" className="sm:col-span-2">
          {model.notes}
        </Alert>
      )}
    </div>
  );
}
