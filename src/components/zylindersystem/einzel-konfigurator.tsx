'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

import {
  PREISE_IN_ABSTIMMUNG,
  SYSTEM_GRENZEN,
  bereinigteBestellung,
  bestellungsProbleme,
  mitAusfuehrung,
  neueUid,
  neuerZylinder,
  preisAufstellung,
  preiseBestaetigt,
  schluesselRahmen,
  schluesselText,
  startSchluessel,
  zylinderAnzahl,
  zylinderTitel,
} from '@/lib/zylindersystem/kern';
import type { SystemBestellung, SystemEinzelZylinder, ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { formatCents } from '@/lib/format';
import { clearFlow, useFlow, type FlowStep } from '@/lib/flow/use-flow';
import type { InfoHint } from '@/lib/types';
import { FlowShell } from '@/components/flow/flow-shell';
import { Field } from '@/components/forms/field';
import { QuantityInput } from '@/components/forms/controls';
import { AbsendeFehler, HilfeBlock } from '@/components/forms/hilfe';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import { Button } from '@/components/ui/button';
import { GlyphLineal } from '@/components/visual/glyphen/lineal';
import { GlyphPlus } from '@/components/visual/glyphen/plus';
import { GlyphWarnung } from '@/components/visual/glyphen/warnung';

import {
  ANFRAGE_SCHRITT,
  AnfrageEingegangen,
  AnfrageFelder,
  LEERE_ANFRAGE,
  anfrageEingabe,
  anfrageVollstaendig,
  type SystemAbschluss,
  type SystemAnfrageDaten,
} from './anfrage-schritt';
import { SchliessungSchema } from './schliessung-schema';
import { GrenzeHinweis, SystemHinweis, SystemUebersicht, SystemZeichnungen, ZylinderEditor, ZylinderZeile } from './teile';

/*
 * Konfigurator Einzelschließung der Zylindersysteme (Pakete B28-PZ88-01, B28-MAGTEC-01): Jeder Zylinder hat
 * seine eigene Schließung, die Schlüssel gehören zum jeweiligen Zylinder. Zwei Schritte: Zylinder
 * zusammenstellen, dann die vollständige Übersicht und erst danach „In den Warenkorb“. Sind die Preise des
 * Systems noch nicht freigegeben, folgt statt des Warenkorbs die kostenlose Anfrage.
 */

const STEPS: FlowStep[] = [
  {
    id: 'zylinder',
    short: 'Zylinder',
    title: 'Zylinder zusammenstellen',
    hint: 'Jeder Zylinder bekommt seine eigene Schließung. Bauform, Funktion, Maße, Stückzahl und Schlüssel legen Sie je Zylinder fest.',
  },
  {
    id: 'uebersicht',
    short: 'Übersicht',
    title: 'Übersicht prüfen',
    hint: 'Bitte prüfen Sie vor allem die Maße. Die Zylinder werden nach Ihren Angaben gefertigt.',
  },
];
const STEPS_ANFRAGE: FlowStep[] = [...STEPS, ANFRAGE_SCHRITT];

/** Wortlaut und Verweise, die ein System seinem Konfigurator mitgibt. */
export interface SystemAnsicht {
  /** Kennung des Zwischenstands im Browser. */
  flowId: string;
  /** Kasten neben dem Ablauf: dieser Weg in einem Satz und der Verweis auf den anderen Weg. */
  seite: { titel: string; text: string; href: string; linkText: string };
  /** Messhilfe auf der Übersicht des Systems, etwa „/bks-pz-88#messen“. */
  messhilfeHref: string;
  /** Rückweg nach einer Anfrage. */
  zurueck: { href: string; label: string };
}

interface EinzelStand {
  zylinder: SystemEinzelZylinder[];
  anfrage?: SystemAnfrageDaten;
}

export interface SystemEinzelKonfiguratorProps {
  daten: ZylinderSystemDaten;
  /** Erklärung zum Messen aus dem Zylinderkatalog. */
  messhilfe: InfoHint;
  hilfe?: HilfeKontakt;
  ansicht: SystemAnsicht;
  abschluss: SystemAbschluss;
}

export function SystemEinzelKonfigurator({ daten, messhilfe, hilfe, ansicht, abschluss }: SystemEinzelKonfiguratorProps) {
  const [submitting, setSubmitting] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [ergebnis, setErgebnis] = useState<{ reference: string; notices: string[] } | null>(null);
  const r = daten.regeln;
  const anfrageModus = abschluss.art === 'anfrage';
  const preisHinweis = preiseBestaetigt(daten) ? undefined : PREISE_IN_ABSTIMMUNG;
  const position = daten.profil.position.einzel;

  const initial = useMemo<EinzelStand>(
    () => ({
      zylinder: [{ ...neuerZylinder(daten, 'zylinder-1'), schluessel: startSchluessel(daten.regeln) }],
      ...(anfrageModus ? { anfrage: LEERE_ANFRAGE } : {}),
    }),
    [daten, anfrageModus],
  );

  const flow = useFlow<EinzelStand>({
    id: ansicht.flowId,
    steps: anfrageModus ? STEPS_ANFRAGE : STEPS,
    initial,
    version: 1,
    // Alle Schritte verlangen eine bestellbare Zusammenstellung: nur angebotene Ausführungen und Maße.
    validate: (stand, schritt) =>
      bestellungsProbleme(daten, { weg: 'einzel', zylinder: stand.zylinder }).length === 0
      && (schritt !== ANFRAGE_SCHRITT.id || anfrageVollstaendig(stand.anfrage)),
  });
  const { data } = flow;

  const bestellung = useMemo<SystemBestellung>(() => ({ weg: 'einzel', zylinder: data.zylinder }), [data.zylinder]);
  const probleme = useMemo(() => bestellungsProbleme(daten, bestellung), [daten, bestellung]);
  const aufstellung = useMemo(() => preisAufstellung(daten, bestellung), [daten, bestellung]);
  const anzahl = zylinderAnzahl(data.zylinder);
  const kannHinzufuegen = anzahl < SYSTEM_GRENZEN.einzelZylinder;
  const rahmen = schluesselRahmen(r);

  // Aufgeklappter Zylinder: `undefined` = Vorgabe (ein einziger Zylinder ist offen), `null` = keiner.
  const [offen, setOffen] = useState<string | null | undefined>(undefined);
  const [fokus, setFokus] = useState<string | null>(null);
  const aufgeklappt = offen === undefined ? (data.zylinder.length === 1 ? data.zylinder[0].uid : null) : offen;

  function aendern(uid: string, zylinder: SystemEinzelZylinder) {
    flow.set('zylinder', data.zylinder.map((z) => (z.uid === uid ? zylinder : z)));
  }

  function hinzufuegen() {
    if (!kannHinzufuegen) return;
    const uid = neueUid('zylinder', data.zylinder.map((z) => z.uid));
    // Der neue Zylinder übernimmt Ausführung und Maße des letzten; das spart Klicks bei gleichen Türen.
    const letzter = data.zylinder[data.zylinder.length - 1];
    const basis = { ...neuerZylinder(daten, uid), schluessel: startSchluessel(r) };
    const neu = letzter ? mitAusfuehrung(daten, { ...basis, aussenMm: letzter.aussenMm, innenMm: letzter.innenMm }, letzter.ausfuehrung) : basis;
    flow.set('zylinder', [...data.zylinder, neu]);
    setOffen(uid);
    setFokus(uid);
  }

  function entfernen(uid: string) {
    flow.set('zylinder', data.zylinder.filter((z) => z.uid !== uid));
    if (aufgeklappt === uid) setOffen(null);
  }

  async function handleSubmit() {
    if (!flow.canContinue || submitting || probleme.length > 0) return;
    setSubmitting(true);
    if (abschluss.art === 'warenkorb') {
      abschluss.inDenWarenkorb(bereinigteBestellung(bestellung), aufstellung.summeCents);
      clearFlow(ansicht.flowId);
      return;
    }
    setFehler(null);
    try {
      const antwort = await abschluss.senden({
        schutz: await abschluss.schutz.daten(),
        ...anfrageEingabe(daten, bereinigteBestellung(bestellung), data.anfrage ?? LEERE_ANFRAGE),
      });
      abschluss.schutz.antwortBeachten(antwort);
      if (antwort.ok && antwort.reference) {
        clearFlow(ansicht.flowId);
        setErgebnis({ reference: antwort.reference, notices: antwort.notices });
      } else {
        setFehler(antwort.error ?? 'Die Anfrage konnte nicht gespeichert werden.');
      }
    } catch {
      setFehler('Die Verbindung wurde unterbrochen. Bitte versuchen Sie es noch einmal.');
    } finally {
      setSubmitting(false);
    }
  }

  if (ergebnis) return <AnfrageEingegangen reference={ergebnis.reference} notices={ergebnis.notices} zurueck={ansicht.zurueck} />;

  return (
    <FlowShell
      flow={flow}
      title={position.label}
      submitLabel={anfrageModus ? 'Kostenlos anfragen' : 'In den Warenkorb'}
      onSubmit={handleSubmit}
      submitting={submitting}
      blockedHint={
        probleme[0]
        ?? (flow.step?.id === ANFRAGE_SCHRITT.id
          ? 'Bitte füllen Sie die Pflichtangaben aus und stimmen Sie der Verarbeitung zu.'
          : 'Bitte vervollständigen Sie die Angaben.')
      }
      summe={{ label: 'Summe', wert: formatCents(aufstellung.summeCents) }}
      raster="seite"
      {...(abschluss.art === 'anfrage' ? { schutz: abschluss.schutz } : {})}
      seite={
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-surface p-4">
            <p className="text-small font-semibold text-foreground">{ansicht.seite.titel}</p>
            <p className="mt-1 text-small leading-relaxed text-foreground-muted">{ansicht.seite.text}</p>
            <Link href={ansicht.seite.href} className="mt-1 inline-flex min-h-touch items-center text-small font-semibold text-primary hover:underline">
              {ansicht.seite.linkText}
            </Link>
          </div>
          <SchliessungSchema art="einzel" />
        </div>
      }
    >
      <div className="space-y-6">
        {/* Laufende Summe als Schriftfeld */}
        <div aria-live="polite">
          <dl className="grid grid-cols-3 border-y border-border">
            <div className="py-4 pr-3">
              <dt className="font-mono text-caption uppercase tracking-label text-foreground-muted">Zylinder</dt>
              <dd className="mt-1 font-mono text-title-sm font-semibold tabular-nums text-foreground">{aufstellung.zylinderAnzahl}</dd>
            </div>
            <div className="border-l border-border py-4 pl-3 pr-3">
              <dt className="font-mono text-caption uppercase tracking-label text-foreground-muted">Schlüssel</dt>
              <dd className="mt-1 font-mono text-title-sm font-semibold tabular-nums text-foreground">{aufstellung.schluesselGesamt}</dd>
            </div>
            <div className="border-l border-border py-4 pl-3">
              <dt className="font-mono text-caption uppercase tracking-label text-foreground-muted">Summe</dt>
              <dd key={aufstellung.summeCents} className="mt-1 font-mono text-title-sm font-semibold tabular-nums text-foreground animate-schleier-ein">
                {formatCents(aufstellung.summeCents)}
              </dd>
            </div>
          </dl>
          <p className="mt-2 text-small leading-snug text-foreground-muted">
            {preisHinweis
              ? `Bruttopreis inkl. 19 % USt., zzgl. Versand. ${preisHinweis}.`
              : 'Bruttopreis inkl. 19 % USt., zzgl. Versand. Die Versandart wählen Sie im Warenkorb.'}
          </p>
        </div>

        {flow.step?.id === 'zylinder' && (
          <div className="space-y-4">
            <a href="#weiterfuehrend" className="inline-flex min-h-touch items-center gap-2 text-small font-semibold text-primary hover:underline">
              <GlyphLineal size={16} className="shrink-0" />
              Zylinder richtig ausmessen
            </a>

            <ul className="space-y-4">
              {data.zylinder.map((z, index) => {
                const titel = zylinderTitel(z, index);
                const block = aufstellung.bloecke[index];
                const andere = anzahl - z.menge;
                return (
                  <li key={z.uid}>
                    {aufgeklappt === z.uid ? (
                      <ZylinderEditor
                        daten={daten}
                        zylinder={z}
                        titel={titel}
                        maxMenge={SYSTEM_GRENZEN.einzelZylinder - andere}
                        messhilfe={messhilfe}
                        fokus={fokus === z.uid}
                        onChange={(neu) => aendern(z.uid, neu)}
                        onFertig={() => setOffen(null)}
                        onEntfernen={data.zylinder.length > 1 ? () => entfernen(z.uid) : undefined}
                        zwischensummeCents={block?.summeCents ?? 0}
                      >
                        <div className="border-t border-border pt-5">
                          <Field
                            label="Schlüssel für diesen Zylinder"
                            hint={`${rahmen.inklusive} sind enthalten, jeder weitere kostet ${formatCents(r.schluesselCents)}. Möglich sind ${rahmen.min} bis ${rahmen.max}.`}
                            required
                          >
                            {({ id, describedBy }) => (
                              <div aria-describedby={describedBy}>
                                <QuantityInput
                                  id={id}
                                  label={`Schlüssel für ${titel}`}
                                  value={z.schluessel}
                                  min={rahmen.min}
                                  max={rahmen.max}
                                  onChange={(schluessel) => aendern(z.uid, { ...z, schluessel })}
                                />
                              </div>
                            )}
                          </Field>
                          <p className="mt-2 text-small leading-relaxed text-foreground-muted">
                            {rahmen.inklusive} Schlüssel enthalten.{' '}
                            {z.menge > 1
                              ? `Bei ${z.menge} Stück bekommt jeder Zylinder seine eigene Schließung mit ${z.schluessel} Schlüsseln, zusammen ${z.menge * z.schluessel}.`
                              : 'Diese Schlüssel schließen nur diesen Zylinder.'}
                          </p>
                        </div>
                      </ZylinderEditor>
                    ) : (
                      <ZylinderZeile
                        daten={daten}
                        zylinder={z}
                        titel={titel}
                        zusatz={block ? `Schlüssel: ${schluesselText('einzel', block.schluessel)}` : undefined}
                        betragCents={block?.summeCents ?? 0}
                        onBearbeiten={() => {
                          setOffen(z.uid);
                          setFokus(z.uid);
                        }}
                        onEntfernen={data.zylinder.length > 1 ? () => entfernen(z.uid) : undefined}
                      />
                    )}
                  </li>
                );
              })}
            </ul>

            <Button variant="outline" size="lg" fullWidth onClick={hinzufuegen} disabled={!kannHinzufuegen}>
              <GlyphPlus size={18} />
              Weiteren Zylinder hinzufügen
            </Button>
            <p className="text-small leading-relaxed text-foreground-muted">
              Bisher {anzahl} von höchstens {SYSTEM_GRENZEN.einzelZylinder} Zylindern. Der neue Zylinder übernimmt Ausführung und
              Maße des letzten; Sie können alles ändern.
            </p>
            {!kannHinzufuegen && (
              <GrenzeHinweis text={`Über diesen Weg sind höchstens ${SYSTEM_GRENZEN.einzelZylinder} Zylinder je Bestellung möglich.`} />
            )}

            <HilfeBlock
              hilfe={hilfe}
              stelle="masse"
              titel="Maß unbekannt oder unsicher?"
              satz={
                <>
                  Die{' '}
                  <Link href={ansicht.messhilfeHref} className="font-semibold text-primary underline">
                    Messhilfe
                  </Link>{' '}
                  zeigt, wo Sie messen. Oder rufen Sie uns an.
                </>
              }
            />
          </div>
        )}

        {flow.step?.id === 'uebersicht' && (
          <div className="space-y-6">
            <SystemZeichnungen aufstellung={aufstellung} />
            <SystemUebersicht aufstellung={aufstellung} preisHinweis={preisHinweis} />
            <SystemHinweis daten={daten} />
            <p className="flex items-start gap-3 border-t border-border pt-4 text-small leading-relaxed text-foreground-muted">
              <GlyphWarnung size={18} className="mt-0.5 shrink-0 text-warning" />
              <span>
                <span className="font-semibold text-foreground">Anfertigung nach Ihren Maßen.</span>
                {anfrageModus
                  ? ' Bitte prüfen Sie Außen- und Innenmaß jedes Zylinders, bevor Sie die Anfrage schicken.'
                  : ' Bitte prüfen Sie Außen- und Innenmaß jedes Zylinders, bevor Sie ihn in den Warenkorb legen.'}
              </span>
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" size="md" onClick={() => flow.goTo('zylinder')}>
                Zylinder noch einmal prüfen
              </Button>
              <Button variant="ghost" size="md" onClick={flow.reset}>
                Zusammenstellung verwerfen
              </Button>
            </div>
          </div>
        )}

        {flow.step?.id === ANFRAGE_SCHRITT.id && (
          <div className="space-y-6">
            {fehler && <AbsendeFehler fehler={fehler} hilfe={hilfe} />}
            <AnfrageFelder
              wert={data.anfrage ?? LEERE_ANFRAGE}
              onChange={(anfrage) => flow.set('anfrage', anfrage)}
              aufstellung={aufstellung}
              preisHinweis={preisHinweis}
            />
          </div>
        )}
      </div>
    </FlowShell>
  );
}
