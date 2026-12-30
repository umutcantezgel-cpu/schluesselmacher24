'use client';

import { useId, useState } from 'react';

import { abusModell } from '@/lib/abus/systeme';
import { MESS_ANLEITUNG } from '@/lib/abus/texte';
import { HALBZYLINDER, abusMasse, istAnderesMass, massEingabe, massFehler, type SystemWahl } from '@/lib/projektanfrage/schliessanlage-abus';
import type { DoorEntry, DoorTypeOption } from '@/lib/projektanfrage/schliessanlage-daten';
import { aussenmassWechsel, bksInnen27, masseFuer, masseInnenFuer } from '@/lib/projektanfrage/schliessanlage-plan';
import type { InfoHint } from '@/lib/types';
import { Field } from '@/components/forms/field';
import { Select, TextInput } from '@/components/forms/controls';

type Seite = 'measureA' | 'measureB';

export interface MasseProps {
  door: DoorEntry;
  system: SystemWahl;
  /** Bauformen zu Marke und Modell, mit ihren Maßlisten. */
  bauformen: DoorTypeOption[];
  measuringInfo: InfoHint;
  /** Nummer des Absatzes mit der Messanleitung; er steht nur an der ersten Tür mit Maß. */
  anleitungId: string;
  mitAnleitung: boolean;
  onChange: (patch: Partial<DoorEntry>) => void;
}

function MassAuswahl({
  label,
  info,
  wert,
  liste,
  gesperrt,
  beschrieben,
  onWahl,
}: {
  label: string;
  info?: InfoHint;
  wert: string;
  liste: number[];
  /** Gespeicherter Wert, den es hier nicht gibt: bleibt sichtbar, ist aber nicht wählbar. */
  gesperrt?: string;
  beschrieben: string;
  onWahl: (wert: string) => void;
}) {
  return (
    <Field label={label} info={info}>
      {({ id }) => (
        <Select id={id} aria-describedby={beschrieben} value={wert} onChange={(e) => onWahl(e.target.value)}>
          <option value="">Noch nicht gemessen</option>
          {liste.map((mm) => (
            <option key={mm} value={mm}>
              {mm} mm
            </option>
          ))}
          {gesperrt && (
            <option value={wert} disabled>
              {gesperrt}
            </option>
          )}
        </Select>
      )}
    </Field>
  );
}

/** Außen- und Innenmaß einer Tür, immer erst außen; bei ABUS mit „Anderes Maß anfragen“ (A-202). */
export function TuerMasse(props: MasseProps) {
  return props.system.desiredSystem === 'abus' ? <AbusMasse {...props} /> : <ListenMasse {...props} />;
}

function Anleitung({ id, zeigen }: { id: string; zeigen: boolean }) {
  return zeigen ? (
    <p id={id} className="text-small text-foreground-muted sm:col-span-full">
      {MESS_ANLEITUNG}
    </p>
  ) : null;
}

/** BKS und offene Marke: nur Maße der Liste, bei BKS innen kein 27 mm (E-05). */
function ListenMasse({ door, system, bauformen, measuringInfo, anleitungId, mitAnleitung, onChange }: MasseProps) {
  const { masseA, masseB } = masseFuer(bauformen, door.type);
  const innenGesperrt = bksInnen27(system.desiredSystem, door.measureB);
  const hinweisId = useId();
  return (
    <>
      {masseA.length > 0 && (
        <MassAuswahl label="Maß außen" info={measuringInfo} wert={door.measureA} liste={masseA} beschrieben={anleitungId} onWahl={(measureA) => onChange({ measureA })} />
      )}
      {masseB.length > 0 && (
        <MassAuswahl
          label="Maß innen"
          wert={door.measureB}
          liste={masseInnenFuer(system.desiredSystem, masseB)}
          gesperrt={innenGesperrt ? '27 mm, bei BKS nur außen' : undefined}
          beschrieben={innenGesperrt ? `${hinweisId} ${anleitungId}` : anleitungId}
          onWahl={(measureB) => onChange({ measureB })}
        />
      )}
      {innenGesperrt && (
        <p id={hinweisId} className="text-small text-foreground-muted sm:col-span-full">
          Bei BKS liegt 27 mm nur außen. Wählen Sie innen ein anderes Maß.
        </p>
      )}
      <Anleitung id={anleitungId} zeigen={mitAnleitung} />
    </>
  );
}

/** ABUS: Raster 30 bis 70 mm, verkürzte Paare je Modell, Halbzylinder mit fester Innenseite und jedes andere Maß auf Anfrage. */
function AbusMasse({ door, system, measuringInfo, anleitungId, mitAnleitung, onChange }: MasseProps) {
  const [gewaehltFrei, setGewaehltFrei] = useState(false);
  const anders = istAnderesMass(door, system);
  const frei = gewaehltFrei || anders;
  const halb = door.type === HALBZYLINDER;
  const { aussen, innen } = abusMasse(door, system.abusModell);
  const modell = abusModell(system.abusModell);
  const fehler = massFehler(door, system);
  const statusId = useId();

  const eingabe = (label: string, seite: Seite, info?: InfoHint) => (
    <Field label={`${label} in mm`} info={info}>
      {({ id }) => (
        <TextInput
          id={id}
          aria-describedby={`${statusId} ${anleitungId}`}
          value={door[seite]}
          inputMode="decimal"
          autoComplete="off"
          placeholder={seite === 'measureA' ? 'z. B. 75' : 'z. B. 40'}
          onChange={(e) => onChange({ [seite]: massEingabe(e.target.value) })}
        />
      )}
    </Field>
  );

  function zurListe() {
    setGewaehltFrei(false);
    // Ein anderes Maß wird nicht auf das nächste der Liste gesetzt; der Kunde wählt neu.
    if (anders) onChange({ measureA: '', measureB: '' });
  }

  return (
    <>
      {frei ? (
        eingabe('Maß außen', 'measureA', measuringInfo)
      ) : (
        <MassAuswahl
          label="Maß außen"
          info={measuringInfo}
          wert={door.measureA}
          liste={aussen}
          beschrieben={anleitungId}
          onWahl={(wert) => onChange(halb ? { measureA: wert } : aussenmassWechsel(door, wert, system.abusModell))}
        />
      )}
      {halb && (
        <div className="flex flex-col gap-2">
          <p className="text-small font-semibold text-foreground">Maß innen</p>
          <p className="flex min-h-12 items-center text-body text-foreground-muted">fest 10 mm</p>
        </div>
      )}
      {!halb
        && (frei ? (
          eingabe('Maß innen', 'measureB')
        ) : (
          <MassAuswahl label="Maß innen" wert={door.measureB} liste={innen} beschrieben={anleitungId} onWahl={(measureB) => onChange({ measureB })} />
        ))}

      <div className="flex flex-col gap-1 sm:col-span-full">
        <Anleitung id={anleitungId} zeigen={mitAnleitung} />
        {frei && (
          <p id={statusId} aria-live="polite" className="text-small text-foreground">
            <span className="font-semibold">{anders && !fehler ? 'Preis auf Anfrage.' : 'Anderes Maß.'}</span>{' '}
            {fehler || (anders ? 'Wir übernehmen Ihr Maß genau so.' : 'Tragen Sie ein, was Sie gemessen haben. Wir runden nichts.')}
          </p>
        )}
        <button
          type="button"
          onClick={frei ? zurListe : () => setGewaehltFrei(true)}
          className="min-h-touch self-start text-small font-semibold text-accent underline"
        >
          {frei ? 'Maß aus der Liste wählen' : 'Anderes Maß anfragen'}
        </button>
        {!frei && modell?.serie === 'Magtec' && (
          <p className="text-small text-foreground-muted">Unter 30 mm fertigt ABUS Magtec nur auf Anfrage.</p>
        )}
      </div>
    </>
  );
}
