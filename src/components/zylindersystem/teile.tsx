'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import Link from 'next/link';

import {
  SCHLIESSANLAGEN_ANFRAGE,
  SYSTEM_GRENZEN,
  abPreisCents,
  angeboteneBauformen,
  ausfuehrungVon,
  ausfuehrungenDerBauform,
  ausfuehrungsName,
  massBezeichnung,
  masseBereich,
  masseText,
  mitAusfuehrung,
  postenText,
  schluesselText,
  stueckpreisCents,
  variantenKennung,
  zylinderProblem,
  type SystemAufstellung,
} from '@/lib/zylindersystem/kern';
import type { SystemAusfuehrung, SystemBauform, SystemZylinder, ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { cn } from '@/lib/cn';
import { formatCents, formatMillimeter } from '@/lib/format';
import type { InfoHint, SummarySection } from '@/lib/types';
import { Field } from '@/components/forms/field';
import { QuantityInput, Select, TextInput } from '@/components/forms/controls';
import { OptionCard } from '@/components/forms/option-card';
import { SummaryList } from '@/components/layout/summary-list';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { InfoTip } from '@/components/ui/info-tip';
import { GlyphPapierkorb } from '@/components/visual/glyphen/papierkorb';
import { GlyphWarnung } from '@/components/visual/glyphen/warnung';
import { IconHalbzylinder } from '@/components/visual/icons/halbzylinder';
import { IconKnaufzylinder } from '@/components/visual/icons/knaufzylinder';
import { IconProfilzylinder } from '@/components/visual/icons/profilzylinder';
import { ZylinderMassLive } from '@/components/visual/interaktiv/zylinder-mass-live';

/*
 * Bausteine der Konfiguratoren für Zylindersysteme (Pakete B28-PZ88-01, B28-MAGTEC-01): ein Zylinder zum
 * Bearbeiten, seine kompakte Zeile, die vollständige Übersicht und die Hinweise. Zahlen kommen nur aus
 * den Daten des Systems (`daten`); angeboten wird nur, was die Daten nennen. Wortlaut, der ein System
 * betrifft (Herstellertyp, Sicherungskarte, Gefahrenfunktion), steht im Profil der Daten.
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

/**
 * Erklärung einer Ausführung: die Beschreibung aus den Daten, sonst der Wortlaut des Bestands zu den
 * Ausführungen von BKS PZ 88 (Hinweise der Preisliste wortgleich).
 */
function funktionText(a: SystemAusfuehrung, daten: ZylinderSystemDaten): string {
  if (a.beschreibung) return a.beschreibung;
  switch (a.id) {
    case 'doppel-standard':
      return 'Ohne Gefahrenfunktion: Steckt innen ein Schlüssel, lässt sich von außen nicht aufschließen.';
    case 'doppel-gf-einseitig':
      return `Von außen auch dann bedienbar, wenn innen ein Schlüssel steckt. ${daten.hinweise.gfEinseitig ?? ''}`;
    case 'doppel-gf-beidseitig':
      return 'Von beiden Seiten bedienbar, auch wenn auf der anderen Seite ein Schlüssel steckt.';
    case 'knauf':
      return daten.hinweise.knauf;
    case 'halb':
      return daten.hinweise.halb;
    default:
      return '';
  }
}

/** „Doppelzylinder, Standard (BKS-Servicetyp 8890)“ oder ohne Herstellertyp nur der Name. */
function nameMitTyp(a: SystemAusfuehrung, daten: ZylinderSystemDaten): string {
  const typ = daten.profil.typBezeichnung;
  return a.servicetyp !== undefined && typ ? `${ausfuehrungsName(a)} (${typ} ${a.servicetyp})` : ausfuehrungsName(a);
}

/** Hinweis in beiden Wegen: Sicherungskarte und Nachbestellung nur nach Prüfung der Berechtigung (R13). */
export function SystemHinweis({ daten, className }: { daten: ZylinderSystemDaten; className?: string }) {
  return (
    <Alert tone="nachweis" title={daten.profil.hinweisTitel} className={className}>
      {daten.profil.nachbestellung}
    </Alert>
  );
}

/** Über den Grenzen eines Wegs: der Weg in die kostenlose Anfrage für Schließanlagen. */
export function GrenzeHinweis({ text }: { text: string }) {
  return (
    <Alert tone="info" title="Größeres Vorhaben?">
      {text}{' '}
      <Link href={SCHLIESSANLAGEN_ANFRAGE} className="font-semibold text-accent hover:underline">
        Kostenlose Anfrage für Schließanlagen
      </Link>
    </Alert>
  );
}

/* ---------- Ein Zylinder: kompakte Zeile ---------------------------------- */

export interface ZylinderZeileProps {
  daten: ZylinderSystemDaten;
  zylinder: SystemZylinder;
  titel: string;
  /** Zusatz unter den Angaben, etwa die Schlüssel der Einzelschließung. */
  zusatz?: string;
  /** Betrag rechts (Zylinder samt Schlüssel in der Einzelschließung). */
  betragCents: number;
  onBearbeiten: () => void;
  onEntfernen?: () => void;
  /** Zusätzliche Klassen, etwa Rand und Fläche, wenn die Zeile auf einer hellgrauen Fläche steht. */
  className?: string;
}

export function ZylinderZeile({ daten, zylinder, titel, zusatz, betragCents, onBearbeiten, onEntfernen, className }: ZylinderZeileProps) {
  const a = ausfuehrungVon(daten, zylinder.ausfuehrung);
  const problem = zylinderProblem(daten, zylinder);
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-x-4 gap-y-3 rounded-karte bg-surface-muted p-5 sm:p-6', className)}>
      <div className="min-w-0 flex-1">
        <p className="text-body font-semibold text-foreground">{titel}</p>
        <p className="mt-1 text-small text-foreground-muted">
          {zylinder.menge} × {a ? nameMitTyp(a, daten) : 'Ausführung fehlt'} ·{' '}
          <span className="whitespace-nowrap font-mono tabular-nums">{masseText(a, zylinder.aussenMm, zylinder.innenMm)}</span>
        </p>
        {zusatz && <p className="mt-1 text-small text-foreground-muted">{zusatz}</p>}
        {problem && (
          <p className="mt-2 flex items-start gap-1.5 text-small font-semibold text-danger">
            <GlyphWarnung size={16} className="mt-0.5 shrink-0" />
            {problem}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-2 text-body font-semibold tabular-nums text-foreground">{formatCents(betragCents)}</span>
        <Button variant="outline" size="md" onClick={onBearbeiten}>
          Bearbeiten<span className="sr-only">: {titel}</span>
        </Button>
        {onEntfernen && (
          <Button variant="ghost" size="md" onClick={onEntfernen}>
            <GlyphPapierkorb size={16} />
            Entfernen<span className="sr-only">: {titel}</span>
          </Button>
        )}
      </div>
    </div>
  );
}

/* ---------- Ein Zylinder: bearbeiten -------------------------------------- */

export interface ZylinderEditorProps<T extends SystemZylinder> {
  daten: ZylinderSystemDaten;
  zylinder: T;
  titel: string;
  /** Höchste Stückzahl für diesen Zylinder (Grenze des Wegs abzüglich der übrigen). */
  maxMenge: number;
  /** Erklärung zum Messen aus dem Zylinderkatalog. */
  messhilfe: InfoHint;
  /** Nach einer Bedienung geöffnet: Fokus auf die Überschrift (Tastatur und Screenreader). */
  fokus?: boolean;
  onChange: (zylinder: T) => void;
  onFertig: () => void;
  onEntfernen?: () => void;
  /** Weitere Felder, etwa die Schlüssel je Zylinder der Einzelschließung. */
  children?: ReactNode;
  /** Zwischensumme dieses Zylinders (samt Schlüssel in der Einzelschließung). */
  zwischensummeCents: number;
  /** Zusätzliche Klassen der Karte, etwa Rand und Fläche auf einer hellgrauen Fläche. */
  className?: string;
}

export function ZylinderEditor<T extends SystemZylinder>({
  daten,
  zylinder,
  titel,
  maxMenge,
  messhilfe,
  fokus = false,
  onChange,
  onFertig,
  onEntfernen,
  children,
  zwischensummeCents,
  className,
}: ZylinderEditorProps<T>) {
  const ueberschrift = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (fokus) ueberschrift.current?.focus();
  }, [fokus]);

  const a = ausfuehrungVon(daten, zylinder.ausfuehrung) ?? daten.ausfuehrungen[0];
  const bauformen = angeboteneBauformen(daten);
  const funktionen = ausfuehrungenDerBauform(daten, a.bauform);
  const stueck = stueckpreisCents(daten, zylinder);
  const hatAussen = a.aussenMm.includes(zylinder.aussenMm);
  const innenWerte = a.innenMm;
  const hatInnen = innenWerte !== undefined && zylinder.innenMm !== undefined && innenWerte.includes(zylinder.innenMm);
  const name = `zylinder-${zylinder.uid}`;
  const typ = daten.profil.typBezeichnung;
  const aussenHinweis = a.aussenMm.length === 1 ? `Bei dieser Ausführung immer ${masseBereich(a.aussenMm)}.` : `Möglich: ${masseBereich(a.aussenMm)}`;

  const setze = (patch: Partial<SystemZylinder>) => onChange({ ...zylinder, ...patch });
  const waehleAusfuehrung = (id: string) => onChange(mitAusfuehrung(daten, zylinder, id));
  const waehleBauform = (bauform: string) => {
    if (bauform === a.bauform) return;
    const erste = ausfuehrungenDerBauform(daten, bauform as SystemBauform)[0];
    if (erste) waehleAusfuehrung(erste.id);
  };

  return (
    <Card className={className}>
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h3 ref={ueberschrift} tabIndex={-1} className="text-body font-semibold text-foreground">
            {titel}
          </h3>
          <Badge tone="accent">{a.label}</Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          {onEntfernen && (
            <Button variant="ghost" size="md" onClick={onEntfernen}>
              <GlyphPapierkorb size={16} />
              Entfernen<span className="sr-only">: {titel}</span>
            </Button>
          )}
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
          <div className="mt-3 grid gap-4 lg:grid-cols-12">
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              <Field
                label={massBezeichnung(a, 'aussen')}
                hint={a.festesInnenMm === undefined ? aussenHinweis : `${aussenHinweis}. Die andere Seite hat fest ${formatMillimeter(a.festesInnenMm)}.`}
                required
              >
                {({ id, describedBy }) => (
                  <Select
                    id={id}
                    aria-describedby={describedBy}
                    invalid={!hatAussen}
                    className="font-mono font-semibold tabular-nums text-foreground"
                    value={hatAussen ? zylinder.aussenMm : ''}
                    onChange={(event) => setze({ aussenMm: Number(event.target.value) })}
                  >
                    {!hatAussen && <option value="">Bitte wählen</option>}
                    {a.aussenMm.map((mm) => (
                      <option key={mm} value={mm}>
                        {formatMillimeter(mm)}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              {innenWerte && (
                <Field label={massBezeichnung(a, 'innen')} hint={`Möglich: ${masseBereich(innenWerte)}`} required>
                  {({ id, describedBy }) => (
                    <Select
                      id={id}
                      aria-describedby={describedBy}
                      invalid={!hatInnen}
                      className="font-mono font-semibold tabular-nums text-foreground"
                      value={hatInnen ? zylinder.innenMm : ''}
                      onChange={(event) => setze({ innenMm: Number(event.target.value) })}
                    >
                      {!hatInnen && <option value="">Bitte wählen</option>}
                      {innenWerte.map((mm) => (
                        <option key={mm} value={mm}>
                          {formatMillimeter(mm)}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
              )}
            </div>
            {/* Neben den Feldern erst ab lg; darunter in voller Breite, sonst wird die Schrift zu klein. */}
            <div className="lg:col-span-7 lg:row-span-2">
              <ZylinderMassLive form={a.bauform} aussen={zylinder.aussenMm} innen={zylinder.innenMm} name={a.label} />
            </div>
            <p className="text-small leading-relaxed text-foreground-muted lg:col-span-5">
              Gemessen wird ab der Mitte der Stulpschraube, der langen Schraube in der Türkante.{' '}
              {a.innenMm ? 'Maß A messen Sie nach außen, Maß B nach innen.' : daten.hinweise.halb} {daten.hinweise.verlaengerung}
            </p>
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
                <QuantityInput id={id} label={`Stückzahl ${titel}`} value={zylinder.menge} min={1} max={Math.max(1, maxMenge)} onChange={(menge) => setze({ menge })} />
              </div>
            )}
          </Field>
        </div>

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
            <span key={zwischensummeCents} className="mt-1 block text-title font-bold tabular-nums text-foreground animate-schleier-ein">
              {stueck === null ? 'Maße wählen' : formatCents(zwischensummeCents)}
            </span>
          </p>
        </div>
      </CardBody>
    </Card>
  );
}

/* ---------- Übersicht vor dem Warenkorb oder der Anfrage ------------------- */

/**
 * Vollständige Aufstellung als Schriftfeld: je Zylinder Ausführung, Herstellertyp, Maße, Menge, Preise;
 * Schlüssel; Summe. Mit `preisHinweis` (Preise noch nicht freigegeben) steht der Satz unter dem Preis.
 */
export function SystemUebersicht({ aufstellung, preisHinweis }: { aufstellung: SystemAufstellung; preisHinweis?: string }) {
  const einzel = aufstellung.weg === 'einzel';
  const abschnitte: SummarySection[] = aufstellung.bloecke.map((b) => ({
    title: einzel ? b.titel : `Schließgruppe: ${b.titel}`,
    rows: [
      ...b.posten.map((p) => ({ label: einzel ? 'Zylinder' : p.name, value: `${postenText(p, aufstellung.typBezeichnung)} · ${formatCents(p.summeCents)}` })),
      {
        label: einzel ? 'Schlüssel' : 'Schlüssel der Gruppe',
        value: `${schluesselText(aufstellung.weg, b.schluessel)} · ${formatCents(b.schluessel.zusaetzlichCents)}`,
      },
      { label: einzel ? 'Summe dieses Zylinders' : 'Summe der Gruppe', value: formatCents(b.summeCents) },
    ],
  }));
  abschnitte.push({
    title: 'Preis',
    rows: [
      { label: `Zylinder (${aufstellung.zylinderAnzahl} Stück)`, value: formatCents(aufstellung.zylinderCents) },
      {
        label: 'Schlüssel gesamt',
        value: `${aufstellung.schluesselGesamt} Stück, davon ${aufstellung.schluesselEnthalten} enthalten und ${aufstellung.schluesselZusaetzlich} zusätzlich`,
      },
      { label: 'Zusätzliche Schlüssel', value: formatCents(aufstellung.schluesselCents) },
      { label: 'Gesamt', value: formatCents(aufstellung.summeCents) },
    ],
  });
  return (
    <div>
      <SummaryList sections={abschnitte} variante="schriftfeld" hervorheben="Gesamt" />
      <p className="mt-2 text-small text-foreground-muted">Bruttopreis inkl. 19 % USt., zzgl. Versand.</p>
      {preisHinweis && <p className="mt-1 text-small font-semibold text-foreground">{preisHinweis}</p>}
      <PreisHinweis className="mt-1" />
    </div>
  );
}

/** Maßzeichnung je Zylinder in der Übersicht: Die Maße werden vor dem Bestellen sichtbar geprüft. */
export function SystemZeichnungen({ aufstellung }: { aufstellung: SystemAufstellung }) {
  const posten = aufstellung.bloecke.flatMap((b) => b.posten.map((p) => ({ ...p, block: b.titel })));
  return (
    <div>
      <p className="text-caption font-semibold text-foreground-muted">Ihre Zylinder</p>
      <ul className="mt-2 grid gap-x-gutter border-t border-border sm:grid-cols-2 xl:grid-cols-3">
        {posten.map((p) =>
          p.ausfuehrung ? (
            <li key={p.uid} className="border-b border-border py-4">
              <p className="text-caption font-semibold text-foreground-muted">
                {aufstellung.weg === 'einzel' ? p.name : `${p.block} · ${p.name}`}
              </p>
              <ZylinderMassLive form={p.ausfuehrung.bauform} aussen={p.aussenMm} innen={p.innenMm} name={p.ausfuehrung.label} schmal className="mt-2" />
            </li>
          ) : null,
        )}
      </ul>
    </div>
  );
}
