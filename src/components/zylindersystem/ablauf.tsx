'use client';

import { useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';

import {
  PREISE_IN_ABSTIMMUNG,
  anfrageNoetig,
  bereinigteBestellung,
  bestellungsProbleme,
  preisAufstellung,
  preiseBestaetigt,
  type SystemAufstellung,
} from '@/lib/zylindersystem/kern';
import type { SystemBestellung, SystemZylinder, ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { formatCents } from '@/lib/format';
import { clearFlow, useFlow, type FlowState, type FlowStep } from '@/lib/flow/use-flow';
import { FlowShell } from '@/components/flow/flow-shell';
import { AbsendeFehler, HilfeBlock } from '@/components/forms/hilfe';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { GlyphLineal } from '@/components/visual/glyphen/lineal';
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
import { massFehlt } from './masse-felder';
import { SchliessungSchema } from './schliessung-schema';
import { SystemHinweis, SystemUebersicht, SystemZeichnungen } from './uebersicht';

/*
 * Ablauf der Konfiguratoren für Zylindersysteme (Pakete B28-PZ88-01, B28-MAGTEC-01), in beiden Wegen gleich: Zylinder
 * zusammenstellen, die vollständige Übersicht, erst danach „In den Warenkorb“. Die kostenlose Anfrage folgt statt des
 * Warenkorbs, solange die Preise nicht freigegeben sind oder ein Zylinder keinen Preis hat (REQ-24, REQ-25).
 *
 * Zwischenspeicher (REQ-35): Jede Eingabe steht sofort im Browser (`useFlow`) und übersteht Neuladen und Rückkehr. Der
 * Abgleich über das Kundenkonto gehört zu REQ-56.
 */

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

interface MitAnfrage {
  anfrage?: SystemAnfrageDaten;
}

const UEBERSICHT_SCHRITT: FlowStep = {
  id: 'uebersicht',
  short: 'Übersicht',
  title: 'Übersicht prüfen',
  hint: 'Bitte prüfen Sie vor allem die Maße. Die Zylinder werden nach Ihren Angaben gefertigt.',
};

/** Schritte eines Wegs: sein eigener erster Schritt, die Übersicht und die Anfrage, wo sie nötig ist. */
export const systemSchritte = (erster: FlowStep): FlowStep[] => [erster, UEBERSICHT_SCHRITT, ANFRAGE_SCHRITT];

/** Endet die Zusammenstellung in der Anfrage statt im Warenkorb? */
const istAnfrage = (daten: ZylinderSystemDaten, bestellung: SystemBestellung): boolean =>
  !preiseBestaetigt(daten) || anfrageNoetig(daten, bestellung) !== null;

/** Zwischenstand und Schrittprüfung eines Wegs; `zuBestellung` muss über alle Renderdurchläufe gleich bleiben. */
export function useSystemFlow<T extends MitAnfrage>({ daten, flowId, schritte, initial, zuBestellung }: {
  daten: ZylinderSystemDaten;
  flowId: string;
  schritte: FlowStep[];
  initial: T;
  zuBestellung: (stand: T) => SystemBestellung;
}): FlowState<T> {
  return useFlow<T>({
    id: flowId,
    steps: schritte,
    initial,
    // Seit 21.12.2026: andere Ausführungen, genau eine Schließung, Zubehör. Ältere Stände verfallen einmal.
    version: 2,
    // Alle Schritte verlangen eine vollständige Zusammenstellung: nur angebotene Ausführungen und Maße.
    validate: (stand, schritt) =>
      bestellungsProbleme(daten, zuBestellung(stand)).length === 0 && (schritt !== ANFRAGE_SCHRITT.id || anfrageVollstaendig(stand.anfrage)),
    isStepRelevant: (stand, schritt) => schritt !== ANFRAGE_SCHRITT.id || istAnfrage(daten, zuBestellung(stand)),
  });
}

/** Fehlt noch ein gültiges Maß, steht statt eines falschen Betrags ein Strich. */
const summeFehlt = (a: SystemAufstellung): boolean => a.bloecke.some((b) => b.posten.some((p) => !p.angeboten));

/** Kurze Summe für die schmale Leiste am Telefon; der ganze Satz steht in der laufenden Summe darüber. */
function summeKurz(a: SystemAufstellung): string {
  if (summeFehlt(a)) return '–';
  if (!a.preisOffen) return formatCents(a.summeCents);
  return a.summeCents === 0 ? 'auf Anfrage' : `ab ${formatCents(a.summeCents)}`;
}

/** Laufende Summe als Schriftfeld; Änderungen werden höflich angesagt. */
function LaufendeSumme({ aufstellung: a, zusatz }: { aufstellung: SystemAufstellung; zusatz: string }) {
  return (
    <div aria-live="polite">
      <dl className="grid grid-cols-3 border-y border-border">
        <div className="py-4 pr-3">
          <dt className="text-caption font-semibold text-foreground-muted">Zylinder</dt>
          <dd className="mt-1 text-title-sm font-semibold tabular-nums text-foreground">{a.zylinderAnzahl}</dd>
        </div>
        <div className="border-l border-border py-4 pl-3 pr-3">
          <dt className="text-caption font-semibold text-foreground-muted">Schlüssel</dt>
          <dd className="mt-1 text-title-sm font-semibold tabular-nums text-foreground">
            {a.schluesselEnthalten} <span className="text-small font-normal text-foreground-muted">inklusive</span>
            {a.schluesselZusaetzlich > 0 && <span className="block text-small">+ {a.schluesselZusaetzlich} zusätzlich</span>}
          </dd>
        </div>
        <div className="border-l border-border py-4 pl-3">
          <dt className="text-caption font-semibold text-foreground-muted">Summe</dt>
          <dd key={`${a.summeCents}-${a.preisOffen ?? 0}`} className="mt-1 text-title font-bold tabular-nums text-foreground animate-schleier-ein">
            {summeFehlt(a) ? '–' : a.preisOffen && a.summeCents === 0 ? 'Preis auf Anfrage' : formatCents(a.summeCents)}
            {a.preisOffen && a.summeCents > 0 && !summeFehlt(a) ? (
              <span className="block text-small font-normal text-foreground-muted">ohne {a.preisOffen} Zylinder mit Preis auf Anfrage</span>
            ) : null}
          </dd>
        </div>
      </dl>
      <p className="mt-2 text-small leading-snug text-foreground-muted">Bruttopreis inkl. 19 % USt., zzgl. Versand. {zusatz}</p>
    </div>
  );
}

export interface SystemAblaufProps<T extends MitAnfrage> {
  daten: ZylinderSystemDaten;
  flow: FlowState<T>;
  bestellung: SystemBestellung;
  ansicht: SystemAnsicht;
  abschluss: SystemAbschluss;
  hilfe?: HilfeKontakt;
  /** Inhalt des ersten Schritts; bekommt die Aufstellung, damit Beträge nur einmal gerechnet werden. */
  children: (aufstellung: SystemAufstellung) => ReactNode;
}

const alleZylinder = (b: SystemBestellung): SystemZylinder[] => (b.weg === 'einzel' ? b.zylinder : b.gruppen.flatMap((g) => g.zylinder));

export function SystemAblauf<T extends MitAnfrage>({ daten, flow, bestellung, ansicht, abschluss, hilfe, children }: SystemAblaufProps<T>) {
  const [submitting, setSubmitting] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [ergebnis, setErgebnis] = useState<{ reference: string; notices: string[] } | null>(null);
  const probleme = useMemo(() => bestellungsProbleme(daten, bestellung), [daten, bestellung]);
  const aufstellung = useMemo(() => preisAufstellung(daten, bestellung), [daten, bestellung]);
  const anfrageModus = istAnfrage(daten, bestellung);
  const preisHinweis = preiseBestaetigt(daten) ? undefined : PREISE_IN_ABSTIMMUNG;
  const anfrage = flow.data.anfrage ?? LEERE_ANFRAGE;
  const schritt = flow.step?.id;
  const ersterSchritt = flow.steps[0].id;

  async function handleSubmit() {
    if (!flow.canContinue || submitting || probleme.length > 0) return;
    setSubmitting(true);
    if (!anfrageModus) {
      abschluss.inDenWarenkorb(bereinigteBestellung(bestellung), aufstellung.summeCents);
      clearFlow(ansicht.flowId);
      return;
    }
    setFehler(null);
    try {
      const antwort = await abschluss.senden({
        schutz: await abschluss.schutz.daten(),
        ...anfrageEingabe(daten, bereinigteBestellung(bestellung), anfrage),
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
      title={daten.profil.position[bestellung.weg].label}
      submitLabel={anfrageModus ? 'Kostenlos anfragen' : 'In den Warenkorb'}
      onSubmit={handleSubmit}
      submitting={submitting}
      blockedHint={
        (alleZylinder(bestellung).some(massFehlt) ? 'Bitte tragen Sie Ihre Maße in Millimetern ein.' : probleme[0])
        ?? (schritt === ANFRAGE_SCHRITT.id
          ? 'Bitte füllen Sie die Pflichtangaben aus und stimmen Sie der Verarbeitung zu.'
          : 'Bitte vervollständigen Sie die Angaben.')
      }
      summe={{ label: 'Summe', wert: summeKurz(aufstellung) }}
      raster="seite"
      {...(anfrageModus ? { schutz: abschluss.schutz } : {})}
      seite={
        <div className="space-y-4">
          <div className="rounded-karte bg-surface-muted p-5 sm:p-6">
            <p className="text-small font-semibold text-foreground">{ansicht.seite.titel}</p>
            <p className="mt-1 text-small leading-relaxed text-foreground-muted">{ansicht.seite.text}</p>
            <Link href={ansicht.seite.href} className="mt-1 inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline">
              {ansicht.seite.linkText}
            </Link>
          </div>
          <SchliessungSchema art={bestellung.weg} gruppenWort={daten.profil.gruppenWeg} />
        </div>
      }
    >
      <div className="space-y-6">
        <LaufendeSumme
          aufstellung={aufstellung}
          zusatz={preisHinweis ? `${preisHinweis}.` : anfrageModus ? 'Sie schicken uns eine kostenlose Anfrage.' : 'Die Versandart wählen Sie im Warenkorb.'}
        />

        {schritt === ersterSchritt && (
          <div className="space-y-6">
            <a href="#weiterfuehrend" className="inline-flex min-h-touch items-center gap-2 text-small font-semibold text-accent hover:underline">
              <GlyphLineal size={16} className="shrink-0" />
              Zylinder richtig ausmessen
            </a>
            {children(aufstellung)}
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

        {schritt === UEBERSICHT_SCHRITT.id && (
          <div className="space-y-6">
            {aufstellung.preisOffen ? (
              <Alert tone="info" title="Preis auf Anfrage">
                Für verkürzte Zylinder und Sondermaße nennen wir Ihnen den Preis im Angebot. Im nächsten Schritt schicken
                Sie uns diese Zusammenstellung, kostenlos und unverbindlich.
              </Alert>
            ) : null}
            <SystemZeichnungen aufstellung={aufstellung} />
            <SystemUebersicht aufstellung={aufstellung} preisHinweis={preisHinweis} />
            <SystemHinweis daten={daten} />
            {daten.profil.umbauHinweis && (
              <Alert tone="info" title="Falsch gemessen?">
                {daten.profil.umbauHinweis}
              </Alert>
            )}
            <p className="flex items-start gap-3 border-t border-border pt-4 text-small leading-relaxed text-foreground-muted">
              <GlyphWarnung size={18} className="mt-0.5 shrink-0 text-warning" />
              <span>
                <span className="font-semibold text-foreground">Anfertigung nach Ihren Maßen.</span> Bitte prüfen Sie Außen-
                und Innenmaß jedes Zylinders, bevor Sie{' '}
                {anfrageModus ? 'die Anfrage schicken.' : 'die Zusammenstellung in den Warenkorb legen.'}
              </span>
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" size="md" onClick={() => flow.goTo(ersterSchritt)}>
                Zylinder noch einmal prüfen
              </Button>
              <Button variant="ghost" size="md" onClick={flow.reset}>
                Zusammenstellung verwerfen
              </Button>
            </div>
          </div>
        )}

        {schritt === ANFRAGE_SCHRITT.id && (
          <div className="space-y-6">
            {fehler && <AbsendeFehler fehler={fehler} hilfe={hilfe} />}
            <AnfrageFelder
              wert={anfrage}
              onChange={(wert) => flow.update({ anfrage: wert } as Partial<T>)}
              aufstellung={aufstellung}
              preisHinweis={preisHinweis}
            />
          </div>
        )}
      </div>
    </FlowShell>
  );
}
