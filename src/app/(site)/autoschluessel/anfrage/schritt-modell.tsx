'use client';

import type { KatalogStatus } from '@/components/autoschluessel/fahrzeug-suche';
import type { KatalogEintrag } from '@/components/autoschluessel/fahrzeug-ziel';
import { Select, TextInput } from '@/components/forms/controls';
import { FeldFehler } from '@/components/forms/feld-fehler';
import { Field } from '@/components/forms/field';
import { OptionCard } from '@/components/forms/option-card';
import type { VehicleMake } from '@/lib/types';

import { OTHER_MODEL } from './schritte';

export interface SchrittModellProps {
  make: VehicleMake;
  modelSlug: string;
  onModell: (slug: string) => void;
  /** Liste aller Modellreihen der Marke statt der Karten, sobald der Katalog die Marke kennt (A-091). */
  ausListe: boolean;
  reihen: KatalogEintrag[];
  reihe: KatalogEintrag | null;
  katalogStatus: KatalogStatus;
  onReihe: (reihe: KatalogEintrag | null) => void;
  /** „Mein Modell ist nicht aufgeführt“ mit eigener Bezeichnung. */
  freiesModell: boolean;
  bezeichnung: string;
  onBezeichnung: (text: string) => void;
  fehlerZu: (feld: string) => string | undefined;
}

/** Schritt 2 – Modell der gewählten Marke. */
export function SchrittModell({
  make,
  modelSlug,
  onModell,
  ausListe,
  reihen,
  reihe,
  katalogStatus,
  onReihe,
  freiesModell,
  bezeichnung,
  onBezeichnung,
  fehlerZu,
}: SchrittModellProps) {
  const nichtAufgefuehrt = (
    <OptionCard
      name="modell"
      value={OTHER_MODEL}
      checked={freiesModell}
      onSelect={onModell}
      title="Mein Modell ist nicht aufgeführt"
      description="Wir ordnen Ihr Fahrzeug anhand Ihrer Angaben und Fotos manuell zu."
    />
  );

  return (
    <div className="space-y-4">
      {ausListe ? (
        <div data-feld="modell" className="space-y-4">
          {/* Alle Modellreihen der Marke aus dem Fahrzeugkatalog, so viele wie an der Kachel (A-091). */}
          <Field
            label="Modell"
            hint={katalogStatus === 'bereit' ? `${reihen.length} ${reihen.length === 1 ? 'Modellreihe' : 'Modellreihen'} von ${make.name}` : undefined}
            error={fehlerZu('modell')}
          >
            {({ id, describedBy, invalid }) => (
              <Select
                id={id}
                aria-describedby={describedBy}
                invalid={invalid}
                value={reihe && reihen.some((r) => r.id === reihe.id) ? reihe.id : ''}
                disabled={katalogStatus !== 'bereit'}
                onChange={(event) => onReihe(reihen.find((r) => r.id === event.target.value) ?? null)}
              >
                <option value="">{katalogStatus === 'bereit' ? 'Bitte wählen' : 'Liste wird geladen …'}</option>
                {reihen.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.reihe}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          {nichtAufgefuehrt}
        </div>
      ) : (
        <div data-feld="modell" className="space-y-3">
          <FeldFehler text={fehlerZu('modell')} />
          <div className="grid gap-2 sm:grid-cols-2">
            {make.models.map((entry) => (
              <OptionCard
                key={entry.id}
                name="modell"
                value={entry.slug}
                checked={modelSlug === entry.slug}
                onSelect={onModell}
                title={entry.name}
                description={`ab ${entry.yearFrom}${entry.yearTo ? ` bis ${entry.yearTo}` : ''}`}
              />
            ))}
            {nichtAufgefuehrt}
          </div>
        </div>
      )}

      {freiesModell && (
        <Field
          label="Modellbezeichnung"
          required
          hint="Bitte so genau wie möglich, zum Beispiel Baureihe und Ausstattungsvariante."
          error={fehlerZu('modell-name')}
        >
          {({ id, describedBy, invalid }) => (
            <TextInput
              id={id}
              data-feld="modell-name"
              aria-describedby={describedBy}
              invalid={invalid}
              value={bezeichnung}
              onChange={(event) => onBezeichnung(event.target.value)}
              autoComplete="off"
            />
          )}
        </Field>
      )}

      {make.intro && <p className="text-small leading-relaxed text-foreground-muted">{make.intro}</p>}
    </div>
  );
}
