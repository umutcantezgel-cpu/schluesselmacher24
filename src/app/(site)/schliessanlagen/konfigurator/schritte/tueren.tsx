'use client';

import { useId, useState } from 'react';

import { ERSATZSCHLOSS, istProfilzylinder, schlossTyp, teileFuer } from '@/lib/projektanfrage/schliessanlage-abus';
import { TUEREN_HOECHSTENS, type DoorTypeOption } from '@/lib/projektanfrage/schliessanlage-daten';
import { mitNeuerTuer, ohneTuer } from '@/lib/projektanfrage/schliessanlage-plan';
import type { InfoHint } from '@/lib/types';
import { Field } from '@/components/forms/field';
import { TextArea } from '@/components/forms/controls';
import { Alert } from '@/components/ui/alert';
import { GlyphPlus } from '@/components/visual/glyphen/plus';
import { cn } from '@/lib/cn';

import { Hinzufuegen, ListRow, ListenKopf, newUid, useZeilenFokus, type Ablauf } from './bausteine';
import { SchlossErsatz } from './schloss-ersatz';
import { TuerFelder } from './tuer-felder';

/** Schritt 5: eine Zeile je Tür oder Vorhängeschloss, Bauform und Maß passend zu Marke und Modell (REQ-43d bis REQ-43g, A-202). */
export function SchrittTueren({ flow, doorTypes, measuringInfo }: { flow: Ablauf; doorTypes: DoorTypeOption[]; measuringInfo: InfoHint }) {
  const d = flow.data;
  const { kopf, aufNeueZeile, aufKopf } = useZeilenFokus();
  const anleitungId = useId();
  // Die Messanleitung steht einmal, an der ersten Tür mit Maß; jedes weitere Maßfeld verweist darauf.
  const ersteMitMass = d.doors.find((door) => istProfilzylinder(door.type))?.uid;
  const voll =
    d.doors.length >= TUEREN_HOECHSTENS ? `Mehr als ${TUEREN_HOECHSTENS} Türen nennen Sie bitte in einer Türliste im Schritt Unterlagen.` : undefined;

  function neueZeile(type = '') {
    const uid = newUid('tuer');
    const { doors, access } = mitNeuerTuer(d, uid);
    flow.update({ access, doors: doors.map((door) => (door.uid === uid ? { ...door, type } : door)) });
    aufNeueZeile(uid);
  }

  return (
    <div className="grid gap-5">
      <ListenKopf titel={`Ihre Türen (${d.doors.length})`} kopf={kopf} hinzufuegen="Tür hinzufügen" onHinzufuegen={() => neueZeile()} voll={voll} />
      {/* Wer die PDF-Vorlage schon ausgefüllt hat, tippt nichts doppelt (REQ-37); derselbe Weg steht auf dem Blatt. */}
      <p className="max-w-measure text-small text-foreground-muted">
        Sie haben unseren Schließplan schon ausgefüllt? Dann genügt hier eine Zeile, zum Beispiel „siehe Plan“. Den Plan
        laden Sie im Schritt Unterlagen hoch.
      </p>

      <SchlossErsatz flow={flow} />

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
              katalog={doorTypes}
              system={d}
              measuringInfo={measuringInfo}
              anleitungId={anleitungId}
              mitAnleitung={door.uid === ersteMitMass}
              onChange={(patch) => flow.update({ doors: d.doors.map((x) => (x.uid === door.uid ? { ...x, ...patch } : x)) })}
            />
          </ListRow>
        ))}
      </ul>

      {!voll && (
        <div className="flex flex-col gap-3 sm:flex-row">
          {/* Am großen Bildschirm steht der Knopf im Kopf der Liste bei ein, zwei Zeilen noch im Bild. */}
          <Hinzufuegen onClick={() => neueZeile()} className={cn('w-full sm:w-auto', d.doors.length < 3 && 'lg:hidden')}>
            Weitere Tür hinzufügen
          </Hinzufuegen>
          {d.desiredSystem === 'abus' && (
            <Hinzufuegen onClick={() => neueZeile(schlossTyp(ERSATZSCHLOSS.id))} className="w-full sm:w-auto">
              Vorhängeschloss hinzufügen
            </Hinzufuegen>
          )}
        </div>
      )}

      <Alert tone="info" title="So füllen Sie die Liste aus">
        Geben Sie jeder Tür eine Bezeichnung, die Sie selbst wiedererkennen, zum Beispiel „Haustür“, „Büro 1. OG“ oder
        „Lager hinten“. Bauform und Maß dürfen offen bleiben. Wir prüfen jedes Maß vor dem Angebot.
      </Alert>

      <Teile flow={flow} />
    </div>
  );
}

/** Teile zu ABUS auf Anfrage (A-202, Vorgabe Seite 10), zugeklappt, damit die Türliste im Mittelpunkt bleibt. */
function Teile({ flow }: { flow: Ablauf }) {
  const d = flow.data;
  const teile = teileFuer(d);
  const gewaehlt = teile.filter((teil) => d.teile.includes(teil.id));
  const [offen, setOffen] = useState(gewaehlt.length > 0);
  if (teile.length === 0) return null;
  return (
    <details className="group border-y border-border" open={offen} onToggle={(e) => setOffen(e.currentTarget.open)}>
      <summary className="flex min-h-touch cursor-pointer list-none items-center justify-between gap-4 py-3 text-body font-semibold text-foreground [&::-webkit-details-marker]:hidden">
        Zubehör oder Ersatzteile mit anfragen
        <GlyphPlus size={20} className="shrink-0 text-accent group-open:rotate-45" />
      </summary>
      <div className="grid gap-4 pb-6">
        <fieldset className="min-w-0">
          <legend className="text-small text-foreground-muted">
            Freiwillig, Preis auf Anfrage. Für Teile einer vorhandenen Anlage brauchen wir Ihre Sicherungskarte.
          </legend>
          <div className="mt-2 grid sm:grid-cols-2">
            {teile.map((teil) => (
              <label key={teil.id} className="flex min-h-touch cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={d.teile.includes(teil.id)}
                  onChange={(e) => flow.set('teile', e.target.checked ? [...d.teile, teil.id] : d.teile.filter((id) => id !== teil.id))}
                  className="h-6 w-6 shrink-0 rounded border-border-strong"
                />
                <span className="text-body text-foreground">{teil.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {gewaehlt.length > 0 && (
          <Field label="Angaben zu den Teilen" hint="Modell, Bauform, bisherige und gewünschte Länge, Stückzahl.">
            {({ id, describedBy }) => (
              <TextArea id={id} aria-describedby={describedBy} value={d.teileHinweis} maxLength={1000} onChange={(e) => flow.set('teileHinweis', e.target.value)} />
            )}
          </Field>
        )}
      </div>
    </details>
  );
}
