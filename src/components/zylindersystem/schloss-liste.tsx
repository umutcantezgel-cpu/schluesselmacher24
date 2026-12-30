'use client';

import { SCHLOSS_ANGEBOT_SATZ } from '@/lib/abus/systeme';
import { SYSTEM_GRENZEN, neueUid, schloesserZumModell } from '@/lib/zylindersystem/kern';
import { schlossName } from '@/lib/zylindersystem/schloesser';
import type { SystemSchloss, SystemSchlossAngebot, ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { Field } from '@/components/forms/field';
import { QuantityInput, TextInput } from '@/components/forms/controls';
import { OptionCard } from '@/components/forms/option-card';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { EntfernenKnopf } from '@/components/ui/entfernen-knopf';
import { GlyphPlus } from '@/components/visual/glyphen/plus';

/*
 * Vorhängeschlösser zur gemeinsamen Schließung (A-202): eigene Position neben den Zylindern, ohne Zylinderlänge, ohne
 * Schlüssel und immer mit „Preis auf Anfrage“. Angeboten wird nur, was zum gewählten Modell passt. Passt ein Schloss nach
 * einem Modellwechsel nicht mehr, nennt die Position das passende, und der Kunde bestätigt den Tausch selbst.
 */

export interface SchlossListeProps {
  daten: ZylinderSystemDaten;
  /** Kennung des gewählten Modells. */
  modell: string | undefined;
  schloesser: SystemSchloss[];
  onChange: (schloesser: SystemSchloss[]) => void;
}

function Masse({ angebot }: { angebot: SystemSchlossAngebot }) {
  if (angebot.masse.length === 0) return null;
  return (
    <dl className="flex flex-wrap gap-x-5 gap-y-1 text-small text-foreground-muted">
      {angebot.masse.map((m) => (
        <div key={m.label} className="flex gap-1.5">
          <dt>{m.label}</dt>
          <dd className="whitespace-nowrap font-semibold tabular-nums text-foreground">{m.wert}</dd>
        </div>
      ))}
    </dl>
  );
}

function SchlossKarte({ daten, passend, schloss, titel, frei, onChange, onEntfernen }: {
  daten: ZylinderSystemDaten;
  passend: SystemSchlossAngebot[];
  schloss: SystemSchloss;
  titel: string;
  /** Höchste Stückzahl für dieses Schloss. */
  frei: number;
  onChange: (schloss: SystemSchloss) => void;
  onEntfernen: () => void;
}) {
  const angebot = passend.find((x) => x.id === schloss.artikel);
  const frueher = daten.schloesser?.find((x) => x.id === schloss.artikel);
  const waehle = (artikel: string) => onChange({ ...schloss, artikel });
  return (
    <li className="space-y-5 rounded-karte border border-border bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="text-body font-semibold text-foreground">{titel}</h4>
          <p className="mt-1 text-small font-semibold text-foreground-muted">Preis auf Anfrage</p>
        </div>
        <EntfernenKnopf kompakt gegenstand={titel} onClick={onEntfernen} />
      </div>

      {angebot ? (
        <>
          {passend.length > 1 && (
            <fieldset>
              <legend className="mb-3 text-small font-semibold text-foreground">Welches Schloss?</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {passend.map((x) => (
                  <OptionCard
                    key={x.id}
                    name={`schloss-${schloss.uid}`}
                    value={x.id}
                    checked={x.id === angebot.id}
                    onSelect={waehle}
                    title={x.titel}
                    description={x.umfang}
                  />
                ))}
              </div>
            </fieldset>
          )}
          {passend.length === 1 && (
            <p className="text-small leading-relaxed text-foreground-muted">
              <span className="block font-semibold text-foreground">{angebot.titel}</span>
              {angebot.umfang}
            </p>
          )}
          <Masse angebot={angebot} />
        </>
      ) : (
        <Alert tone="warning" title={`${frueher?.titel ?? 'Dieses Schloss'} passt nicht zu ${daten.name}`}>
          <p>{passend.length > 0 ? 'Zu diesem Modell gibt es ein anderes Schloss. Möchten Sie es stattdessen anfragen?' : 'Bitte entfernen Sie die Position.'}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {passend.map((x) => (
              <Button key={x.id} variant="outline" size="md" onClick={() => waehle(x.id)}>
                {x.titel} anfragen
              </Button>
            ))}
          </div>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Wo kommt das Schloss hin? (freiwillig)" hint="Zum Beispiel „Hoftor“.">
          {({ id, describedBy }) => (
            <TextInput
              id={id}
              aria-describedby={describedBy}
              value={schloss.tuer ?? ''}
              maxLength={SYSTEM_GRENZEN.tuerZeichen}
              autoComplete="off"
              onChange={(event) => onChange({ ...schloss, tuer: event.target.value })}
            />
          )}
        </Field>
        <Field label="Stückzahl">
          {({ id }) => <QuantityInput id={id} label={`Stückzahl ${titel}`} value={schloss.menge} min={1} max={Math.max(1, frei)} onChange={(menge) => onChange({ ...schloss, menge })} />}
        </Field>
      </div>
    </li>
  );
}

export function SchlossListe({ daten, modell, schloesser, onChange }: SchlossListeProps) {
  const passend = schloesserZumModell(daten, modell);
  if (passend.length === 0 && schloesser.length === 0) return null;
  const anzahl = schloesser.reduce((summe, s) => summe + s.menge, 0);
  const rest = SYSTEM_GRENZEN.schloesserJeGruppe - anzahl;
  return (
    <section className="space-y-4 border-t border-border pt-6">
      <div>
        <h3 className="text-body font-semibold text-foreground">Vorhängeschloss mit demselben Schlüssel (freiwillig)</h3>
        <p className="mt-1 text-small leading-relaxed text-foreground-muted">
          Etwa für das Hoftor oder das Gartenhaus. Es schließt mit den Schlüsseln Ihrer Türen; eigene Schlüssel kommen
          dafür nicht dazu.
        </p>
      </div>
      {schloesser.length > 0 && (
        <ul className="space-y-4">
          {schloesser.map((s, i) => (
            <SchlossKarte
              key={s.uid}
              daten={daten}
              passend={passend}
              schloss={s}
              titel={schlossName(s, i)}
              frei={rest + s.menge}
              onChange={(neu) => onChange(schloesser.map((x) => (x.uid === neu.uid ? neu : x)))}
              onEntfernen={() => onChange(schloesser.filter((x) => x.uid !== s.uid))}
            />
          ))}
        </ul>
      )}
      {schloesser.length > 0 && <Alert tone="info">{SCHLOSS_ANGEBOT_SATZ}</Alert>}
      {passend.length > 0 && rest > 0 && (
        <Button
          variant="outline"
          size="lg"
          fullWidth
          onClick={() => onChange([...schloesser, { uid: neueUid('schloss', schloesser.map((s) => s.uid)), artikel: passend[0].id, tuer: '', menge: 1 }])}
        >
          <GlyphPlus size={18} />
          Vorhängeschloss hinzufügen
        </Button>
      )}
    </section>
  );
}
