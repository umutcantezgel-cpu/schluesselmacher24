'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import {
  PZ88_GRENZEN,
  bereinigteBestellung,
  bestellungsProbleme,
  gruppenTitel,
  mitAusfuehrung,
  neueUid,
  neuerZylinder,
  preisAufstellung,
  schluesselText,
  startSchluessel,
  zylinderAnzahl,
  zylinderInGruppe,
} from '@/lib/bks-pz88/kern';
import type { BksPz88Daten, Pz88Bestellung, Pz88Gruppe, Pz88Zylinder } from '@/lib/bks-pz88/typen';
import { formatCents } from '@/lib/format';
import { clearFlow, useFlow, type FlowStep } from '@/lib/flow/use-flow';
import { useCartStore } from '@/lib/store/cart';
import type { InfoHint } from '@/lib/types';
import { FlowShell } from '@/components/flow/flow-shell';
import { Field } from '@/components/forms/field';
import { QuantityInput, TextInput } from '@/components/forms/controls';
import { HilfeBlock } from '@/components/forms/hilfe';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import { SchliessungSchema } from '@/components/bks-pz88/schliessung-schema';
import { Button } from '@/components/ui/button';
import { GlyphLineal } from '@/components/visual/glyphen/lineal';
import { GlyphPapierkorb } from '@/components/visual/glyphen/papierkorb';
import { GlyphPlus } from '@/components/visual/glyphen/plus';
import { GlyphWarnung } from '@/components/visual/glyphen/warnung';

import { GrenzeHinweis, Pz88Hinweis, Pz88Uebersicht, Pz88Zeichnungen, ZylinderEditor, ZylinderZeile } from './teile';

/*
 * Konfigurator BKS PZ 88 Sperrschließung (Paket B28-PZ88-01): Zylinder einer Schließgruppe schließen mit
 * denselben Schlüsseln; die Schlüssel zählen einmal je Gruppe. Mehrere getrennte Gruppen sind möglich.
 * Zwei Schritte: Gruppen zusammenstellen, dann die vollständige Übersicht und erst danach „In den Warenkorb“.
 */

const FLOW_ID = 'bks-pz88-sperr';

const STEPS: FlowStep[] = [
  {
    id: 'gruppen',
    short: 'Gruppen',
    title: 'Schließgruppen zusammenstellen',
    hint: 'Alle Zylinder einer Gruppe schließen mit demselben Schlüssel. Für Türen, die getrennt bleiben sollen, legen Sie eine weitere Gruppe an.',
  },
  {
    id: 'uebersicht',
    short: 'Übersicht',
    title: 'Übersicht prüfen',
    hint: 'Bitte prüfen Sie vor allem die Maße und die Zuordnung zu den Gruppen. Die Zylinder werden nach Ihren Angaben gefertigt.',
  },
];

interface SperrStand {
  gruppen: Pz88Gruppe[];
}

export interface SperrKonfiguratorProps {
  daten: BksPz88Daten;
  /** Erklärung zum Messen aus dem Zylinderkatalog. */
  messhilfe: InfoHint;
  hilfe?: HilfeKontakt;
}

/** Alle Kennungen von Zylindern über alle Gruppen (neue Kennungen bleiben eindeutig). */
function alleZylinderUids(gruppen: Pz88Gruppe[]): string[] {
  return gruppen.flatMap((g) => g.zylinder.map((z) => z.uid));
}

export function SperrKonfigurator({ daten, messhilfe, hilfe }: SperrKonfiguratorProps) {
  const router = useRouter();
  const addPz88 = useCartStore((state) => state.addPz88);
  const [submitting, setSubmitting] = useState(false);
  const r = daten.regeln;

  const initial = useMemo<SperrStand>(
    () => ({
      gruppen: [{ uid: 'gruppe-1', name: '', schluessel: startSchluessel(daten.regeln), zylinder: [neuerZylinder(daten, 'zylinder-1')] }],
    }),
    [daten],
  );

  const flow = useFlow<SperrStand>({
    id: FLOW_ID,
    steps: STEPS,
    initial,
    version: 1,
    // Beide Schritte verlangen eine bestellbare Zusammenstellung: nur angebotene Ausführungen und Maße.
    validate: (stand) => bestellungsProbleme(daten, { weg: 'sperr', gruppen: stand.gruppen }).length === 0,
  });
  const { data } = flow;

  const bestellung = useMemo<Pz88Bestellung>(() => ({ weg: 'sperr', gruppen: data.gruppen }), [data.gruppen]);
  const probleme = useMemo(() => bestellungsProbleme(daten, bestellung), [daten, bestellung]);
  const aufstellung = useMemo(() => preisAufstellung(daten, bestellung), [daten, bestellung]);
  const kannGruppeAnlegen = data.gruppen.length < PZ88_GRENZEN.gruppen;

  // Aufgeklappter Zylinder: `undefined` = Vorgabe (ein einziger Zylinder ist offen), `null` = keiner.
  const [offen, setOffen] = useState<string | null | undefined>(undefined);
  const [fokus, setFokus] = useState<string | null>(null);
  const alle = alleZylinderUids(data.gruppen);
  const aufgeklappt = offen === undefined ? (alle.length === 1 ? alle[0] : null) : offen;

  function gruppeAendern(uid: string, patch: Partial<Pz88Gruppe>) {
    flow.set('gruppen', data.gruppen.map((g) => (g.uid === uid ? { ...g, ...patch } : g)));
  }

  function zylinderAendern(gruppe: Pz88Gruppe, uid: string, zylinder: Pz88Zylinder) {
    gruppeAendern(gruppe.uid, { zylinder: gruppe.zylinder.map((z) => (z.uid === uid ? zylinder : z)) });
  }

  function zylinderHinzufuegen(gruppe: Pz88Gruppe) {
    if (zylinderAnzahl(gruppe.zylinder) >= PZ88_GRENZEN.zylinderJeGruppe) return;
    const uid = neueUid('zylinder', alle);
    // Der neue Zylinder übernimmt Ausführung und Maße des letzten der Gruppe.
    const letzter = gruppe.zylinder[gruppe.zylinder.length - 1];
    const basis = neuerZylinder(daten, uid);
    const neu = letzter ? mitAusfuehrung(daten, { ...basis, aussenMm: letzter.aussenMm, innenMm: letzter.innenMm }, letzter.ausfuehrung) : basis;
    gruppeAendern(gruppe.uid, { zylinder: [...gruppe.zylinder, neu] });
    setOffen(uid);
    setFokus(uid);
  }

  function zylinderEntfernen(gruppe: Pz88Gruppe, uid: string) {
    gruppeAendern(gruppe.uid, { zylinder: gruppe.zylinder.filter((z) => z.uid !== uid) });
    if (aufgeklappt === uid) setOffen(null);
  }

  function gruppeAnlegen() {
    if (!kannGruppeAnlegen) return;
    const uid = neueUid('gruppe', data.gruppen.map((g) => g.uid));
    const zylinderUid = neueUid('zylinder', alle);
    flow.set('gruppen', [
      ...data.gruppen,
      { uid, name: '', schluessel: startSchluessel(r), zylinder: [neuerZylinder(daten, zylinderUid)] },
    ]);
    setOffen(zylinderUid);
    setFokus(zylinderUid);
  }

  function gruppeEntfernen(uid: string) {
    flow.set('gruppen', data.gruppen.filter((g) => g.uid !== uid));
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
      title="BKS PZ 88 Sperrschließung"
      submitLabel="In den Warenkorb"
      onSubmit={handleSubmit}
      submitting={submitting}
      blockedHint={probleme[0] ?? 'Bitte vervollständigen Sie die Angaben.'}
      summe={{ label: 'Summe', wert: formatCents(aufstellung.summeCents) }}
      raster="seite"
      seite={
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-surface p-4">
            <p className="text-small font-semibold text-foreground">Sperrschließung: ein Schlüssel je Gruppe</p>
            <p className="mt-1 text-small leading-relaxed text-foreground-muted">
              Haustür, Garage und Nebentür mit einem Schlüssel. Soll jede Tür ihren eigenen Schlüssel haben, wählen Sie die
              Einzelschließung.
            </p>
            <Link href="/bks-pz-88/einzelschliessung" className="mt-1 inline-flex min-h-touch items-center text-small font-semibold text-primary hover:underline">
              Zur Einzelschließung
            </Link>
          </div>
          <SchliessungSchema art="sperr" />
        </div>
      }
    >
      <div className="space-y-6">
        {/* Laufende Summe als Schriftfeld */}
        <div aria-live="polite">
          <dl className="grid grid-cols-2 border-y border-border sm:grid-cols-4">
            <div className="py-4 pr-3 sm:pr-4">
              <dt className="font-mono text-caption uppercase tracking-label text-foreground-muted">Gruppen</dt>
              <dd className="mt-1 font-mono text-title-sm font-semibold tabular-nums text-foreground">{data.gruppen.length}</dd>
            </div>
            <div className="border-l border-border py-4 pl-3 pr-3 sm:pl-4 sm:pr-4">
              <dt className="font-mono text-caption uppercase tracking-label text-foreground-muted">Zylinder</dt>
              <dd className="mt-1 font-mono text-title-sm font-semibold tabular-nums text-foreground">{aufstellung.zylinderAnzahl}</dd>
            </div>
            <div className="border-t border-border py-4 pr-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pr-4">
              <dt className="font-mono text-caption uppercase tracking-label text-foreground-muted">Schlüssel</dt>
              <dd className="mt-1 font-mono text-title-sm font-semibold tabular-nums text-foreground">{aufstellung.schluesselGesamt}</dd>
            </div>
            <div className="border-l border-t border-border py-4 pl-3 pr-3 sm:border-t-0 sm:pl-4 sm:pr-4">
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

        {flow.step?.id === 'gruppen' && (
          <div className="space-y-6">
            <a href="#weiterfuehrend" className="inline-flex min-h-touch items-center gap-2 text-small font-semibold text-primary hover:underline">
              <GlyphLineal size={16} className="shrink-0" />
              Zylinder richtig ausmessen
            </a>

            {data.gruppen.map((gruppe, gi) => {
              const titel = gruppenTitel(gruppe, gi);
              const block = aufstellung.bloecke[gi];
              const anzahl = zylinderAnzahl(gruppe.zylinder);
              const voll = anzahl >= PZ88_GRENZEN.zylinderJeGruppe;
              const kopfId = `${gruppe.uid}-kopf`;
              return (
                <section key={gruppe.uid} aria-labelledby={kopfId} className="overflow-hidden rounded-lg border-2 border-area/40 bg-surface">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-area-soft px-4 py-3">
                    <h3 id={kopfId} className="text-body font-semibold text-foreground">
                      {gruppe.name.trim() ? (
                        <>
                          <span className="block font-mono text-small tabular-nums text-foreground-muted">Schließgruppe {gi + 1}</span>
                          <span className="block">{titel}</span>
                        </>
                      ) : (
                        titel
                      )}
                    </h3>
                    {data.gruppen.length > 1 && (
                      <Button variant="ghost" size="md" onClick={() => gruppeEntfernen(gruppe.uid)}>
                        <GlyphPapierkorb size={16} />
                        Gruppe entfernen<span className="sr-only">: {titel}</span>
                      </Button>
                    )}
                  </div>

                  <div className="space-y-5 p-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Name der Gruppe (freiwillig)" hint="Zum Beispiel „Haus“ oder „Gartenhaus“.">
                        {({ id, describedBy }) => (
                          <TextInput
                            id={id}
                            aria-describedby={describedBy}
                            value={gruppe.name}
                            maxLength={PZ88_GRENZEN.gruppenZeichen}
                            autoComplete="off"
                            onChange={(event) => gruppeAendern(gruppe.uid, { name: event.target.value })}
                          />
                        )}
                      </Field>
                      <Field
                        label="Schlüssel für diese Gruppe"
                        hint={`${r.schluesselInklusive} sind enthalten, jeder weitere kostet ${formatCents(r.schluesselCents)}. Jeder Schlüssel schließt alle Zylinder dieser Gruppe.`}
                        required
                      >
                        {({ id, describedBy }) => (
                          <div aria-describedby={describedBy}>
                            <QuantityInput
                              id={id}
                              label={`Schlüssel für ${titel}`}
                              value={gruppe.schluessel}
                              min={r.schluesselMin}
                              max={r.schluesselMax}
                              onChange={(schluessel) => gruppeAendern(gruppe.uid, { schluessel })}
                            />
                          </div>
                        )}
                      </Field>
                    </div>

                    <div>
                      <h4 className="text-small font-semibold text-foreground">Zylinder in „{titel}“</h4>
                      <ul className="mt-3 space-y-3">
                        {gruppe.zylinder.map((z, zi) => {
                          const name = zylinderInGruppe(z, zi);
                          const posten = block?.posten[zi];
                          return (
                            <li key={z.uid}>
                              {aufgeklappt === z.uid ? (
                                <ZylinderEditor
                                  daten={daten}
                                  zylinder={z}
                                  titel={`${titel} · ${name}`}
                                  maxMenge={PZ88_GRENZEN.zylinderJeGruppe - (anzahl - z.menge)}
                                  messhilfe={messhilfe}
                                  fokus={fokus === z.uid}
                                  onChange={(neu) => zylinderAendern(gruppe, z.uid, neu)}
                                  onFertig={() => setOffen(null)}
                                  onEntfernen={gruppe.zylinder.length > 1 ? () => zylinderEntfernen(gruppe, z.uid) : undefined}
                                  zwischensummeCents={posten?.summeCents ?? 0}
                                />
                              ) : (
                                <ZylinderZeile
                                  daten={daten}
                                  zylinder={z}
                                  titel={`${titel} · ${name}`}
                                  betragCents={posten?.summeCents ?? 0}
                                  onBearbeiten={() => {
                                    setOffen(z.uid);
                                    setFokus(z.uid);
                                  }}
                                  onEntfernen={gruppe.zylinder.length > 1 ? () => zylinderEntfernen(gruppe, z.uid) : undefined}
                                />
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <Button variant="outline" size="lg" fullWidth onClick={() => zylinderHinzufuegen(gruppe)} disabled={voll}>
                      <GlyphPlus size={18} />
                      Zylinder zu „{titel}“ hinzufügen
                    </Button>
                    {voll && (
                      <GrenzeHinweis text={`Eine Schließgruppe hat hier höchstens ${PZ88_GRENZEN.zylinderJeGruppe} Zylinder.`} />
                    )}

                    {block && (
                      <dl className="divide-y divide-border rounded-lg border border-border text-small">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3">
                          <dt className="text-foreground-muted">Zylinder dieser Gruppe</dt>
                          <dd className="font-mono font-semibold tabular-nums text-foreground">{block.zylinderAnzahl} Stück</dd>
                        </div>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3">
                          <dt className="text-foreground-muted">Schlüssel</dt>
                          <dd className="text-right text-foreground">{schluesselText('sperr', block.schluessel)}</dd>
                        </div>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 bg-surface-muted px-4 py-3">
                          <dt className="font-semibold text-foreground">Summe der Gruppe</dt>
                          <dd key={block.summeCents} className="font-mono font-bold tabular-nums text-foreground animate-schleier-ein">
                            {formatCents(block.summeCents)}
                          </dd>
                        </div>
                      </dl>
                    )}
                  </div>
                </section>
              );
            })}

            <Button variant="outline" size="lg" fullWidth onClick={gruppeAnlegen} disabled={!kannGruppeAnlegen}>
              <GlyphPlus size={18} />
              Weitere Schließgruppe anlegen
            </Button>
            <p className="text-small leading-relaxed text-foreground-muted">
              Eine weitere Gruppe bekommt eine eigene Schließung: Ihre Schlüssel schließen die Zylinder der anderen Gruppen
              nicht. Bisher {data.gruppen.length} von höchstens {PZ88_GRENZEN.gruppen} Gruppen.
            </p>
            {!kannGruppeAnlegen && (
              <GrenzeHinweis text={`Über diesen Weg sind höchstens ${PZ88_GRENZEN.gruppen} Schließgruppen je Bestellung möglich.`} />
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
                <span className="font-semibold text-foreground">Anfertigung nach Ihren Maßen.</span> Bitte prüfen Sie die Maße
                jedes Zylinders und seine Gruppe, bevor Sie die Zusammenstellung in den Warenkorb legen.
              </span>
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" size="md" onClick={() => flow.goTo('gruppen')}>
                Gruppen noch einmal prüfen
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
