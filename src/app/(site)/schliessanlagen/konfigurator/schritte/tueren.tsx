'use client';

import { useId } from 'react';

import {
  DOPPELZYLINDER,
  TUEREN_HOECHSTENS,
  VORHANGSCHLOSS,
  type DoorEntry,
  type DoorTypeOption,
  type ProjectData,
} from '@/lib/projektanfrage/schliessanlage-daten';
import {
  bauformWechsel,
  bksInnen27,
  gefahrenfunktionEinseitig,
  masseFuer,
  masseInnenFuer,
  mitNeuerTuer,
  ohneTuer,
} from '@/lib/projektanfrage/schliessanlage-plan';
import type { InfoHint } from '@/lib/types';
import { Field } from '@/components/forms/field';
import { QuantityInput, Select, TextInput } from '@/components/forms/controls';
import { Alert } from '@/components/ui/alert';
import { cn } from '@/lib/cn';

import { Hinzufuegen, ListRow, ListenKopf, newUid, useZeilenFokus, type Ablauf } from './bausteine';

const HINT_BAUFORM: InfoHint = {
  title: 'Bauform',
  body:
    'Die Bauform bestimmt, wie die Tür von innen und außen bedient wird. Wenn Sie unsicher sind, '
    + 'wählen Sie „Weiß ich noch nicht“. Wir klären das mit Ihnen oder vor Ort.',
};

const HINT_ANZAHL: InfoHint = {
  title: 'Anzahl gleicher Türen',
  body: '0 heißt: vorgemerkt, aber noch nicht bestellt.',
};

/** Schritt 5: eine Zeile je Tür, Bauform und Maß nur aus Listen (REQ-43d bis REQ-43g). */
export function SchrittTueren({ flow, doorTypes, measuringInfo }: { flow: Ablauf; doorTypes: DoorTypeOption[]; measuringInfo: InfoHint }) {
  const d = flow.data;
  const { kopf, aufNeueZeile, aufKopf } = useZeilenFokus();
  const voll =
    d.doors.length >= TUEREN_HOECHSTENS ? `Mehr als ${TUEREN_HOECHSTENS} Türen nennen Sie bitte in einer Türliste im Schritt Unterlagen.` : undefined;

  function neueZeile() {
    const uid = newUid('tuer');
    flow.update(mitNeuerTuer(d, uid));
    aufNeueZeile(uid);
  }

  return (
    <div className="grid gap-5">
      <ListenKopf titel={`Ihre Türen (${d.doors.length})`} kopf={kopf} hinzufuegen="Tür hinzufügen" onHinzufuegen={neueZeile} voll={voll} />
      {/* Wer die PDF-Vorlage schon ausgefüllt hat, tippt nichts doppelt (REQ-37); derselbe Weg steht auf dem Blatt. */}
      <p className="max-w-measure text-small text-foreground-muted">
        Sie haben unseren Schließplan schon ausgefüllt? Dann genügt hier eine Zeile, zum Beispiel „siehe Plan“. Den Plan
        laden Sie im Schritt Unterlagen hoch.
      </p>

      <ul className="grid gap-5">
        {d.doors.map((door, index) => (
          <ListRow
            key={door.uid}
            id={door.uid}
            title={`Tür ${index + 1}`}
            onRemove={() => {
              flow.update(ohneTuer(d, door.uid));
              aufKopf();
            }}
            removeLabel={door.label.trim() || `Tür ${index + 1}`}
            canRemove={d.doors.length > 1}
          >
            <TuerFelder
              door={door}
              nummer={index + 1}
              doorTypes={doorTypes}
              measuringInfo={measuringInfo}
              marke={d.desiredSystem}
              onChange={(patch) => flow.update({ doors: d.doors.map((x) => (x.uid === door.uid ? { ...x, ...patch } : x)) })}
            />
          </ListRow>
        ))}
      </ul>

      {/* Am großen Bildschirm steht der Knopf im Kopf der Liste bei ein, zwei Zeilen noch im Bild. */}
      {!voll && (
        <Hinzufuegen onClick={neueZeile} className={cn('w-full sm:w-auto sm:justify-self-start', d.doors.length < 3 && 'lg:hidden')}>
          Weitere Tür hinzufügen
        </Hinzufuegen>
      )}

      <Alert tone="info" title="So füllen Sie die Liste aus">
        Geben Sie jeder Tür eine Bezeichnung, die Sie selbst wiedererkennen, zum Beispiel „Haustür“, „Büro 1. OG“ oder
        „Lager hinten“. Außen- und Innenmaß messen Sie von der Mitte der Stulpschraube. Bauform und Maß dürfen offen
        bleiben. Wir prüfen jedes Maß vor dem Angebot.
      </Alert>
    </div>
  );
}

function TuerFelder({
  door,
  nummer,
  doorTypes,
  measuringInfo,
  marke,
  onChange,
}: {
  door: DoorEntry;
  nummer: number;
  doorTypes: DoorTypeOption[];
  measuringInfo: InfoHint;
  marke: ProjectData['desiredSystem'];
  onChange: (patch: Partial<DoorEntry>) => void;
}) {
  const { masseA, masseB } = masseFuer(doorTypes, door.type);
  const einseitig = gefahrenfunktionEinseitig(door, marke);
  // BKS hat 27 mm nur außen (E-05): innen fällt das Maß weg. Eine gespeicherte Angabe bleibt sichtbar, mit Hinweis.
  const innenGesperrt = bksInnen27(marke, door.measureB);
  // ABUS führt 27 mm nicht, dafür 28/32 bis 28/47 (REQ-24). Die Maßreihen je Marke klärt der Inhaber: Hinweis, keine Sperre.
  const abusHinweis = marke === 'abus' && masseA.includes(27);
  const hinweisId = useId();
  const innenHinweisId = useId();

  const mass = (label: string, feld: 'measureA' | 'measureB', liste: number[], info?: InfoHint) => {
    const beschrieben = [feld === 'measureB' && innenGesperrt && innenHinweisId, abusHinweis && hinweisId].filter(Boolean).join(' ');
    return (
      <Field label={label} info={info}>
        {({ id }) => (
          <Select
            id={id}
            aria-describedby={beschrieben || undefined}
            value={door[feld]}
            onChange={(e) => onChange({ [feld]: e.target.value })}
          >
            <option value="">Noch nicht gemessen</option>
            {liste.map((mm) => (
              <option key={mm} value={mm}>
                {mm} mm
              </option>
            ))}
            {feld === 'measureB' && innenGesperrt && (
              <option value={door.measureB} disabled>
                27 mm, bei BKS nur außen
              </option>
            )}
          </Select>
        )}
      </Field>
    );
  };

  return (
    // Ab 1280 px alle Angaben in einer Reihe; ab 1024 px rückt die Anzahl darunter, sonst bräche „Noch nicht gemessen“ ab.
    <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.1fr)_auto]">
      <Field label="Bezeichnung" required>
        {({ id }) => (
          <TextInput id={id} value={door.label} placeholder="z. B. Haustür" maxLength={120} onChange={(e) => onChange({ label: e.target.value })} />
        )}
      </Field>

      <Field label="Bauform" info={doorTypes.find((form) => form.id === door.type)?.info ?? HINT_BAUFORM}>
        {({ id }) => (
          <Select id={id} value={door.type} onChange={(e) => onChange(bauformWechsel(door, e.target.value, doorTypes))}>
            <option value="">Weiß ich noch nicht</option>
            {doorTypes.map((form) => (
              <option key={form.id} value={form.id}>
                {form.label}
              </option>
            ))}
          </Select>
        )}
      </Field>

      {door.type === VORHANGSCHLOSS.id && (
        <p className="py-3 text-small text-foreground-muted sm:col-span-2">Beim Vorhangschloss klären wir Größe und Bügel im Angebot.</p>
      )}
      {masseA.length > 0 && mass('Maß außen', 'measureA', masseA, measuringInfo)}
      {masseB.length > 0 && mass('Maß innen', 'measureB', masseInnenFuer(marke, masseB))}
      {innenGesperrt && (
        <p id={innenHinweisId} className="text-small text-foreground-muted sm:col-span-full">
          Bei BKS liegt 27 mm nur außen. Wählen Sie innen ein anderes Maß.
        </p>
      )}
      {abusHinweis && (
        <p id={hinweisId} className="text-small text-foreground-muted sm:col-span-full">
          ABUS führt 27 mm nicht. Die verkürzten Maße 28/32 bis 28/47 mm tragen Sie bitte unter „Bemerkung“ ein.
        </p>
      )}

      <Field label="Anzahl" info={HINT_ANZAHL} className="lg:max-xl:self-start xl:col-start-5 xl:row-start-1">
        {({ id }) => <QuantityInput id={id} label={`Anzahl für Tür ${nummer}`} value={door.qty} min={0} max={500} onChange={(qty) => onChange({ qty })} />}
      </Field>

      {door.type === DOPPELZYLINDER && (
        <div className="self-start sm:col-span-2">
          <label className="flex min-h-touch cursor-pointer items-start gap-3 py-2">
            <input
              type="checkbox"
              checked={door.gefahrenfunktion}
              onChange={(e) => onChange({ gefahrenfunktion: e.target.checked })}
              className="mt-0.5 h-6 w-6 shrink-0 rounded border-border-strong"
            />
            <span className="text-small text-foreground-muted">
              <span className="block font-semibold text-foreground">Mit Not- und Gefahrenfunktion</span>
              Sie können von außen aufschließen, auch wenn innen ein Schlüssel steckt.
              {einseitig && ' Bei 27 mm gibt es diese Funktion bei BKS nur einseitig von außen. Das berücksichtigen wir im Angebot.'}
            </span>
          </label>
        </div>
      )}

      <Field
        label="Bemerkung"
        hint="Freiwillig, zum Beispiel Brandschutztür oder Fluchttür."
        className={cn('self-start sm:col-span-2', door.type === DOPPELZYLINDER && 'lg:max-xl:col-span-1')}
      >
        {({ id, describedBy }) => (
          <TextInput id={id} aria-describedby={describedBy} value={door.note} maxLength={300} onChange={(e) => onChange({ note: e.target.value })} />
        )}
      </Field>
    </div>
  );
}
