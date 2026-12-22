'use client';

import { useState } from 'react';

import {
  CROSS_KEY_LABELS,
  CUSTOMER_TYPES,
  DESIRED_SYSTEM_LABELS,
  OBJEKTARTEN,
  WERKSPROFIL,
  WOHNUNGEN_HOECHSTENS,
  profilHinweis,
  type Lieferprofil,
  type ProjectData,
} from '@/lib/projektanfrage/schliessanlage-daten';
import {
  istVorbelegung,
  listenLeer,
  markeWechsel,
  tuerenFuerWohnungen,
  wohnungenHinweis,
  wohnungenInListe,
} from '@/lib/projektanfrage/schliessanlage-plan';
import type { InfoHint } from '@/lib/types';
import { Field } from '@/components/forms/field';
import { QuantityInput, TextArea, TextInput } from '@/components/forms/controls';
import { OptionCard } from '@/components/forms/option-card';
import { Alert } from '@/components/ui/alert';
import { hinweisMitFoto, type Bildstellenfotos } from '@/components/ui/bildstelle';
import { Button } from '@/components/ui/button';

import { Question, type Ablauf } from './bausteine';

const HINT_MARKE: InfoHint = {
  title: 'Marke der neuen Anlage',
  body:
    'Mechanische Schließanlagen planen wir mit Systemen von BKS und ABUS. Andere Hersteller oder '
    + 'Sonderlösungen auf Anfrage: Wählen Sie dann „Noch offen“ und nennen Sie Ihren Wunsch in den '
    + 'Hinweisen im Schritt Service.',
};

const HINT_LOCK_POINTS: InfoHint = {
  title: 'Schließstelle',
  body:
    'Jede Stelle, an der geschlossen wird: Türzylinder, aber auch Briefkasten, Schrank, '
    + 'Vorhangschloss oder Schranke. Eine Tür mit zwei Zylindern zählt doppelt. Eine Schätzung '
    + 'genügt, die genaue Liste entsteht im Schritt Türen.',
  figure: {
    stelle: 'schliessanlagen-schliessstellen',
    motif: 'Schemazeichnung Grundriss mit nummerierten Schließstellen',
    ratio: '4/3',
  },
};

const HINT_AREAS: InfoHint = {
  title: 'Bereich',
  body:
    'Ein Bereich ist ein Teil des Objekts, der zusammengehört: Wohnung, Etage, Abteilung, '
    + 'Werkstatt, Lager oder Außenanlage. Bereiche helfen später beim Aufbau der Ebenen.',
};

const HINT_PROPERTIES: InfoHint = {
  title: 'Liegenschaft',
  body:
    'Eine Liegenschaft ist ein Grundstück mit allem, was darauf steht. Ein Einfamilienhaus mit '
    + 'Garage ist eine Liegenschaft. Zwei Häuser an verschiedenen Adressen sind zwei.',
};

type ZaehlerFeld = 'buildings' | 'properties' | 'areas' | 'doorCount' | 'lockPoints' | 'userCount';

/** Schritt 1: Auftraggeber und Marke (REQ-42), dazu offen, in welchem Profil wir liefern. */
export function SchrittKundentyp({ flow, lieferprofil = WERKSPROFIL }: { flow: Ablauf; lieferprofil?: Lieferprofil }) {
  const d = flow.data;
  const profil = profilHinweis(lieferprofil);
  // Wie viele Türen beim Wechsel zu BKS das Maß 27 mm innen verloren haben; der Hinweis erklärt es (E-05).
  const [geleert, setGeleert] = useState(0);

  function waehleMarke(marke: ProjectData['desiredSystem']) {
    const { patch, geleert: anzahl } = markeWechsel(d, marke);
    flow.update(patch);
    setGeleert(anzahl);
  }

  function waehleKundentyp(value: string) {
    const customerType = value as ProjectData['customerType'];
    // Mehrere Liegenschaften heißt mindestens zwei; das Zählfeld folgt der Wahl.
    // Die Frage nach übergreifenden Schlüsseln gilt nur dort; beim Wechsel leeren.
    if (customerType === 'mehrere-liegenschaften') flow.update({ customerType, properties: Math.max(d.properties, 2) });
    else flow.update({ customerType, crossPropertyKeys: '' });
  }

  return (
    <div className="grid gap-6">
      <Question title="Für wen planen wir die Anlage?" required>
        {CUSTOMER_TYPES.map((option) => (
          <OptionCard
            key={option.value}
            name="kundentyp"
            value={option.value}
            checked={d.customerType === option.value}
            onSelect={waehleKundentyp}
            title={option.title}
            description={option.body}
          />
        ))}
      </Question>

      <Field label="Name der Organisation" hint="Nur ausfüllen, wenn die Anlage nicht privat genutzt wird.">
        {({ id, describedBy }) => (
          <TextInput
            id={id}
            aria-describedby={describedBy}
            value={d.organisation}
            maxLength={200}
            onChange={(e) => flow.set('organisation', e.target.value)}
            autoComplete="organization"
          />
        )}
      </Field>

      <Question title="Welche Marke wünschen Sie?" required info={HINT_MARKE} hint="Ohne Preis: Den nennt Ihnen das Angebot zu Ihrem Schließplan.">
        {(Object.keys(DESIRED_SYSTEM_LABELS) as Array<keyof typeof DESIRED_SYSTEM_LABELS>).map((value) => (
          <OptionCard
            key={value}
            name="marke"
            value={value}
            checked={d.desiredSystem === value}
            onSelect={() => waehleMarke(value)}
            title={DESIRED_SYSTEM_LABELS[value]}
            description={value === 'offen' ? 'Welche Marke zu Ihrem Objekt passt, klären wir mit Ihnen.' : undefined}
          />
        ))}
      </Question>

      {geleert > 0 && (
        <Alert tone="info" title="Maß 27 mm innen geleert">
          Bei BKS liegt 27 mm nur außen. Deshalb haben wir das Maß innen bei {geleert === 1 ? 'einer Tür' : `${geleert} Türen`} geleert.
          Bitte wählen Sie es im Schritt Türen neu.
        </Alert>
      )}

      <Alert tone="info" title={profil.titel}>
        {profil.text}
      </Alert>
    </div>
  );
}

/** Schritt 2: Objekt, Standort und geschätzte Zahlen; jeder Zähler lässt sich auf 0 stellen (REQ-43b). */
export function SchrittObjekt({ flow, bildstellen }: { flow: Ablauf; bildstellen?: Bildstellenfotos }) {
  const d = flow.data;

  const zaehler = (feld: ZaehlerFeld, label: string, max: number, zusatz: { hint?: string; info?: InfoHint } = {}) => (
    <Field label={label} {...zusatz}>
      {({ id }) => <QuantityInput id={id} label={label} value={d[feld]} min={0} max={max} onChange={(value) => flow.set(feld, value)} />}
    </Field>
  );

  return (
    <div className="grid gap-6">
      <Question title="Um welches Objekt geht es?" required hint="Wählen Sie, was am besten passt.">
        <div className="grid gap-2.5 sm:grid-cols-2">
          {OBJEKTARTEN.map((option) => (
            <OptionCard
              key={option.value}
              name="objektart"
              value={option.value}
              checked={d.objektart === option.value}
              onSelect={(value) => flow.set('objektart', value as ProjectData['objektart'])}
              title={option.title}
              description={option.body}
            />
          ))}
        </div>
      </Question>

      {d.objektart === 'mehrfamilienhaus' && <Wohnungen flow={flow} />}

      {d.objektart === 'anderes' && (
        <Field label="Welches Objekt?" required hint="Zum Beispiel Vereinsheim, Kirche oder Ferienanlage.">
          {({ id, describedBy }) => (
            <TextInput
              id={id}
              aria-describedby={describedBy}
              value={d.objektartAnders}
              maxLength={200}
              onChange={(e) => flow.set('objektartAnders', e.target.value)}
            />
          )}
        </Field>
      )}

      <Field
        label="Standort des Objekts"
        required
        hint="Postleitzahl und Ort genügen, gern mit Straße. Bei mehreren Standorten den wichtigsten oder alle."
      >
        {({ id, describedBy }) => (
          <TextInput
            id={id}
            aria-describedby={describedBy}
            value={d.standort}
            maxLength={200}
            placeholder="z. B. 35576 Wetzlar"
            autoComplete="off"
            onChange={(e) => flow.set('standort', e.target.value)}
          />
        )}
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        {zaehler('buildings', 'Anzahl Gebäude', 200)}
        {zaehler('properties', 'Anzahl Liegenschaften', 200, {
          info: HINT_PROPERTIES,
          hint: 'Bei einem Haus mit Garage auf demselben Grundstück: 1.',
        })}
        {zaehler('areas', 'Anzahl Bereiche', 500, { info: HINT_AREAS })}
        {zaehler('doorCount', 'Anzahl Türen', 2000, { hint: 'Alle Türen, die zur Anlage gehören sollen. Eine Schätzung genügt.' })}
        {zaehler('lockPoints', 'Zylinder und Schließstellen insgesamt', 2000, {
          info: hinweisMitFoto(HINT_LOCK_POINTS, bildstellen),
          hint: 'Jeder Zylinder zählt, auch an Briefkasten, Tor oder Schrank. Eine Schätzung genügt.',
        })}
        {zaehler('userCount', 'Wie viele Personen bekommen einen Schlüssel?', 5000, { hint: 'Eine Schätzung genügt.' })}
      </div>

      {d.customerType === 'mehrere-liegenschaften' && (
        <>
          {d.properties < 2 && (
            <Alert tone="warning" title="Mindestens zwei Liegenschaften">
              Sie haben „Mehrere Liegenschaften“ gewählt. Bitte geben Sie oben mindestens 2 an.
            </Alert>
          )}
          <Question
            title="Sollen einzelne Schlüssel mehrere Liegenschaften öffnen?"
            required
            hint="Zum Beispiel ein Schlüssel für Haustechnik oder Verwaltung, der an allen Standorten schließt."
          >
            {Object.entries(CROSS_KEY_LABELS).map(([value, title]) => (
              <OptionCard
                key={value}
                name="uebergreifend"
                value={value}
                checked={d.crossPropertyKeys === value}
                onSelect={() => flow.set('crossPropertyKeys', value as ProjectData['crossPropertyKeys'])}
                title={title}
              />
            ))}
          </Question>
        </>
      )}

      <Field label="Besonderheiten am Objekt" hint="Zum Beispiel Nebengebäude, Außentore, Tiefgarage, Aufzug, Technikräume.">
        {({ id, describedBy }) => (
          <TextArea
            id={id}
            aria-describedby={describedBy}
            value={d.objectNote}
            maxLength={2000}
            onChange={(e) => flow.set('objectNote', e.target.value)}
          />
        )}
      </Field>
    </div>
  );
}

/**
 * Mehrfamilienhaus (REQ-43a): Anzahl der Wohnungen, auf Wunsch füllt sie Türliste und Schlüssel. Ändert sich die Zahl
 * danach, passt der Knopf die Liste an, solange sie noch unverändert ist; Eigenes überschreibt er nie.
 */
function Wohnungen({ flow }: { flow: Ablauf }) {
  const d = flow.data;
  let knopf = '';
  if (listenLeer(d)) knopf = d.wohnungen > 0 ? 'Türen für die Wohnungen eintragen' : '';
  else if (istVorbelegung(d) && wohnungenInListe(d) !== d.wohnungen) {
    knopf = d.wohnungen === 0 ? 'Wohnungen entfernen' : `Auf ${d.wohnungen} ${d.wohnungen === 1 ? 'Wohnung' : 'Wohnungen'} anpassen`;
  }

  function eintragen() {
    const plan = tuerenFuerWohnungen(d.wohnungen);
    const tueren = plan.doors.length;
    // Die geschätzte Zahl folgt der Liste, solange sie ihr entspricht; eine höhere eigene Schätzung bleibt.
    const geschaetzt = (bisher: number) => (bisher === d.doors.length ? tueren : Math.max(bisher, tueren));
    flow.update({ ...plan, doorCount: geschaetzt(d.doorCount), lockPoints: geschaetzt(d.lockPoints) });
  }

  return (
    <div className="grid gap-4 rounded-karte bg-surface-muted p-4 sm:p-5">
      <Field
        label="Wie viele Wohnungen?"
        hint={`Bis ${WOHNUNGEN_HOECHSTENS} Wohnungen. Größere Häuser tragen Sie bitte als Türliste im Schritt Unterlagen ein.`}
      >
        {({ id }) => (
          <QuantityInput
            id={id}
            label="Anzahl Wohnungen"
            value={d.wohnungen}
            min={0}
            max={WOHNUNGEN_HOECHSTENS}
            onChange={(value) => flow.set('wohnungen', value)}
          />
        )}
      </Field>
      <div aria-live="polite" className="text-small text-foreground-muted">
        {wohnungenHinweis(d)}
      </div>
      {knopf && (
        <Button variant="outline" onClick={eintragen} className="w-full sm:w-auto sm:justify-self-start">
          {knopf}
        </Button>
      )}
    </div>
  );
}
