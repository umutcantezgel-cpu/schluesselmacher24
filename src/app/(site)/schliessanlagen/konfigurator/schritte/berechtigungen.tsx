'use client';

import { useState } from 'react';
import Link from 'next/link';

import { HAUPTSCHLUESSEL, SCHLUESSEL_HOECHSTENS, type DoorEntry } from '@/lib/projektanfrage/schliessanlage-daten';
import { gruppenTueren, mitHauptschluessel, ohneSchluessel, schluesselName, tuerName } from '@/lib/projektanfrage/schliessanlage-plan';
import type { InfoHint } from '@/lib/types';
import { cn } from '@/lib/cn';
import { Field } from '@/components/forms/field';
import { QuantityInput, TextInput } from '@/components/forms/controls';
import { hinweisMitFoto, type Bildstellenfotos } from '@/components/ui/bildstelle';
import { InfoTip } from '@/components/ui/info-tip';

import { Hinzufuegen, ListRow, ListenKopf, newUid, useZeilenFokus, type Ablauf } from './bausteine';

const HINT_MASTER_KEY: InfoHint = {
  title: 'Übergeordneter Schlüssel',
  body:
    'Gemeint ist der Schlüssel, der alle Türen der Anlage öffnet, oft bei Leitung, Haustechnik oder '
    + 'Verwaltung. Eine Anlage mit einem solchen Schlüssel heißt Hauptschlüsselanlage (HS).',
  figure: {
    stelle: 'schliessanlagen-konfigurator-hauptschluessel',
    motif: 'Schemazeichnung: Hauptschlüssel über Nutzerschlüsseln, daneben Variante ohne Hauptschlüssel',
    ratio: '16/9',
  },
};

const HINT_RIGHTS: InfoHint = {
  title: 'Schlüssel und Türen',
  body:
    'Alle Exemplare eines Schlüssels öffnen dieselben Türen. Soll jemand eine Tür nicht öffnen können, legen Sie dafür '
    + 'einen eigenen Schlüssel an, zum Beispiel „Büro“, „Reinigung“ oder „Wohnung 1“.',
  figure: {
    stelle: 'schliessanlagen-konfigurator-rechte',
    motif: 'Schemazeichnung: links ein Schlüssel für alle Türen, rechts Ebenen mit getrennten Rechten',
    ratio: '16/9',
  },
};

const HINT_KEYS: InfoHint = {
  title: 'Anzahl der Schlüssel',
  body:
    'Rechnen Sie Ersatzschlüssel und Vertretungen mit ein. Schlüssel einer Anlage werden nach Plan gefertigt; eine '
    + 'spätere Nachbestellung ist möglich, aber aufwendiger als die Fertigung in einem Zug. '
    + '0 heißt: vorgemerkt, aber noch nicht bestellt.',
};

/** Schritt 6: je Schlüssel ein Name und eine Anzahl, dazu die Matrix „Wer öffnet welche Türen?“ (REQ-43c, REQ-43h). */
export function SchrittBerechtigungen({ flow, bildstellen }: { flow: Ablauf; bildstellen?: Bildstellenfotos }) {
  const d = flow.data;
  const { kopf, aufNeueZeile, aufKopf } = useZeilenFokus();

  function neueZeile() {
    const uid = newUid('schluessel');
    flow.update({ groups: [...d.groups, { uid, name: '', schluessel: 1 }] });
    aufNeueZeile(uid);
  }

  /** Türen eines Schlüssels setzen; die Matrix führt sie in der Reihenfolge der Türliste. */
  function setzeTueren(uid: string, tueren: string[]) {
    flow.update({ access: { ...d.access, [uid]: tueren } });
  }

  function schalte(uid: string, tuer: string, oeffnet: boolean) {
    const jetzt = d.access[uid] ?? [];
    setzeTueren(uid, oeffnet ? [...jetzt, tuer] : jetzt.filter((id) => id !== tuer));
  }

  const oeffnet = (uid: string, tuer: string) => (d.access[uid] ?? []).includes(tuer);
  const mitHaupt = d.groups.some((group) => group.uid === HAUPTSCHLUESSEL);
  const voll =
    d.groups.length >= SCHLUESSEL_HOECHSTENS ? `Mehr als ${SCHLUESSEL_HOECHSTENS} Schlüssel nennen Sie bitte in einer Liste im Schritt Unterlagen.` : undefined;

  return (
    <div className="grid gap-6">
      <div className="grid gap-3">
        <p className="max-w-measure text-body text-foreground-muted">
          In einer Schließanlage gibt es einen übergeordneten Schlüssel, der alle Türen öffnet. Soll er eine Tür nicht
          öffnen, nehmen Sie den Haken weg.{' '}
          <InfoTip hint={hinweisMitFoto(HINT_MASTER_KEY, bildstellen)} className="align-middle" />
        </p>
        {!mitHaupt && !voll && (
          <Hinzufuegen onClick={() => flow.update(mitHauptschluessel(d))} className="w-full sm:w-auto sm:justify-self-start">
            Hauptschlüssel wieder hinzufügen
          </Hinzufuegen>
        )}
        <p className="max-w-measure text-small text-foreground-muted">
          Sollen alle Schlüssel alle Türen öffnen? Dann genügen{' '}
          <Link href="/gleichschliessende-zylinder" className="font-semibold text-accent underline">
            gleichschließende Zylinder
          </Link>
          .
        </p>
      </div>

      <ListenKopf
        titel={`Ihre Schlüssel (${d.groups.length})`}
        kopf={kopf}
        hinzufuegen="Schlüssel hinzufügen"
        onHinzufuegen={neueZeile}
        voll={voll}
        info={HINT_KEYS}
      />

      <ul className="grid gap-5">
        {d.groups.map((group, index) => (
          <ListRow
            key={group.uid}
            id={group.uid}
            title={`Schlüssel ${index + 1}`}
            onRemove={() => {
              flow.update(ohneSchluessel(d, group.uid));
              aufKopf();
            }}
            removeLabel={schluesselName(group, index)}
            canRemove={d.groups.length > 1}
          >
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
              <Field label="Name des Schlüssels" required>
                {({ id }) => (
                  <TextInput
                    id={id}
                    value={group.name}
                    placeholder="z. B. Büro, Reinigung, Wohnung 1"
                    maxLength={120}
                    onChange={(e) => flow.update({ groups: d.groups.map((x) => (x.uid === group.uid ? { ...x, name: e.target.value } : x)) })}
                  />
                )}
              </Field>
              <Field label="Anzahl Schlüssel">
                {({ id }) => (
                  <QuantityInput
                    id={id}
                    label={`Anzahl für Schlüssel ${index + 1}`}
                    value={group.schluessel}
                    min={0}
                    max={2000}
                    onChange={(schluessel) => flow.update({ groups: d.groups.map((x) => (x.uid === group.uid ? { ...x, schluessel } : x)) })}
                  />
                )}
              </Field>
              <TuerenListe
                doors={d.doors}
                gewaehlt={gruppenTueren(d, group.uid)}
                onSchalte={(tuer, an) => schalte(group.uid, tuer, an)}
                onAlle={(an) => setzeTueren(group.uid, an ? d.doors.map((door) => door.uid) : [])}
              />
            </div>
          </ListRow>
        ))}
      </ul>

      {!voll && (
        <Hinzufuegen onClick={neueZeile} className={cn('w-full sm:w-auto sm:justify-self-start', d.groups.length < 3 && 'lg:hidden')}>
          Weiteren Schlüssel hinzufügen
        </Hinzufuegen>
      )}

      {/* Schließmatrix Türen × Schlüssel ab 768 px; darunter dieselbe Wahl je Schlüssel als Liste (oben) */}
      <div className="hidden md:block">
        <h3 className="flex flex-wrap items-center gap-2 text-title-sm font-bold text-foreground">
          Wer öffnet welche Türen?
          <InfoTip hint={hinweisMitFoto(HINT_RIGHTS, bildstellen)} />
        </h3>
        <p className="mt-1 max-w-measure text-small text-foreground-muted">
          Ein Haken heißt: Dieser Schlüssel öffnet diese Tür. Jeder Schlüssel braucht mindestens einen Haken.
        </p>
        <div className="mt-4 overflow-x-auto rounded-feld border border-border">
          <table className="w-full border-collapse text-small">
            <caption className="sr-only">Schließmatrix: welcher Schlüssel welche Tür öffnet</caption>
            <thead>
              <tr className="bg-surface-muted">
                <th scope="col" className="sticky left-0 bg-surface-muted px-3 py-2 text-left font-semibold text-foreground">
                  Tür
                </th>
                {d.groups.map((group, index) => (
                  <th key={group.uid} scope="col" className="min-w-24 px-2 py-2 text-center font-semibold text-foreground">
                    {schluesselName(group, index)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {d.doors.map((door, doorIndex) => (
                <tr key={door.uid} className="border-t border-border">
                  <th scope="row" className="sticky left-0 bg-surface px-3 py-1 text-left font-semibold text-foreground">
                    {tuerName(door, doorIndex)}
                  </th>
                  {d.groups.map((group, index) => (
                    <td key={group.uid} className="px-2 py-1 text-center">
                      <label className="inline-flex min-h-touch min-w-touch cursor-pointer items-center justify-center">
                        <input
                          type="checkbox"
                          checked={oeffnet(group.uid, door.uid)}
                          onChange={(e) => schalte(group.uid, door.uid, e.target.checked)}
                          aria-label={`„${schluesselName(group, index)}“ öffnet „${tuerName(door, doorIndex)}“`}
                          className="h-6 w-6 rounded border-border-strong"
                        />
                      </label>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/**
 * Am Telefon die Türen eines Schlüssels: zugeklappt in einem Satz, offen als Liste zum Anhaken. Ein neuer Schlüssel
 * beginnt offen, ein vorbelegter zu, damit viele Wohnungen keine meterlange Seite ergeben.
 */
function TuerenListe({
  doors,
  gewaehlt,
  onSchalte,
  onAlle,
}: {
  doors: DoorEntry[];
  gewaehlt: DoorEntry[];
  onSchalte: (tuer: string, oeffnet: boolean) => void;
  onAlle: (oeffnet: boolean) => void;
}) {
  const [offen, setOffen] = useState(gewaehlt.length === 0);
  const alle = gewaehlt.length === doors.length;

  if (!offen) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-karte bg-surface-muted px-3 md:hidden">
        <p className="min-w-0 py-2 text-small text-foreground">
          Öffnet: {alle ? 'alle Türen' : gewaehlt.map((door) => tuerName(door, doors.indexOf(door))).join(', ') || 'noch keine Tür'}
        </p>
        <button type="button" onClick={() => setOffen(true)} className="min-h-touch shrink-0 px-2 text-small font-semibold text-accent underline">
          Türen ändern
        </button>
      </div>
    );
  }

  const zeile = (key: string, checked: boolean, onChange: (an: boolean) => void, text: string, betont = false) => (
    <li key={key}>
      <label className="flex min-h-touch cursor-pointer items-center gap-3 px-3">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-6 w-6 shrink-0 rounded border-border-strong" />
        <span className={cn('min-w-0 break-words text-body text-foreground', betont && 'font-semibold')}>{text}</span>
      </label>
    </li>
  );
  return (
    <fieldset className="min-w-0 md:hidden">
      <legend className="text-small font-semibold text-foreground">
        Dieser Schlüssel öffnet
        <span className="ml-1 text-danger" aria-hidden>*</span>
        <span className="sr-only"> (Pflichtangabe: mindestens eine Tür)</span>
      </legend>
      <ul className="mt-2 divide-y divide-border rounded-karte bg-surface-muted">
        {zeile('alle', alle, onAlle, 'alle Türen', true)}
        {doors.map((door, index) => zeile(door.uid, gewaehlt.includes(door), (an) => onSchalte(door.uid, an), tuerName(door, index)))}
      </ul>
    </fieldset>
  );
}
