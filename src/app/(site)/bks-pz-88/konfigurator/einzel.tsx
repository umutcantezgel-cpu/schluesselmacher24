'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import {
  PZ88_GRENZEN,
  bereinigteBestellung,
  bestellungsProbleme,
  mitAusfuehrung,
  neueUid,
  neuerZylinder,
  preisAufstellung,
  schluesselText,
  startSchluessel,
  zylinderAnzahl,
  zylinderTitel,
} from '@/lib/bks-pz88/kern';
import type { BksPz88Daten, Pz88Bestellung, Pz88EinzelZylinder } from '@/lib/bks-pz88/typen';
import { formatCents } from '@/lib/format';
import { clearFlow, useFlow, type FlowStep } from '@/lib/flow/use-flow';
import { useCartStore } from '@/lib/store/cart';
import type { InfoHint } from '@/lib/types';
import { FlowShell } from '@/components/flow/flow-shell';
import { Field } from '@/components/forms/field';
import { QuantityInput } from '@/components/forms/controls';
import { HilfeBlock } from '@/components/forms/hilfe';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import { SchliessungSchema } from '@/components/bks-pz88/schliessung-schema';
import { Button } from '@/components/ui/button';
import { GlyphLineal } from '@/components/visual/glyphen/lineal';
import { GlyphPlus } from '@/components/visual/glyphen/plus';
import { GlyphWarnung } from '@/components/visual/glyphen/warnung';

import { GrenzeHinweis, Pz88Hinweis, Pz88Uebersicht, Pz88Zeichnungen, ZylinderEditor, ZylinderZeile } from './teile';

/*
 * Konfigurator BKS PZ 88 Einzelschließung (Paket B28-PZ88-01): Jeder Zylinder hat seine eigene Schließung,
 * die Schlüssel gehören zum jeweiligen Zylinder. Zwei Schritte: Zylinder zusammenstellen, dann die
 * vollständige Übersicht und erst danach „In den Warenkorb“.
 */

const FLOW_ID = 'bks-pz88-einzel';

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

interface EinzelStand {
  zylinder: Pz88EinzelZylinder[];
}

export interface EinzelKonfiguratorProps {
  daten: BksPz88Daten;
  /** Erklärung zum Messen aus dem Zylinderkatalog. */
  messhilfe: InfoHint;
  hilfe?: HilfeKontakt;
}

export function EinzelKonfigurator({ daten, messhilfe, hilfe }: EinzelKonfiguratorProps) {
  const router = useRouter();
  const addPz88 = useCartStore((state) => state.addPz88);
  const [submitting, setSubmitting] = useState(false);
  const r = daten.regeln;

  const initial = useMemo<EinzelStand>(
    () => ({ zylinder: [{ ...neuerZylinder(daten, 'zylinder-1'), schluessel: startSchluessel(daten.regeln) }] }),
    [daten],
  );

  const flow = useFlow<EinzelStand>({
    id: FLOW_ID,
    steps: STEPS,
    initial,
    version: 1,
    // Beide Schritte verlangen eine bestellbare Zusammenstellung: nur angebotene Ausführungen und Maße.
    validate: (stand) => bestellungsProbleme(daten, { weg: 'einzel', zylinder: stand.zylinder }).length === 0,
  });
  const { data } = flow;

  const bestellung = useMemo<Pz88Bestellung>(() => ({ weg: 'einzel', zylinder: data.zylinder }), [data.zylinder]);
  const probleme = useMemo(() => bestellungsProbleme(daten, bestellung), [daten, bestellung]);
  const aufstellung = useMemo(() => preisAufstellung(daten, bestellung), [daten, bestellung]);
  const anzahl = zylinderAnzahl(data.zylinder);
  const kannHinzufuegen = anzahl < PZ88_GRENZEN.einzelZylinder;

  // Aufgeklappter Zylinder: `undefined` = Vorgabe (ein einziger Zylinder ist offen), `null` = keiner.
  const [offen, setOffen] = useState<string | null | undefined>(undefined);
  const [fokus, setFokus] = useState<string | null>(null);
  const aufgeklappt = offen === undefined ? (data.zylinder.length === 1 ? data.zylinder[0].uid : null) : offen;

  function aendern(uid: string, zylinder: Pz88EinzelZylinder) {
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

  function handleSubmit() {
    if (!flow.canContinue || submitting || probleme.length > 0) return;
    setSubmitting(true);
    addPz88(bereinigteBestellung(bestellung), aufstellung.summeCents);
    clearFlow(FLOW_ID);
    router.push('/warenkorb');
  }

  return (
    <FlowShell
      flow={flow}
      title="BKS PZ 88 Einzelschließung"
      submitLabel="In den Warenkorb"
      onSubmit={handleSubmit}
      submitting={submitting}
      blockedHint={probleme[0] ?? 'Bitte vervollständigen Sie die Angaben.'}
      summe={{ label: 'Summe', wert: formatCents(aufstellung.summeCents) }}
      raster="seite"
      seite={
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-surface p-4">
            <p className="text-small font-semibold text-foreground">Einzelschließung: jeder Zylinder für sich</p>
            <p className="mt-1 text-small leading-relaxed text-foreground-muted">
              Die Bürotür öffnet nicht mit dem Kellerschlüssel. Sollen mehrere Türen mit demselben Schlüssel schließen,
              wählen Sie die Sperrschließung.
            </p>
            <Link href="/bks-pz-88/sperrschliessung" className="mt-1 inline-flex min-h-touch items-center text-small font-semibold text-primary hover:underline">
              Zur Sperrschließung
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
            Bruttopreis inkl. 19 % USt., zzgl. Versand. Die Versandart wählen Sie im Warenkorb.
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
                        maxMenge={PZ88_GRENZEN.einzelZylinder - andere}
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
                            hint={`${r.schluesselInklusive} sind enthalten, jeder weitere kostet ${formatCents(r.schluesselCents)}. Möglich sind ${r.schluesselMin} bis ${r.schluesselMax}.`}
                            required
                          >
                            {({ id, describedBy }) => (
                              <div aria-describedby={describedBy}>
                                <QuantityInput
                                  id={id}
                                  label={`Schlüssel für ${titel}`}
                                  value={z.schluessel}
                                  min={r.schluesselMin}
                                  max={r.schluesselMax}
                                  onChange={(schluessel) => aendern(z.uid, { ...z, schluessel })}
                                />
                              </div>
                            )}
                          </Field>
                          <p className="mt-2 text-small leading-relaxed text-foreground-muted">
                            {r.schluesselInklusive} Schlüssel enthalten.{' '}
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
              Bisher {anzahl} von höchstens {PZ88_GRENZEN.einzelZylinder} Zylindern. Der neue Zylinder übernimmt Ausführung und
              Maße des letzten; Sie können alles ändern.
            </p>
            {!kannHinzufuegen && (
              <GrenzeHinweis text={`Über diesen Weg sind höchstens ${PZ88_GRENZEN.einzelZylinder} Zylinder je Bestellung möglich.`} />
            )}

            <HilfeBlock
              hilfe={hilfe}
              stelle="masse"
              titel="Maß unbekannt oder unsicher?"
              satz={
                <>
                  Die{' '}
                  <Link href="/bks-pz-88#messen" className="font-semibold text-primary underline">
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
            <Pz88Zeichnungen aufstellung={aufstellung} />
            <Pz88Uebersicht aufstellung={aufstellung} />
            <Pz88Hinweis />
            <p className="flex items-start gap-3 border-t border-border pt-4 text-small leading-relaxed text-foreground-muted">
              <GlyphWarnung size={18} className="mt-0.5 shrink-0 text-warning" />
              <span>
                <span className="font-semibold text-foreground">Anfertigung nach Ihren Maßen.</span> Bitte prüfen Sie Außen- und
                Innenmaß jedes Zylinders, bevor Sie ihn in den Warenkorb legen.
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
      </div>
    </FlowShell>
  );
}
