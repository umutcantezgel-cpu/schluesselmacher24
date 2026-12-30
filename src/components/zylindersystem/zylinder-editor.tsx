'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

import {
  SYSTEM_GRENZEN,
  abPreisCents,
  angeboteneBauformen,
  ausfuehrungVon,
  ausfuehrungenDerBauform,
  mitAusfuehrung,
  stueckpreisCents,
  variantenKennung,
  zylinderProblem,
} from '@/lib/zylindersystem/kern';
import { MESS_ANLEITUNG } from '@/lib/abus/systeme';
import { mitKleinstenMassen } from '@/lib/zylindersystem/ab-preis';
import { masseGeaendertText } from '@/lib/zylindersystem/masse';
import type { SystemAusfuehrung, SystemBauform, SystemWeg, SystemZylinder, ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { formatCents } from '@/lib/format';
import type { InfoHint } from '@/lib/types';
import { AufmassHinweis } from '@/components/forms/aufmass-hinweis';
import { TelefonZumMass } from '@/components/forms/hilfe';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import { Field } from '@/components/forms/field';
import { QuantityInput, TextInput } from '@/components/forms/controls';
import { OptionCard } from '@/components/forms/option-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { EntfernenKnopf } from '@/components/ui/entfernen-knopf';
import { InfoTip } from '@/components/ui/info-tip';
import { IconHalbzylinder } from '@/components/visual/icons/halbzylinder';
import { IconKnaufzylinder } from '@/components/visual/icons/knaufzylinder';
import { IconProfilzylinder } from '@/components/visual/icons/profilzylinder';

import { MassZeichnung } from './mass-zeichnung';
import { MasseFelder } from './masse-felder';
import { ZubehoerFelder } from './zubehoer-felder';

/*
 * Ein Zylinder zum Bearbeiten (Pakete B28-PZ88-01, B28-MAGTEC-01): Bauform, Funktion, Maße, Stückzahl und Zubehör.
 * Zahlen kommen nur aus den Daten des Systems (`daten`); angeboten wird nur, was die Daten nennen. Wortlaut, der ein
 * System betrifft (Herstellertyp, Sicherungskarte, Gefahrenfunktion), steht im Profil der Daten.
 */

/** Bauform in einem Satz (Wortlaut wie im Zylinderkatalog des Bestands). */
const BAUFORM_TEXT: Record<SystemBauform, string> = {
  doppelzylinder: 'Auf beiden Seiten mit Schlüssel bedienbar. Die übliche Bauform für Haus-, Wohnungs- und Nebentüren.',
  knaufzylinder: 'Innen ein Drehknauf statt Schlüssel. Die Tür lässt sich von innen jederzeit ohne Schlüssel öffnen.',
  halbzylinder: 'Nur von einer Seite bedienbar. Üblich für Garagen, Technikräume, Schranken und Klappen.',
};

const BAUFORM_ICON: Record<SystemBauform, typeof IconProfilzylinder> = {
  doppelzylinder: IconProfilzylinder,
  knaufzylinder: IconKnaufzylinder,
  halbzylinder: IconHalbzylinder,
};

/** Erklärung einer Ausführung: die Beschreibung aus den Daten, sonst der Hinweis der Preisliste zu Knauf und Halbzylinder. */
function funktionText(a: SystemAusfuehrung, daten: ZylinderSystemDaten): string {
  if (a.beschreibung) return a.beschreibung;
  switch (a.id) {
    case 'knauf':
      return daten.hinweise.knauf;
    case 'halb':
      return daten.hinweise.halb;
    default:
      return '';
  }
}

export interface ZylinderEditorProps<T extends SystemZylinder> {
  daten: ZylinderSystemDaten;
  weg: SystemWeg;
  zylinder: T;
  titel: string;
  /** Höchste Stückzahl für diesen Zylinder (Grenze des Wegs abzüglich der übrigen). */
  maxMenge: number;
  /** Erklärung zum Messen aus dem Zylinderkatalog. */
  messhilfe: InfoHint;
  /** Telefon aus den Einstellungen für die Zeile unter dem Aufmaß-Hinweis. */
  hilfe?: HilfeKontakt;
  /** Nach einer Bedienung geöffnet: Fokus auf die Überschrift (Tastatur und Screenreader). */
  fokus?: boolean;
  /** „Weiter“ gedrückt, obwohl hier ein Maß fehlt (`MasseFelder`). */
  gemeldet: number;
  onChange: (zylinder: T) => void;
  /** Mehr Stück gewünscht, als noch hineinpassen: Der Konfigurator bietet den Weg ins persönliche Angebot an. */
  onUeberMax: (wunsch: number) => void;
  /** Zeile unter der Stückzahl, sobald die Zusammenstellung voll ist. */
  mengenHinweis?: ReactNode;
  onFertig: () => void;
  onEntfernen?: () => void;
  /** Weitere Felder, etwa die Schlüssel je Zylinder der Einzelschließung. */
  children?: ReactNode;
  /** Zwischensumme dieses Zylinders (samt Schlüssel in der Einzelschließung), „ab …“ oder „Preis auf Anfrage“. */
  zwischensumme: string;
}

export function ZylinderEditor<T extends SystemZylinder>({
  daten,
  weg,
  zylinder,
  titel,
  maxMenge,
  messhilfe,
  hilfe,
  fokus = false,
  gemeldet,
  onChange,
  onUeberMax,
  mengenHinweis,
  onFertig,
  onEntfernen,
  children,
  zwischensumme,
}: ZylinderEditorProps<T>) {
  const ueberschrift = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (fokus) ueberschrift.current?.focus();
  }, [fokus]);

  // Maße, die mit einer anderen Wahl gerückt sind: gesagt, nicht still geändert; die nächste Maßeingabe räumt es weg.
  const [masseHinweis, setMasseHinweis] = useState<string | null>(null);

  const a = ausfuehrungVon(daten, zylinder.ausfuehrung) ?? daten.ausfuehrungen[0];
  const bauformen = angeboteneBauformen(daten);
  const funktionen = ausfuehrungenDerBauform(daten, a.bauform);
  const stueck = stueckpreisCents(daten, zylinder);
  const name = `zylinder-${zylinder.uid}`;
  const typ = daten.profil.typBezeichnung;
  // Fehlt nur ein Maß, steht der Preis schon als „ab …“ da; andere Lücken nennt der Hinweis am Knopf.
  const fertigBeschrieben = zylinderProblem(daten, mitKleinstenMassen(daten, zylinder)) === null;

  const setze = (patch: Partial<SystemZylinder>) => onChange({ ...zylinder, ...patch });
  const aendereMasse = (neu: T, hinweis: string | null = null) => {
    setMasseHinweis(hinweis);
    onChange(neu);
  };
  const waehleAusfuehrung = (id: string) => {
    const neu = mitAusfuehrung(daten, zylinder, id);
    aendereMasse(neu, masseGeaendertText(zylinder, neu));
  };
  const waehleBauform = (bauform: string) => {
    if (bauform === a.bauform) return;
    const erste = ausfuehrungenDerBauform(daten, bauform as SystemBauform)[0];
    if (erste) waehleAusfuehrung(erste.id);
  };

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h3 ref={ueberschrift} tabIndex={-1} className="text-body font-semibold text-foreground">
            {titel}
          </h3>
          <Badge tone="accent">{a.label}</Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          {onEntfernen && <EntfernenKnopf kompakt gegenstand={titel} onClick={onEntfernen} />}
          <Button variant="outline" size="md" onClick={onFertig}>
            Fertig<span className="sr-only">: {titel}</span>
          </Button>
        </div>
      </CardHeader>

      <CardBody className="space-y-6">
        {/* Bauform */}
        <fieldset>
          <legend className="mb-3 text-small font-semibold text-foreground">Bauform</legend>
          <div className="grid gap-3 md:grid-cols-3">
            {bauformen.map((bauform) => {
              const Icon = BAUFORM_ICON[bauform];
              const liste = ausfuehrungenDerBauform(daten, bauform);
              const ab = Math.min(...liste.map((x) => abPreisCents(daten, x)));
              return (
                <OptionCard
                  key={bauform}
                  name={`${name}-bauform`}
                  value={bauform}
                  checked={bauform === a.bauform}
                  onSelect={waehleBauform}
                  title={liste[0]?.label ?? bauform}
                  description={BAUFORM_TEXT[bauform]}
                  meta={`ab ${formatCents(ab)}`}
                  bild={<Icon size={40} className="text-accent" />}
                  bildLage="oben"
                />
              );
            })}
          </div>
        </fieldset>

        {/* Funktion: nur die zur Bauform angebotenen Ausführungen */}
        <fieldset>
          <legend className="mb-1 text-small font-semibold text-foreground">Funktion</legend>
          <p className="mb-3 text-small leading-relaxed text-foreground-muted">{daten.profil.gefahrenfunktionSatz}</p>
          <div className="space-y-3">
            {funktionen.map((f) => (
              <OptionCard
                key={f.id}
                name={`${name}-funktion`}
                value={f.id}
                checked={f.id === a.id}
                onSelect={waehleAusfuehrung}
                title={f.funktionLabel}
                description={funktionText(f, daten)}
                meta={f.servicetyp !== undefined ? `Servicetyp ${f.servicetyp} · ab ${formatCents(abPreisCents(daten, f))}` : `ab ${formatCents(abPreisCents(daten, f))}`}
              />
            ))}
          </div>
        </fieldset>

        {/* Maße: außen und innen getrennt, Zeichnung folgt den Maßen */}
        <div className="border-t border-border pt-5">
          <div className="flex items-center gap-2">
            <h4 className="text-small font-semibold text-foreground">Maße dieses Zylinders</h4>
            <InfoTip hint={messhilfe} />
          </div>
          <p className="mt-2 text-small leading-relaxed text-foreground">{a.innenMm ? MESS_ANLEITUNG : daten.hinweise.halb}</p>
          <div className="mt-3 grid gap-4 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <MasseFelder daten={daten} ausfuehrung={a} zylinder={zylinder} gemeldet={gemeldet} onChange={aendereMasse} />
              <div role="status">
                {masseHinweis && <p className="mt-3 text-small font-semibold leading-relaxed text-foreground">{masseHinweis}</p>}
              </div>
            </div>
            {/* Neben den Feldern erst ab lg; darunter in voller Breite, sonst wird die Schrift zu klein. */}
            <div className="lg:col-span-7 lg:row-span-2">
              <MassZeichnung ausfuehrung={a} aussenMm={zylinder.aussenMm} innenMm={zylinder.innenMm} />
            </div>
            <p className="text-small leading-relaxed text-foreground-muted lg:col-span-5">
              Die Befestigungsschraube, auch Stulpschraube genannt, ist die lange Schraube in der Türkante.{' '}
              {a.bauform === 'knaufzylinder' ? `${daten.hinweise.knauf} ` : ''}
              {daten.hinweise.verlaengerung}
            </p>
          </div>
          <div className="mt-6 space-y-2">
            <AufmassHinweis position="mitte" />
            <TelefonZumMass hilfe={hilfe} />
          </div>
        </div>

        {/* Tür und Stückzahl */}
        <div className="grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
          <Field label="Tür (freiwillig)" hint="Zum Beispiel „Haustür“ oder „Keller“. Hilft beim Einbau.">
            {({ id, describedBy }) => (
              <TextInput
                id={id}
                aria-describedby={describedBy}
                value={zylinder.tuer ?? ''}
                maxLength={SYSTEM_GRENZEN.tuerZeichen}
                autoComplete="off"
                onChange={(event) => setze({ tuer: event.target.value })}
              />
            )}
          </Field>
          <Field label="Stückzahl" hint={`Höchstens ${maxMenge} Stück möglich.`}>
            {({ id, describedBy }) => (
              <div aria-describedby={describedBy}>
                <QuantityInput
                  id={id}
                  label={`Stückzahl ${titel}`}
                  value={zylinder.menge}
                  min={1}
                  max={Math.max(1, maxMenge)}
                  onChange={(menge) => setze({ menge })}
                  onUeberMax={onUeberMax}
                />
              </div>
            )}
          </Field>
          {mengenHinweis && <div className="sm:col-span-2">{mengenHinweis}</div>}
        </div>

        <ZubehoerFelder daten={daten} zylinder={zylinder} weg={weg} onChange={onChange} />

        {children}

        {/* Stückpreis und Zwischensumme, mit Herstellertyp und Kennung der Variante */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-border pt-5">
          <p className="text-small text-foreground-muted">
            {a.servicetyp !== undefined && typ ? (
              <>
                {`${typ} `}
                <span className="font-mono tabular-nums text-foreground">{a.servicetyp}</span>
                {stueck !== null && ' · '}
              </>
            ) : null}
            {stueck !== null && (
              <>
                Kennung{' '}
                <span className="font-mono tabular-nums text-foreground">{variantenKennung(daten, a, zylinder.aussenMm, zylinder.innenMm)}</span>
                {' · '}Stückpreis{' '}
                <span className="whitespace-nowrap font-semibold tabular-nums text-foreground">{formatCents(stueck)}</span>
              </>
            )}
          </p>
          <p className="ml-auto text-right">
            <span className="block text-caption font-semibold text-foreground-muted">Zwischensumme</span>
            <span key={zwischensumme} className="mt-1 block text-title font-bold tabular-nums text-foreground animate-schleier-ein">
              {fertigBeschrieben ? zwischensumme : 'Angaben unvollständig'}
            </span>
          </p>
        </div>
      </CardBody>
    </Card>
  );
}
