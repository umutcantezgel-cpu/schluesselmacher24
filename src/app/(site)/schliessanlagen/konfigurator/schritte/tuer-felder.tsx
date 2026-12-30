'use client';

import {
  HEBELZYLINDER,
  KNAUFZYLINDER,
  DETAIL_HOECHSTENS,
  bauformLabel,
  bauformenFuer,
  istProfilzylinder,
  schlossVon,
  zusatzfelder,
  type SystemWahl,
} from '@/lib/projektanfrage/schliessanlage-abus';
import { DOPPELZYLINDER, VORHANGSCHLOSS, type DoorEntry, type DoorTypeOption } from '@/lib/projektanfrage/schliessanlage-daten';
import { bauformWechsel, gefahrenfunktionEinseitig } from '@/lib/projektanfrage/schliessanlage-plan';
import type { InfoHint } from '@/lib/types';
import { Field } from '@/components/forms/field';
import { QuantityInput, Select, TextInput } from '@/components/forms/controls';
import { cn } from '@/lib/cn';

import { TuerMasse } from './tuer-masse';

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

/** Felder einer Zeile der Türliste: Zylinder mit Maß, Vorhängeschloss oder Sonderform mit eigenen Angaben. */
export function TuerFelder({
  door,
  nummer,
  katalog,
  system,
  measuringInfo,
  anleitungId,
  mitAnleitung,
  onChange,
}: {
  door: DoorEntry;
  nummer: number;
  /** Bauformen aus dem Zylinderkatalog; Marke und Modell passen sie hier an. */
  katalog: DoorTypeOption[];
  system: SystemWahl;
  measuringInfo: InfoHint;
  anleitungId: string;
  mitAnleitung: boolean;
  onChange: (patch: Partial<DoorEntry>) => void;
}) {
  const bauformen = bauformenFuer(system, katalog);
  const unbekannt = door.type !== '' && !bauformen.some((form) => form.id === door.type);
  const einseitig = gefahrenfunktionEinseitig(door, system.desiredSystem);
  const schloss = schlossVon(door.type);

  return (
    // Ab 1280 px alle Angaben in einer Reihe; ab 1024 px rückt die Anzahl darunter, sonst bräche „Noch nicht gemessen“ ab.
    <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.1fr)_auto]">
      <Field label="Bezeichnung" required>
        {({ id }) => (
          <TextInput
            id={id}
            value={door.label}
            placeholder={schloss ? 'z. B. Hoftor' : 'z. B. Haustür'}
            maxLength={120}
            onChange={(e) => onChange({ label: e.target.value })}
          />
        )}
      </Field>

      <Field label="Bauform" info={bauformen.find((form) => form.id === door.type)?.info ?? HINT_BAUFORM}>
        {({ id }) => (
          <Select id={id} value={door.type} onChange={(e) => onChange(bauformWechsel(door, e.target.value, bauformen, system.desiredSystem))}>
            <option value="">Weiß ich noch nicht</option>
            {bauformen.map((form) => (
              <option key={form.id} value={form.id}>
                {form.label}
              </option>
            ))}
            {unbekannt && (
              <option value={door.type} disabled>
                {bauformLabel(door.type, katalog)}, hier nicht wählbar
              </option>
            )}
          </Select>
        )}
      </Field>

      {door.type === VORHANGSCHLOSS.id && (
        <p className="py-3 text-small text-foreground-muted sm:col-span-2">Beim Vorhangschloss klären wir Größe und Bügel im Angebot.</p>
      )}
      {schloss && (
        <p className="self-start text-small text-foreground-muted sm:col-span-2 sm:pt-7">
          <span className="font-semibold text-foreground">Preis auf Anfrage.</span> {schloss.umfang}
          {schloss.masse.length > 0 && ` ${schloss.masse.map((m) => `${m.label} ${m.wert}`).join(', ')}.`}
        </p>
      )}
      {istProfilzylinder(door.type) && (
        <TuerMasse
          door={door}
          system={system}
          bauformen={bauformen}
          measuringInfo={measuringInfo}
          anleitungId={anleitungId}
          mitAnleitung={mitAnleitung}
          onChange={onChange}
        />
      )}

      {zusatzfelder(door).map((feld) => (
        <Field key={feld.id} label={feld.label} hint={feld.hint} required={feld.pflicht} className="self-start sm:col-span-2">
          {({ id, describedBy }) => {
            const wert = door.details?.[feld.id] ?? '';
            const setze = (neu: string) => onChange({ details: { ...door.details, [feld.id]: neu } });
            return feld.optionen ? (
              <Select id={id} aria-describedby={describedBy} value={wert} onChange={(e) => setze(e.target.value)}>
                <option value="">Bitte wählen</option>
                {Object.entries(feld.optionen).map(([kennung, label]) => (
                  <option key={kennung} value={kennung}>
                    {label}
                  </option>
                ))}
              </Select>
            ) : (
              <TextInput id={id} aria-describedby={describedBy} value={wert} maxLength={DETAIL_HOECHSTENS} onChange={(e) => setze(e.target.value)} />
            );
          }}
        </Field>
      ))}
      {door.type === HEBELZYLINDER && system.abusModell.startsWith('bravus') && (
        <p className="text-small text-foreground-muted sm:col-span-full">Bei Bravus prüfen wir die Einbaumaße gesondert.</p>
      )}

      <Field label="Anzahl" info={HINT_ANZAHL} className="lg:max-xl:self-start xl:col-start-5 xl:row-start-1">
        {({ id }) => <QuantityInput id={id} label={`Anzahl für Tür ${nummer}`} value={door.qty} min={0} max={500} onChange={(qty) => onChange({ qty })} />}
      </Field>

      {door.type === KNAUFZYLINDER && (
        <p className="text-small text-foreground-muted sm:col-span-full">
          Der Knauf sitzt innen. Das Innenmaß endet am Gehäuse des Zylinders, den Knauf messen Sie nicht mit.
        </p>
      )}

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
