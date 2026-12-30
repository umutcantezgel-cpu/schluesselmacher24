'use client';

import { useId, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import { FORMULARBILDER } from '@/bilder/formularbilder';
import { formatCents, formatMillimeter } from '@/lib/format';
import type { MediaImage } from '@/lib/types';
import { STULPSCHRAUBE_MM, ausfuehrungVon, vorhaengeschlossPasst } from '@/lib/zylindersystem/kern';
import type { SystemWeg, SystemZylinder, ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { OptionCard } from '@/components/forms/option-card';

import { MillimeterFeld } from './millimeter-feld';

/*
 * Zubehör zu einem Zylinder: neue Stulpschraube (REQ-31) und Vorhängeschloss für den Halbzylinder (REQ-32). Ohne Preis
 * in den Daten ist beides ein unverbindlicher Wunsch, der nicht in der Summe steht (R9). Der Satz zur alten Schraube ist
 * ein Entwurf zur Prüfung durch den Inhaber (R10).
 */

export interface ZubehoerFelderProps<T extends SystemZylinder> {
  daten: ZylinderSystemDaten;
  zylinder: T;
  weg: SystemWeg;
  onChange: (zylinder: T) => void;
}

const SCHRAUBE_ERKLAERUNG =
  'Die Stulpschraube ist die lange Schraube in der Türkante. Sie hält den Zylinder. Mit einer alten oder verrosteten Schraube können wir die einwandfreie Funktion nicht gewährleisten.';

/** Was das Zubehör kostet: der Preis aus den Daten oder die Zusage, ihn vor der Lieferung zu nennen. */
function preisSatz(preisCents: number | undefined, ohne: string): string {
  return preisCents === undefined
    ? `Den Preis nennen wir Ihnen, bevor wir liefern. Er ist in der Summe nicht enthalten. Ohne Ihre Zustimmung liefern wir ohne ${ohne}.`
    : `Je Zylinder ${formatCents(preisCents)}, in der Summe enthalten.`;
}

/** Bild des Zubehörs aus dem Medien-Paket (P02, P03); bis zur Lieferung entfällt der Platz. */
function Zubehoerbild({ bild }: { bild?: MediaImage }) {
  if (!bild) return null;
  return <Image src={bild.url} alt={bild.alt} width={160} height={120} className="mb-2 aspect-4/3 w-40 rounded-bild bg-surface object-contain" />;
}

/** Ein Zusatz zum Ankreuzen; Erklärung und Hinweise sind mit dem Kästchen verknüpft. */
function Kaestchen({ titel, checked, disabled = false, onChange, children }: {
  titel: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (an: boolean) => void;
  children: ReactNode;
}) {
  const textId = useId();
  return (
    <div>
      <label className={`flex min-h-touch items-center gap-3 ${disabled ? 'cursor-not-allowed text-foreground-muted' : 'cursor-pointer text-foreground'}`}>
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          aria-describedby={textId}
          onChange={(event) => onChange(event.target.checked)}
          className="h-6 w-6 shrink-0 rounded border-border-strong"
        />
        <span className="text-body font-semibold">{titel}</span>
      </label>
      <div id={textId} className="pl-9 text-small leading-relaxed text-foreground-muted" aria-live="polite">
        {children}
      </div>
    </div>
  );
}

function Stulpschraube<T extends SystemZylinder>({ daten, zylinder, onChange }: ZubehoerFelderProps<T>) {
  const name = useId();
  const angebot = daten.zubehoer?.stulpschraube;
  if (!angebot) return null;
  const wahl = zylinder.stulpschraube;
  const setze = (stulpschraube: SystemZylinder['stulpschraube']) => {
    const rest = { ...zylinder };
    delete rest.stulpschraube;
    onChange(stulpschraube ? { ...rest, stulpschraube } : rest);
  };
  const { min, max } = STULPSCHRAUBE_MM;
  const laenge = wahl?.laengeMm ?? 0;
  const fehler = wahl && wahl.laengeMm !== null && (laenge < min || laenge > max)
    ? `Bitte geben Sie ganze Millimeter von ${min} bis ${max} an.`
    : null;

  if (angebot.imLieferumfang) {
    return (
      <div className="space-y-3">
        <Zubehoerbild bild={FORMULARBILDER.P03} />
        <p className="text-small leading-relaxed text-foreground-muted">
          <span className="block font-semibold text-foreground">Stulpschraube: Eine passende Schraube liegt bei.</span>
          {SCHRAUBE_ERKLAERUNG}
        </p>
        <div className="sm:max-w-sm">
          <MillimeterFeld
            label="Länge der alten Schraube in mm (freiwillig)"
            hint="Hilft uns, die passende Schraube beizulegen."
            wert={laenge}
            fehler={fehler}
            onChange={(mm) => setze(mm ? { laengeMm: mm } : undefined)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <Kaestchen titel="Neue Stulpschraube mitbestellen" checked={wahl !== undefined} onChange={(an) => setze(an ? { laengeMm: null } : undefined)}>
        <Zubehoerbild bild={FORMULARBILDER.P03} />
        <p>{SCHRAUBE_ERKLAERUNG}</p>
        {wahl && <p className="mt-1 text-foreground">{preisSatz(angebot.preisCents, 'Schraube')}</p>}
      </Kaestchen>
      {wahl && (
        <fieldset className="space-y-3 sm:pl-9">
          <legend className="mb-2 text-small font-semibold text-foreground">Länge der Schraube</legend>
          <OptionCard
            name={`${name}-laenge`}
            value="empfehlung"
            checked={wahl.laengeMm === null}
            onSelect={() => setze({ laengeMm: null })}
            title={`Ich kenne die Länge nicht: ${formatMillimeter(angebot.empfehlungMm)} (Empfehlung)`}
          />
          <OptionCard
            name={`${name}-laenge`}
            value="gemessen"
            checked={wahl.laengeMm !== null}
            onSelect={() => setze({ laengeMm: laenge })}
            title="Ich habe die alte Schraube gemessen"
          >
            <MillimeterFeld
              label="Länge der alten Schraube in mm"
              hint={`Ganze Millimeter von ${min} bis ${max}.`}
              wert={laenge}
              fehler={fehler}
              pflicht
              onChange={(mm) => setze({ laengeMm: mm })}
            />
          </OptionCard>
        </fieldset>
      )}
    </div>
  );
}

function Vorhaengeschloss<T extends SystemZylinder>({ daten, zylinder, weg, onChange }: ZubehoerFelderProps<T>) {
  const angebot = daten.zubehoer?.vorhaengeschloss;
  const a = ausfuehrungVon(daten, zylinder.ausfuehrung);
  if (a?.bauform !== 'halbzylinder') return null;
  // Systeme mit eigenen Schlosspositionen (A-202): Das Schloss kommt als Set, nie als zweiter bezahlter Halbzylinder.
  if (daten.schloesser?.length) {
    return (
      <p className="text-small leading-relaxed text-foreground-muted">
        <span className="block font-semibold text-foreground">Ist der Halbzylinder für ein Vorhängeschloss gedacht?</span>
        Das 86TI/45 gibt es als Set, der passende Halbzylinder 30/10 mm gehört dazu.{' '}
        {weg === 'sperr' ? (
          'Entfernen Sie dann diesen Zylinder und wählen Sie unten „Vorhängeschloss hinzufügen“.'
        ) : (
          <>
            Sie fragen es in der{' '}
            <Link href={daten.profil.position.sperr.konfigurator} className="font-semibold text-accent underline">
              {daten.profil.gruppenWeg}
            </Link>{' '}
            zusammen mit Ihren Zylindern an.
          </>
        )}
      </p>
    );
  }
  if (!angebot) return null;
  const mass = formatMillimeter(angebot.halbzylinderAussenMm);

  // Führt das System das eine passende Maß nicht (BKS PZ 88), bleibt nur der Hinweis mit dem Weg in die Anfrage.
  if (!a.aussenMm.includes(angebot.halbzylinderAussenMm)) {
    return (
      <p className="text-small leading-relaxed text-foreground-muted">
        Ein Vorhängeschloss mit Profilzylinder passt nur zum Halbzylinder mit {mass} Schlüsselseite. Bei {daten.name} gibt
        es dieses Maß nicht.{' '}
        <Link
          href={`/service-und-termin/anfrage?thema=gleichschliessende-zylinder&artikel=${encodeURIComponent('Vorhängeschloss mit Profilzylinder')}`}
          className="font-semibold text-accent underline"
        >
          Fragen Sie uns gern an
        </Link>
        .
      </p>
    );
  }

  const passt = vorhaengeschlossPasst(daten, zylinder);
  return (
    <Kaestchen
      titel="Vorhängeschloss für diesen Halbzylinder dazu"
      checked={passt && zylinder.vorhaengeschloss === true}
      disabled={!passt}
      onChange={(vorhaengeschloss) => onChange({ ...zylinder, vorhaengeschloss })}
    >
      <Zubehoerbild bild={FORMULARBILDER.P02} />
      {passt ? (
        <p>
          Ein Vorhängeschloss, in das Sie den Halbzylinder einsetzen. Es schließt dann mit{' '}
          {weg === 'sperr' ? 'demselben Schlüssel wie Ihre Tür' : 'dem Schlüssel dieses Zylinders'}.{' '}
          {preisSatz(angebot.preisCents, 'Vorhängeschloss')}
        </p>
      ) : (
        <p>
          Das Vorhängeschloss passt nur zum Halbzylinder mit {mass} Schlüsselseite. Längere Halbzylinder stehen über und
          blockieren.
        </p>
      )}
    </Kaestchen>
  );
}

/** Zubehör eines Zylinders im Editor; ohne Angebot in den Daten nichts. */
export function ZubehoerFelder<T extends SystemZylinder>(props: ZubehoerFelderProps<T>) {
  if (!props.daten.zubehoer) return null;
  return (
    <div className="space-y-6 border-t border-border pt-5">
      <h4 className="text-small font-semibold text-foreground">Zubehör (freiwillig)</h4>
      <Stulpschraube {...props} />
      <Vorhaengeschloss {...props} />
    </div>
  );
}
