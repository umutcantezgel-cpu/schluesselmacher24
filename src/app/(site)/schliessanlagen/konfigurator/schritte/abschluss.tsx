'use client';

import Link from 'next/link';

import { gueltigeDetails } from '@/lib/projektanfrage/schliessanlage-abus';
import { LIEFERZEIT_LANG, SICHERUNGSKARTE_HINWEIS, SYSTEM_NAMES, type DoorTypeOption } from '@/lib/projektanfrage/schliessanlage-daten';
import { buildPayloadBase, type Recommendation } from '@/lib/projektanfrage/schliessanlage-regeln';
import { formatNumber } from '@/lib/format';
import { planTabelle, schluesselGesamt, tuerAngaben } from '@/lib/projektanfrage/schliessanlage-zusammenfassung';
import type { ContactDetails, SummarySection } from '@/lib/types';
import { AnredeFeld } from '@/components/forms/anrede';
import { Field } from '@/components/forms/field';
import { TextInput, type TextInputProps } from '@/components/forms/controls';
import { SummaryList } from '@/components/layout/summary-list';
import { SchliessplanTabelle } from '@/components/schliessanlagen/schliessplan-tabelle';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { SchliessplanGrafik } from '@/components/visual/generators/schliessplan';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';

import type { Ablauf } from './bausteine';

/** Adresse der PDF-Route (REQ-37); der Plan steht nur im Körper der Anfrage, nie in der Adresse. */
export const SCHLIESSPLAN_PDF = '/schliessanlagen/konfigurator/schliessplan.pdf';

/** Schritt 9: eigener Schließplan als Grafik und PDF, Vorschlag, Kontakt, Überblick und Einwilligung. */
export function SchrittAbschluss({
  flow,
  doorTypes,
  recommendation,
  summary,
}: {
  flow: Ablauf;
  doorTypes: DoorTypeOption[];
  recommendation: Recommendation;
  summary: SummarySection[];
}) {
  const d = flow.data;
  return (
    <div className="grid gap-8">
      <EigenerPlan flow={flow} doorTypes={doorTypes} />
      <Vorschlag recommendation={recommendation} />

      <div className="grid gap-3">
        <Alert tone="info" title="Lieferzeit">
          {LIEFERZEIT_LANG}
        </Alert>
        <Alert tone="info" title="Sicherungskarte">
          {SICHERUNGSKARTE_HINWEIS}
        </Alert>
      </div>

      <Kontakt flow={flow} />

      <div>
        <h3 className="text-title-sm font-bold text-foreground">Ihre Angaben im Überblick</h3>
        <p className="mt-1 text-small leading-relaxed text-foreground-muted">
          Bitte prüfen Sie alles in Ruhe. Über die Schrittanzeige oben kommen Sie zu jedem Block zurück.
        </p>
        <SummaryList sections={summary} variante="schriftfeld" className="mt-5" />
      </div>

      <label className="flex min-h-touch cursor-pointer items-start gap-3 rounded-feld bg-surface-muted p-4">
        <input
          type="checkbox"
          checked={d.consent}
          onChange={(e) => flow.set('consent', e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 rounded border-border-strong"
        />
        <span className="text-small leading-relaxed text-foreground-muted">
          Ich habe die{' '}
          <Link href="/rechtliches/datenschutz" className="font-semibold text-accent hover:underline">
            Datenschutzerklärung
          </Link>{' '}
          gelesen und bin damit einverstanden, dass meine Angaben zur Bearbeitung dieses
          Projekts verarbeitet werden.
          <span className="ml-1 text-danger" aria-hidden>
            *
          </span>
          <span className="sr-only"> (Pflichtangabe)</span>
        </span>
      </label>
    </div>
  );
}

/**
 * Der eigene Schließplan vor dem Absenden (REQ-37): dieselbe Tabelle wie im Muster, dazu das PDF. Ein echtes Formular
 * statt eines Skripts: Der Plan geht im Körper an die Route, das PDF lädt auch am Telefon, und der Ablauf bleibt offen.
 */
function EigenerPlan({ flow, doorTypes }: { flow: Ablauf; doorTypes: DoorTypeOption[] }) {
  const { desiredSystem, abusModell, doors, groups, access } = buildPayloadBase(flow.data);
  const plan = planTabelle({ doors, groups, access });
  // Nur, was auf dem Blatt steht: Bemerkungen und freie Angaben zu Schlössern bleiben in der Anfrage.
  const daten = JSON.stringify({
    desiredSystem,
    abusModell,
    doors: doors.map((door) => ({ ...door, note: undefined, details: gueltigeDetails(door, true) })),
    groups,
    access,
  });
  const schluessel = schluesselGesamt({ groups });
  return (
    // `min-w-0`: Viele Schlüssel rollen im Rahmen der Tabelle, statt die Spalte und mit ihr die Seite zu dehnen.
    <section aria-labelledby="eigener-plan" className="min-w-0">
      <h3 id="eigener-plan" className="text-title-sm font-bold text-foreground">
        Ihr Schließplan
      </h3>
      <p className="mt-1 max-w-measure text-small leading-relaxed text-foreground-muted">
        Links stehen Ihre Türen, oben Ihre Schlüssel. Ein Punkt heißt: Dieser Schlüssel öffnet diese Tür.
      </p>
      <SchliessplanTabelle {...plan} beschriftung="Ihr Schließplan: welcher Schlüssel welche Tür öffnet" className="mt-4" />
      <p className="mt-3 text-small font-semibold text-foreground">
        {formatNumber(doors.length)} {doors.length === 1 ? 'Schließposition' : 'Schließpositionen'}, {formatNumber(schluessel)} Schlüssel,
        Sicherungskarte inklusive
      </p>
      <ol className="mt-2 divide-y divide-border border-y border-border">
        {doors.map((door, index) => (
          <li key={door.uid} className="grid gap-0.5 py-2.5 text-small sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:gap-4">
            <span className="min-w-0 break-words font-semibold text-foreground">
              {index + 1}. {plan.tueren[index]}
            </span>
            <span className="min-w-0 text-foreground-muted">{tuerAngaben(door, { desiredSystem, abusModell }, doorTypes)}</span>
          </li>
        ))}
      </ol>
      <form method="post" action={SCHLIESSPLAN_PDF} target="_blank" className="mt-4">
        <input type="hidden" name="plan" value={daten} />
        <Button type="submit" variant="outline" size="lg" className="w-full sm:w-auto">
          Schließplan als PDF herunterladen
        </Button>
      </form>
      <p className="mt-2 text-small text-foreground-muted">
        Das PDF ist zum Prüfen und Aufheben. Ihre Anfrage senden Sie erst mit „Projekt absenden“ ab. Danach bekommen Sie
        den Plan auch mit der Eingangsbestätigung per E-Mail.
      </p>
    </section>
  );
}

/** Einordnung aus den Angaben mit dem Schema des Systems, ausdrücklich ein Vorschlag. */
function Vorschlag({ recommendation }: { recommendation: Recommendation }) {
  const system = recommendation.system === SYSTEM_NAMES.ghs ? 'generalhaupt' : 'haupt';
  const titel = 'Schematische Darstellung des vorgeschlagenen Systems';
  return (
    <Card variant="muted">
      <CardBody>
        {/* Ab lg Text und Plan nebeneinander; darunter steht der Plan in voller Breite, damit seine Beschriftung lesbar bleibt (KERN 1.8) */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
          <div className="max-w-measure lg:col-span-7">
            <p className="text-caption font-semibold text-foreground-muted">Vorschlag aus Ihren Angaben</p>
            <p className="mt-2 text-title-sm font-bold text-foreground">Ihre Angaben sprechen für eine {recommendation.system}.</p>
            <ul className="mt-3 space-y-1.5">
              {recommendation.reasons.map((reason) => (
                <li key={reason} className="flex gap-2 text-small leading-relaxed text-foreground-muted">
                  <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                  {reason}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-small leading-relaxed text-foreground-muted">
              Das ist ein Vorschlag, keine Festlegung. Wir prüfen ihn im Beratungsgespräch
              gemeinsam mit Ihnen und ändern ihn, wenn Ihre Türen etwas anderes verlangen.
            </p>
            <Link
              href="/schliessanlagen#systeme"
              className="mt-4 inline-flex items-center gap-1.5 text-small font-semibold text-accent hover:underline"
            >
              Systeme noch einmal nachlesen
              <GlyphPfeilRechts size={15} />
            </Link>
          </div>
          <div className="-mx-rand bg-surface-muted py-4 sm:mx-0 sm:rounded-karte sm:p-5 lg:col-span-5">
            {/* Unter 640 px die schmale Fassung bis an den Kartenrand, ohne Innenabstand links und rechts: Bei 360 px Fensterbreite sind das 318 px und 14,1 px Schrift; mit 8 px Innenabstand waren es 302 px und 13,4 px (im Browser gemessen). Darüber die breite Fassung (FA-26-01, Rechnung in schliessplan.test.tsx) */}
            <div className="sm:hidden">
              <SchliessplanGrafik params={{ system, format: 'schmal' }} title={titel} />
            </div>
            <div className="mx-auto hidden max-w-lg sm:block lg:max-w-none">
              <SchliessplanGrafik params={{ system }} title={titel} />
            </div>
            <p className="mt-3 text-caption font-semibold text-foreground-muted">Schema des Systems, nicht Ihr Schließplan</p>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

function Kontakt({ flow }: { flow: Ablauf }) {
  const d = flow.data;
  const setContact = (key: keyof ContactDetails, value: string) => flow.update({ contact: { ...d.contact, [key]: value } });

  const feld = (
    key: Exclude<keyof ContactDetails, 'salutation'>,
    label: string,
    { required, hint, className, ...eingabe }: TextInputProps & { hint?: string } = {},
  ) => (
    <Field label={label} required={required} hint={hint} className={className}>
      {({ id, describedBy }) => (
        <TextInput id={id} aria-describedby={describedBy} value={d.contact[key] ?? ''} onChange={(e) => setContact(key, e.target.value)} {...eingabe} />
      )}
    </Field>
  );

  return (
    <div>
      <h3 className="text-title-sm font-bold text-foreground">Ihre Kontaktdaten</h3>
      <p className="mt-1 text-small leading-relaxed text-foreground-muted">
        Wir brauchen sie, um Ihnen das Angebot zu Ihrem Schließplan zu schicken.
      </p>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <AnredeFeld wert={d.contact.salutation ?? ''} onAendern={(wert) => setContact('salutation', wert)} />
        {feld('company', 'Firma oder Organisation', { autoComplete: 'organization' })}
        {feld('firstName', 'Vorname', { required: true, autoComplete: 'given-name' })}
        {feld('lastName', 'Nachname', { required: true, autoComplete: 'family-name' })}
        {feld('email', 'E-Mail', { required: true, type: 'email', autoComplete: 'email', inputMode: 'email' })}
        {feld('phone', 'Telefon', {
          required: true,
          type: 'tel',
          autoComplete: 'tel',
          inputMode: 'tel',
          hint: 'Für kurze Rückfragen zum Schließplan.',
        })}
        {feld('street', 'Straße und Hausnummer', { autoComplete: 'street-address', className: 'sm:col-span-2' })}
        {feld('postalCode', 'Postleitzahl', { autoComplete: 'postal-code', inputMode: 'numeric' })}
        {feld('city', 'Ort', { autoComplete: 'address-level2' })}
        {feld('country', 'Land', { autoComplete: 'country-name', className: 'sm:col-span-2' })}
      </div>
    </div>
  );
}
