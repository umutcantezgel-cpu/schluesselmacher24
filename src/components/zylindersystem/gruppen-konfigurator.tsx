'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

import {
  PREISE_IN_ABSTIMMUNG,
  SYSTEM_GRENZEN,
  bereinigteBestellung,
  bestellungsProbleme,
  gruppenTitel,
  mitAusfuehrung,
  neueUid,
  neuerZylinder,
  preisAufstellung,
  preiseBestaetigt,
  schluesselNachZylinderwechsel,
  schluesselRahmen,
  schluesselText,
  startSchluessel,
  zylinderAnzahl,
  zylinderInGruppe,
} from '@/lib/zylindersystem/kern';
import type { SystemBestellung, SystemGruppe, SystemZylinder, ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { formatCents } from '@/lib/format';
import { clearFlow, useFlow, type FlowStep } from '@/lib/flow/use-flow';
import type { InfoHint } from '@/lib/types';
import { FlowShell } from '@/components/flow/flow-shell';
import { Field } from '@/components/forms/field';
import { QuantityInput, TextInput } from '@/components/forms/controls';
import { AbsendeFehler, HilfeBlock } from '@/components/forms/hilfe';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import { Button } from '@/components/ui/button';
import { GlyphLineal } from '@/components/visual/glyphen/lineal';
import { GlyphPapierkorb } from '@/components/visual/glyphen/papierkorb';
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
import type { SystemAnsicht } from './einzel-konfigurator';
import { SchliessungSchema } from './schliessung-schema';
import { GrenzeHinweis, SystemHinweis, SystemUebersicht, SystemZeichnungen, ZylinderEditor, ZylinderZeile } from './teile';

/*
 * Konfigurator mit Schließgruppen der Zylindersysteme (Pakete B28-PZ88-01, B28-MAGTEC-01; bei BKS PZ 88
 * „Sperrschließung“, bei ABUS Magtec „gleichschließend“): Zylinder einer Schließgruppe schließen mit
 * denselben Schlüsseln; die Schlüssel zählen einmal je Gruppe. Mehrere getrennte Gruppen sind möglich.
 * Zwei Schritte: Gruppen zusammenstellen, dann die vollständige Übersicht und erst danach „In den
 * Warenkorb“; mit noch nicht freigegebenen Preisen statt dessen die kostenlose Anfrage. Gelten die
 * enthaltenen Schlüssel je Zylinder (Magtec), folgen sie der Zylinderzahl der Gruppe.
 */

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
const STEPS_ANFRAGE: FlowStep[] = [...STEPS, ANFRAGE_SCHRITT];

/** Kasten innerhalb einer hellgrauen Gruppenfläche: Rand und Papierfläche setzen ihn ab. */
const AUF_GRAUER_FLAECHE = 'border border-border bg-surface';

interface GruppenStand {
  gruppen: SystemGruppe[];
  anfrage?: SystemAnfrageDaten;
}

export interface SystemGruppenKonfiguratorProps {
  daten: ZylinderSystemDaten;
  /** Erklärung zum Messen aus dem Zylinderkatalog. */
  messhilfe: InfoHint;
  hilfe?: HilfeKontakt;
  ansicht: SystemAnsicht;
  abschluss: SystemAbschluss;
}

/** Alle Kennungen von Zylindern über alle Gruppen (neue Kennungen bleiben eindeutig). */
function alleZylinderUids(gruppen: SystemGruppe[]): string[] {
  return gruppen.flatMap((g) => g.zylinder.map((z) => z.uid));
}

export function SystemGruppenKonfigurator({ daten, messhilfe, hilfe, ansicht, abschluss }: SystemGruppenKonfiguratorProps) {
  const [submitting, setSubmitting] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [ergebnis, setErgebnis] = useState<{ reference: string; notices: string[] } | null>(null);
  const r = daten.regeln;
  const anfrageModus = abschluss.art === 'anfrage';
  const preisHinweis = preiseBestaetigt(daten) ? undefined : PREISE_IN_ABSTIMMUNG;
  const position = daten.profil.position.sperr;
  const jeZylinder = r.schluesselJe === 'zylinder';

  const initial = useMemo<GruppenStand>(
    () => ({
      gruppen: [{ uid: 'gruppe-1', name: '', schluessel: startSchluessel(daten.regeln), zylinder: [neuerZylinder(daten, 'zylinder-1')] }],
      ...(anfrageModus ? { anfrage: LEERE_ANFRAGE } : {}),
    }),
    [daten, anfrageModus],
  );

  const flow = useFlow<GruppenStand>({
    id: ansicht.flowId,
    steps: anfrageModus ? STEPS_ANFRAGE : STEPS,
    initial,
    version: 1,
    // Alle Schritte verlangen eine bestellbare Zusammenstellung: nur angebotene Ausführungen und Maße.
    validate: (stand, schritt) =>
      bestellungsProbleme(daten, { weg: 'sperr', gruppen: stand.gruppen }).length === 0
      && (schritt !== ANFRAGE_SCHRITT.id || anfrageVollstaendig(stand.anfrage)),
  });
  const { data } = flow;

  const bestellung = useMemo<SystemBestellung>(() => ({ weg: 'sperr', gruppen: data.gruppen }), [data.gruppen]);
  const probleme = useMemo(() => bestellungsProbleme(daten, bestellung), [daten, bestellung]);
  const aufstellung = useMemo(() => preisAufstellung(daten, bestellung), [daten, bestellung]);
  const kannGruppeAnlegen = data.gruppen.length < SYSTEM_GRENZEN.gruppen;

  // Aufgeklappter Zylinder: `undefined` = Vorgabe (ein einziger Zylinder ist offen), `null` = keiner.
  const [offen, setOffen] = useState<string | null | undefined>(undefined);
  const [fokus, setFokus] = useState<string | null>(null);
  const alle = alleZylinderUids(data.gruppen);
  const aufgeklappt = offen === undefined ? (alle.length === 1 ? alle[0] : null) : offen;

  function gruppeAendern(uid: string, patch: Partial<SystemGruppe>) {
    flow.set(
      'gruppen',
      data.gruppen.map((g) => {
        if (g.uid !== uid) return g;
        const neu = { ...g, ...patch };
        // Enthaltene Schlüssel je Zylinder (Magtec): Die zusätzlichen bleiben, wenn sich die Zylinderzahl ändert.
        if (patch.zylinder && patch.schluessel === undefined) {
          neu.schluessel = schluesselNachZylinderwechsel(r, g.schluessel, zylinderAnzahl(g.zylinder), zylinderAnzahl(patch.zylinder));
        }
        return neu;
      }),
    );
  }

  function zylinderAendern(gruppe: SystemGruppe, uid: string, zylinder: SystemZylinder) {
    gruppeAendern(gruppe.uid, { zylinder: gruppe.zylinder.map((z) => (z.uid === uid ? zylinder : z)) });
  }

  function zylinderHinzufuegen(gruppe: SystemGruppe) {
    if (zylinderAnzahl(gruppe.zylinder) >= SYSTEM_GRENZEN.zylinderJeGruppe) return;
    const uid = neueUid('zylinder', alle);
    // Der neue Zylinder übernimmt Ausführung und Maße des letzten der Gruppe.
    const letzter = gruppe.zylinder[gruppe.zylinder.length - 1];
    const basis = neuerZylinder(daten, uid);
    const neu = letzter ? mitAusfuehrung(daten, { ...basis, aussenMm: letzter.aussenMm, innenMm: letzter.innenMm }, letzter.ausfuehrung) : basis;
    gruppeAendern(gruppe.uid, { zylinder: [...gruppe.zylinder, neu] });
    setOffen(uid);
    setFokus(uid);
  }

  function zylinderEntfernen(gruppe: SystemGruppe, uid: string) {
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
          <div className="rounded-karte bg-surface-muted p-5 sm:p-6">
            <p className="text-small font-semibold text-foreground">{ansicht.seite.titel}</p>
            <p className="mt-1 text-small leading-relaxed text-foreground-muted">{ansicht.seite.text}</p>
            <Link href={ansicht.seite.href} className="mt-1 inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline">
              {ansicht.seite.linkText}
            </Link>
          </div>
          <SchliessungSchema art="sperr" gruppenWort={daten.profil.gruppenWeg} />
        </div>
      }
    >
      <div className="space-y-6">
        {/* Laufende Summe als Schriftfeld */}
        <div aria-live="polite">
          <dl className="grid grid-cols-2 border-y border-border sm:grid-cols-4">
            <div className="py-4 pr-3 sm:pr-4">
              <dt className="text-caption font-semibold text-foreground-muted">Gruppen</dt>
              <dd className="mt-1 text-title-sm font-semibold tabular-nums text-foreground">{data.gruppen.length}</dd>
            </div>
            <div className="border-l border-border py-4 pl-3 pr-3 sm:pl-4 sm:pr-4">
              <dt className="text-caption font-semibold text-foreground-muted">Zylinder</dt>
              <dd className="mt-1 text-title-sm font-semibold tabular-nums text-foreground">{aufstellung.zylinderAnzahl}</dd>
            </div>
            <div className="border-t border-border py-4 pr-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pr-4">
              <dt className="text-caption font-semibold text-foreground-muted">Schlüssel</dt>
              <dd className="mt-1 text-title-sm font-semibold tabular-nums text-foreground">{aufstellung.schluesselGesamt}</dd>
            </div>
            <div className="border-l border-t border-border py-4 pl-3 pr-3 sm:border-t-0 sm:pl-4 sm:pr-4">
              <dt className="text-caption font-semibold text-foreground-muted">Summe</dt>
              <dd key={aufstellung.summeCents} className="mt-1 text-title font-bold tabular-nums text-foreground animate-schleier-ein">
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

        {flow.step?.id === 'gruppen' && (
          <div className="space-y-6">
            <a href="#weiterfuehrend" className="inline-flex min-h-touch items-center gap-2 text-small font-semibold text-accent hover:underline">
              <GlyphLineal size={16} className="shrink-0" />
              Zylinder richtig ausmessen
            </a>

            {data.gruppen.map((gruppe, gi) => {
              const titel = gruppenTitel(gruppe, gi);
              const block = aufstellung.bloecke[gi];
              const anzahl = zylinderAnzahl(gruppe.zylinder);
              const voll = anzahl >= SYSTEM_GRENZEN.zylinderJeGruppe;
              const kopfId = `${gruppe.uid}-kopf`;
              const rahmen = schluesselRahmen(r, anzahl);
              const schluesselHinweis = jeZylinder
                ? `${rahmen.inklusive} sind enthalten (${r.schluesselInklusive} je Zylinder), jeder weitere kostet ${formatCents(r.schluesselCents)}. Möglich sind ${rahmen.min} bis ${rahmen.max}. Jeder Schlüssel schließt alle Zylinder dieser Gruppe.`
                : `${rahmen.inklusive} sind enthalten, jeder weitere kostet ${formatCents(r.schluesselCents)}. Jeder Schlüssel schließt alle Zylinder dieser Gruppe.`;
              return (
                <section key={gruppe.uid} aria-labelledby={kopfId} className="overflow-hidden rounded-karte bg-surface-muted">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
                    <h3 id={kopfId} className="text-body font-semibold text-foreground">
                      {gruppe.name.trim() ? (
                        <>
                          <span className="block text-small tabular-nums text-foreground-muted">Schließgruppe {gi + 1}</span>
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

                  <div className="space-y-5 p-5 sm:p-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Name der Gruppe (freiwillig)" hint="Zum Beispiel „Haus“ oder „Gartenhaus“.">
                        {({ id, describedBy }) => (
                          <TextInput
                            id={id}
                            aria-describedby={describedBy}
                            value={gruppe.name}
                            maxLength={SYSTEM_GRENZEN.gruppenZeichen}
                            autoComplete="off"
                            onChange={(event) => gruppeAendern(gruppe.uid, { name: event.target.value })}
                          />
                        )}
                      </Field>
                      <Field label="Schlüssel für diese Gruppe" hint={schluesselHinweis} required>
                        {({ id, describedBy }) => (
                          <div aria-describedby={describedBy}>
                            <QuantityInput
                              id={id}
                              label={`Schlüssel für ${titel}`}
                              value={gruppe.schluessel}
                              min={rahmen.min}
                              max={rahmen.max}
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
                                  maxMenge={SYSTEM_GRENZEN.zylinderJeGruppe - (anzahl - z.menge)}
                                  messhilfe={messhilfe}
                                  fokus={fokus === z.uid}
                                  onChange={(neu) => zylinderAendern(gruppe, z.uid, neu)}
                                  onFertig={() => setOffen(null)}
                                  onEntfernen={gruppe.zylinder.length > 1 ? () => zylinderEntfernen(gruppe, z.uid) : undefined}
                                  zwischensummeCents={posten?.summeCents ?? 0}
                                  className={AUF_GRAUER_FLAECHE}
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
                                  className={AUF_GRAUER_FLAECHE}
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
                      <GrenzeHinweis text={`Eine Schließgruppe hat hier höchstens ${SYSTEM_GRENZEN.zylinderJeGruppe} Zylinder.`} />
                    )}

                    {block && (
                      <dl className="divide-y divide-border rounded-karte border border-border bg-surface text-small">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3">
                          <dt className="text-foreground-muted">Zylinder dieser Gruppe</dt>
                          <dd className="font-semibold tabular-nums text-foreground">{block.zylinderAnzahl} Stück</dd>
                        </div>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3">
                          <dt className="text-foreground-muted">Schlüssel</dt>
                          <dd className="text-right text-foreground">{schluesselText('sperr', block.schluessel)}</dd>
                        </div>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 bg-surface-muted px-4 py-3">
                          <dt className="font-semibold text-foreground">Summe der Gruppe</dt>
                          <dd key={block.summeCents} className="text-title font-bold tabular-nums text-foreground animate-schleier-ein">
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
              nicht. Bisher {data.gruppen.length} von höchstens {SYSTEM_GRENZEN.gruppen} Gruppen.
            </p>
            {!kannGruppeAnlegen && (
              <GrenzeHinweis text={`Über diesen Weg sind höchstens ${SYSTEM_GRENZEN.gruppen} Schließgruppen je Bestellung möglich.`} />
            )}

            <HilfeBlock
              hilfe={hilfe}
              stelle="masse"
              titel="Maß unbekannt oder unsicher?"
              satz={
                <>
                  Die{' '}
                  <Link href={ansicht.messhilfeHref} className="font-semibold text-accent underline">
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
                  ? ' Bitte prüfen Sie die Maße jedes Zylinders und seine Gruppe, bevor Sie die Anfrage schicken.'
                  : ' Bitte prüfen Sie die Maße jedes Zylinders und seine Gruppe, bevor Sie die Zusammenstellung in den Warenkorb legen.'}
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
