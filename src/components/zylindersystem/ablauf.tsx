'use client';

import { useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';

import { SCHLOSS_ANGEBOT_SATZ } from '@/lib/abus/systeme';
import {
  PREISE_IN_ABSTIMMUNG,
  anfrageNoetig,
  bereinigteBestellung,
  bestellungsProbleme,
  preisAufstellung,
  preiseBestaetigt,
  zylinderProblem,
  zylinderTitel,
  type SystemAufstellung,
} from '@/lib/zylindersystem/kern';
import { abBestellung } from '@/lib/zylindersystem/ab-preis';
import { VERSANDPARTNER_SATZ } from '@/lib/versand/versandpartner';
import { massFehlt } from '@/lib/zylindersystem/masse';
import type { SystemBestellung, SystemZylinder, ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { clearFlow, useFlow, type FlowState, type FlowStep } from '@/lib/flow/use-flow';
import { FlowShell } from '@/components/flow/flow-shell';
import { AufmassHinweis } from '@/components/forms/aufmass-hinweis';
import { AbsendeFehler } from '@/components/forms/hilfe';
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
import { LaufendeSumme, summeKurz } from './laufende-summe';
import { SchliessungSchema } from './schliessung-schema';
import { SystemHinweis, SystemUebersicht, SystemZeichnungen } from './uebersicht';

/*
 * Ablauf der Konfiguratoren für Zylindersysteme (Pakete B28-PZ88-01, B28-MAGTEC-01), in beiden Wegen gleich: Zylinder
 * zusammenstellen, die vollständige Übersicht, erst danach „In den Warenkorb“. Die kostenlose Anfrage folgt statt des
 * Warenkorbs, solange die Preise nicht freigegeben sind, ein Zylinder keinen Preis hat (REQ-24, REQ-25) oder ein Vorhängeschloss
 * dabei ist (A-202).
 *
 * Maße wählt der Kunde bewusst (Wettbewerbs-Check, Prinzip 1): Bis dahin zeigt die Summe „ab …“, und „Weiter“ führt zum
 * Feld mit der Lücke. Der Weg zum Aufmaß vor Ort (REQ-54) steht am Anfang, an den Maßen und vor dem letzten Knopf.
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
    // Seit 21.12.2026: andere Ausführungen, genau eine Schließung, Zubehör; Systeme mit Modellen seit A-202. Ältere Stände verfallen einmal.
    version: daten.modelle ? 3 : 2,
    // Alle Schritte verlangen eine vollständige Zusammenstellung: nur angebotene Ausführungen und Maße.
    validate: (stand, schritt) =>
      bestellungsProbleme(daten, zuBestellung(stand)).length === 0 && (schritt !== ANFRAGE_SCHRITT.id || anfrageVollstaendig(stand.anfrage)),
    isStepRelevant: (stand, schritt) => schritt !== ANFRAGE_SCHRITT.id || istAnfrage(daten, zuBestellung(stand)),
  });
}

export interface SystemAblaufProps<T extends MitAnfrage> {
  daten: ZylinderSystemDaten;
  flow: FlowState<T>;
  bestellung: SystemBestellung;
  ansicht: SystemAnsicht;
  abschluss: SystemAbschluss;
  hilfe?: HilfeKontakt;
  /**
   * Inhalt des ersten Schritts; bekommt die Aufstellung, damit Beträge nur einmal gerechnet werden (bei fehlenden Maßen mit
   * den kleinsten, für „ab …“), und wie oft „Weiter“ mit einer Maßlücke gedrückt wurde.
   */
  children: (aufstellung: SystemAufstellung, luecke: number) => ReactNode;
}

const alleZylinder = (b: SystemBestellung): SystemZylinder[] => (b.weg === 'einzel' ? b.zylinder : b.gruppen.flatMap((g) => g.zylinder));

export function SystemAblauf<T extends MitAnfrage>({ daten, flow, bestellung, ansicht, abschluss, hilfe, children }: SystemAblaufProps<T>) {
  const [submitting, setSubmitting] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [ergebnis, setErgebnis] = useState<{ reference: string; notices: string[] } | null>(null);
  const probleme = useMemo(() => bestellungsProbleme(daten, bestellung), [daten, bestellung]);
  const aufstellung = useMemo(() => preisAufstellung(daten, bestellung), [daten, bestellung]);
  const zylinder = alleZylinder(bestellung);
  const ohneMass = zylinder.findIndex(massFehlt);
  const ab = ohneMass >= 0;
  const anzeige = useMemo(() => (ab ? preisAufstellung(daten, abBestellung(daten, bestellung)) : aufstellung), [ab, daten, bestellung, aufstellung]);
  const [luecke, setLuecke] = useState(0);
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
        probleme[0]
        ?? (schritt === ANFRAGE_SCHRITT.id
          ? 'Bitte füllen Sie die Pflichtangaben aus und stimmen Sie der Verarbeitung zu.'
          : 'Bitte vervollständigen Sie die Angaben.')
      }
      // Fehlt ein Maß, sperrt der Knopf nicht: Er sagt, welches, und führt zum Feld.
      vorschlag={
        ab && schritt === ersterSchritt
          ? {
              hinweis: `${zylinder.length > 1 ? `${zylinderTitel(zylinder[ohneMass], ohneMass)}: ` : ''}${zylinderProblem(daten, zylinder[ohneMass])}`,
              onWeiter: () => setLuecke((n) => n + 1),
            }
          : null
      }
      summe={{ label: 'Summe', wert: summeKurz(anzeige, ab) }}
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
        {schritt === ersterSchritt && <AufmassHinweis position="anfang" />}

        <LaufendeSumme
          aufstellung={anzeige}
          ab={ab}
          zusatz={preisHinweis ? `${preisHinweis}.` : anfrageModus ? 'Sie schicken uns eine kostenlose Anfrage.' : `${VERSANDPARTNER_SATZ} Die Versandart wählen Sie im Warenkorb.`}
        />

        {schritt === ersterSchritt && (
          <div className="space-y-6">
            {/* Direkt zur Messhilfe; der Zwischenstand bleibt gespeichert. */}
            <Link href={ansicht.messhilfeHref} className="inline-flex min-h-touch items-center gap-2 text-small font-semibold text-accent hover:underline">
              <GlyphLineal size={16} className="shrink-0" />
              Zylinder richtig ausmessen
            </Link>
            {children(anzeige, luecke)}
          </div>
        )}

        {schritt === UEBERSICHT_SCHRITT.id && (
          <div className="space-y-6">
            {aufstellung.preisOffen || aufstellung.schloesserOffen ? (
              <Alert tone="info" title="Preis auf Anfrage">
                {aufstellung.schloesserOffen ? `${SCHLOSS_ANGEBOT_SATZ} ` : ''}
                {aufstellung.preisOffen ? 'Für Sondermaße nennen wir Ihnen den Preis im Angebot. ' : ''}
                Im nächsten Schritt schicken Sie uns diese Zusammenstellung, kostenlos und unverbindlich.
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

        {flow.isLast && <AufmassHinweis position="ende" />}
      </div>
    </FlowShell>
  );
}
