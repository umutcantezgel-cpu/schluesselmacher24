'use client';

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { m } from 'framer-motion';
import type { FlowState, FlowStep } from '@/lib/flow/use-flow';
import { useVerlassenWarnung, type VerlassenGrund } from '@/lib/flow/verlassen-warnung';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/button';
import { SchutzFelder, type FormularSchutzHandle } from '@/components/forms/formular-schutz';
import { GlyphHaken } from '@/components/visual/glyphen/haken';
import { GlyphPfeilLinks } from '@/components/visual/glyphen/pfeil-links';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { GlyphSpeichern } from '@/components/visual/glyphen/speichern';
import { GlyphZuruecksetzen } from '@/components/visual/glyphen/zuruecksetzen';
import { Zahlkreis } from '@/components/ui/zahlkreis';
import { SM24_SPRINGS } from '@/components/visual/motion/springs';

export interface FlowShellProps<T extends object> {
  flow: FlowState<T>;
  /** Überschrift des gesamten Ablaufs. Sichtbar steht sie in der h1 der Seite, hier benennt sie den Fortschritt. */
  title: string;
  /** Beschriftung der Schaltfläche im letzten Schritt. */
  submitLabel?: string;
  /** Beschriftung von „Weiter“ in diesem Schritt, etwa „Fertig, weiter“ nach einer Liste (REQ-43g). */
  weiterLabel?: ReactNode;
  onSubmit?: () => void;
  submitting?: boolean;
  /** Hinweis, warum es gerade nicht weitergeht. */
  blockedHint?: string;
  /**
   * Aufteilung ab 1024 px: `voll` (Standard) nutzt alle zwölf Spalten. `seite` setzt den Schritt
   * in acht Spalten und die Schrittliste senkrecht in eine klebende Seite aus vier Spalten.
   */
  raster?: 'voll' | 'seite';
  /** Zusatz unter der Schrittliste in der klebenden Seite (nur `raster="seite"`, ab 1024 px). */
  seite?: ReactNode;
  /** Laufende Summe: mobil links in der Leiste, ab 768 px rechts im klebenden Band (B-20). */
  summe?: { label: string; wert: string };
  /** Bot-Schutz des Ablaufs (`useFormularSchutz`): rendert das versteckte Honigtopf-Feld. */
  schutz?: FormularSchutzHandle;
  /**
   * Das Formular steht als Abschnitt in einer längeren Seite (Kontakt, Beratung): Die Leiste mit
   * „Weiter“ steht auch am Smartphone am Ende des Schritts statt fest am Bildschirmrand, und die
   * Aktionsleiste der Seite mit „Anrufen“ bleibt sichtbar (K-014, E6).
   */
  eingebettet?: boolean;
  /** Hinweis unter dem letzten Schritt, direkt über dem Absenden (etwa zu AGB bei Anfragen). */
  abschlussHinweis?: ReactNode;
  /**
   * Vorschlag, der „Weiter“ freigibt, obwohl der Schritt noch nicht erfüllt ist (A-025), etwa der
   * erste Treffer der Fahrzeugsuche: Der Hinweis ersetzt `blockedHint`, „Weiter“ ruft `onWeiter`.
   */
  vorschlag?: { hinweis: string; onWeiter: () => void } | null;
  /**
   * Es sind Dateien ausgewählt, die nicht im Browser gespeichert werden (FA-QA-02): Verlassen, Neuladen
   * und Browser-Zurück fragen dann nach. Gilt auch ohne Angabe, wenn sich der Zwischenstand nicht
   * speichern ließ (`flow.saved`).
   */
  ungesichert?: boolean;
  /** Der Ablauf kennt Dateien: Der Hinweis auf den geladenen Zwischenstand sagt, dass sie neu zu wählen sind. */
  mitDateien?: boolean;
  children: ReactNode;
}

/** Hinweis am gesperrten Knopf, wenn das Formular keinen eigenen nennt. */
export const GESPERRT_STANDARD = 'Bitte vervollständigen Sie die Angaben in diesem Schritt. Pflichtangaben sind mit * markiert.';

/** „Schritt n von m · Name“ für Band und Vorleseprogramme; mit Etappen zählt es die Etappen. */
export function fortschrittText(flow: Pick<FlowState<object>, 'steps' | 'stepIndex' | 'stepCount' | 'step'>): string {
  const etappen = etappenAus(flow.steps);
  const n = etappen.findIndex((e) => flow.stepIndex >= e.von && flow.stepIndex <= e.bis);
  if (n >= 0) return `Schritt ${n + 1} von ${etappen.length}: ${etappen[n].name}`;
  return `Schritt ${flow.stepIndex + 1} von ${flow.stepCount}${flow.step?.short ? `: ${flow.step.short}` : ''}`;
}

export interface Etappe {
  name: string;
  /** Erster und letzter Index in `flow.steps`. */
  von: number;
  bis: number;
}

/** Fasst aufeinanderfolgende Schritte gleicher Etappe zusammen; ohne Etappen eine leere Liste. */
export function etappenAus(steps: Pick<FlowStep, 'etappe'>[]): Etappe[] {
  if (!steps.some((s) => s.etappe)) return [];
  const liste: Etappe[] = [];
  steps.forEach((s, i) => {
    const name = s.etappe ?? '';
    const letzte = liste[liste.length - 1];
    if (letzte && letzte.name === name) letzte.bis = i;
    else liste.push({ name, von: i, bis: i });
  });
  return liste;
}

/** Grund der Warnung vor dem Verlassen; während des Absendens keiner (FA-QA-02). */
export function verlassenGrundAus({
  submitting,
  ungesichert,
  saved,
}: {
  submitting: boolean;
  ungesichert: boolean;
  saved: boolean;
}): VerlassenGrund {
  if (submitting) return { dateien: false, ungespeichert: false };
  return { dateien: ungesichert, ungespeichert: !saved };
}

/** Zustand einer Pille in der Schrittliste. */
type PillenZustand = 'jetzt' | 'fertig' | 'offen';

/**
 * Schrittpille wie die Schrittpillen der Bausteine (F3, B1), hier bedienbar (Fusionsauftrag T6): der
 * aktuelle Schritt mit Zahlkreis, erledigte mit Haken, offene mit leiser Ziffer. Die Tippfläche von 44 px
 * trägt der Knopf darum, die Pille selbst ist 36 px hoch. Schrift 15 px (FA-QA-02).
 * Kennung B-67 (Register K-007). Motion-Paket M4: Ein Akzentring gleitet per `layoutId` von Pille zu Pille (`SM24_SPRINGS.glide`);
 * bei „ruhig“ springt er ohne Bewegung (MotionConfig).
 */
function Pille({
  zustand,
  n,
  marke,
  children,
}: {
  zustand: PillenZustand;
  n: number;
  /** Kennung der gleitenden Markierung; eine je Ablauf. */
  marke?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        'relative inline-flex h-9 items-center gap-2 rounded-knopf border pl-1 pr-3.5 text-small font-semibold leading-5 transition-colors duration-quick ease-standard',
        zustand === 'jetzt' && 'border-foreground bg-surface text-foreground',
        zustand === 'fertig' && 'border-border bg-surface text-foreground group-hover:border-foreground',
        zustand === 'offen' && 'border-border text-foreground-subtle',
      )}
    >
      {zustand === 'jetzt' ? (
        <Zahlkreis n={n} />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-caption font-semibold leading-none tabular-nums',
            zustand === 'fertig' ? 'bg-surface-muted text-foreground' : 'border border-border',
          )}
        >
          {zustand === 'fertig' ? <GlyphHaken size={14} /> : n}
        </span>
      )}
      {children}
      {zustand === 'jetzt' && marke ? (
        <m.span
          layoutId={marke}
          aria-hidden="true"
          transition={SM24_SPRINGS.glide}
          className="pointer-events-none absolute -inset-px rounded-knopf border-2 border-accent"
        />
      ) : null}
    </span>
  );
}

const zustandVon = (i: number, jetzt: number): PillenZustand => (i === jetzt ? 'jetzt' : i < jetzt ? 'fertig' : 'offen');

const ohneAbo = () => () => {};
const amAnfangOhneHistorie = () => true;

/**
 * Gemeinsamer Rahmen für alle mehrstufigen Abläufe:
 * Fortschrittsanzeige, Schrittüberschrift, Navigation und der Hinweis
 * auf den gespeicherten Zwischenstand.
 */
export function FlowShell<T extends object>({
  flow,
  title,
  submitLabel = 'Absenden',
  weiterLabel = 'Weiter',
  onSubmit,
  submitting = false,
  blockedHint,
  raster = 'voll',
  seite,
  summe,
  schutz,
  abschlussHinweis,
  vorschlag = null,
  eingebettet = false,
  ungesichert = false,
  mitDateien = false,
  children,
}: FlowShellProps<T>) {
  const hinweisId = useId();
  const bandId = useId();
  // Browser-Zurück, Neuladen und Schließen fragen nach, solange dabei etwas verloren ginge (FA-QA-02).
  // Die Frage nennt den Grund: gewählte Dateien oder ein Zwischenstand, der sich nicht speichern ließ.
  // Mit Schritten in der Historie (FA-QA-04B) braucht die Rückfrage ihren Wacheintrag nur am Anfang des
  // Ablaufs; weiter oben führt Zurück auf den vorigen Schritt. Vorwärts auf einen späteren Schritt fragt nicht.
  const historie = flow.historie;
  const amAnfang = useSyncExternalStore(
    historie?.abonnieren ?? ohneAbo,
    historie?.amAnfang ?? amAnfangOhneHistorie,
    amAnfangOhneHistorie,
  );
  useVerlassenWarnung(verlassenGrundAus({ submitting, ungesichert, saved: flow.saved }), {
    wache: !historie || amAnfang,
    imAblauf: historie?.istFolgeEintrag,
    // Ohne Wacheintrag weiter oben im Ablauf: fremde Vorwärts-Einträge abschneiden (sonst ginge Vorwärts
    // ohne Rückfrage hinaus).
    vorwaertsKappen: historie?.vorwaertsKappen,
  });
  // Browser-Vorwärts gilt nur, solange „Weiter“ frei wäre (`canContinue`, auch mit Dateien und Nachweisen).
  const weiterFreiFuerHistorie = flow.canContinue;
  useEffect(() => {
    historie?.setzeFreigabe(weiterFreiFuerHistorie);
  }, [historie, weiterFreiFuerHistorie]);
  const etappen = etappenAus(flow.steps);
  const etappeJetzt = etappen.findIndex((e) => flow.stepIndex >= e.von && flow.stepIndex <= e.bis);
  const etappe = etappeJetzt >= 0 ? etappen[etappeJetzt] : null;
  const weiterFrei = flow.canContinue || Boolean(vorschlag);
  const gesperrtHinweis = flow.canContinue ? '' : (vorschlag?.hinweis || blockedHint || GESPERRT_STANDARD);
  const percent = Math.round(flow.progress * 100);
  const summeNebenKnopf = Boolean(summe) && flow.isFirst;
  const mitSeite = raster === 'seite';

  // Schrittwechsel (B-11): Nur ein Wechsel über die eigenen Knöpfe bewegt sich, in seiner
  // Richtung. Das Wiederherstellen eines Zwischenstands und der erste Render stehen still.
  // Muster „Information aus vorigem Render“, ohne Ref und ohne Effekt.
  const [absicht, setAbsicht] = useState<'vor' | 'zurueck' | null>(null);
  const [wechsel, setWechsel] = useState<{ vorher: number; richtung: 'vor' | 'zurueck' | null }>({
    vorher: flow.stepIndex,
    richtung: null,
  });
  if (wechsel.vorher !== flow.stepIndex) {
    setWechsel({ vorher: flow.stepIndex, richtung: absicht });
    setAbsicht(null);
  }
  // Fokus nach dem Schrittwechsel (FA-QA-04E): Die Überschrift des neuen Schritts bekommt ihn, wenn der
  // Wechsel aus einer Bedienung kam. Sonst fiele er mit dem verschwundenen oder gesperrten Knopf auf die
  // Seite, und der nächste Tab begänne wieder in der Kopfzeile. Nicht beim ersten Render, nicht beim
  // Wiederherstellen eines Zwischenstands und nicht bei einem Sprung, den das Formular selbst ohne
  // Bedienung im Ablauf auslöst (etwa ein Plan aus einem Link beim Laden).
  // Als Bedienung zählt ein Auslösen im Ablauf (Klick, Enter, Leertaste) seit dem letzten Wechsel; auch ein
  // Sprung nach einem abgewarteten Absenden (Upload, Prüfung) folgt so dem Klick. Tippen und Pfeiltasten
  // (Feld ausfüllen, Option wählen) heben die Bedienung wieder auf: Ein späterer Sprung ohne Auslösen
  // nimmt dann niemandem den Fokus aus dem Feld. Randfall: Nach einem Mausklick auf eine Option ohne
  // weitere Eingabe gälte ein Sprung des Formulars noch als Bedienung (heute ruft kein Formular so einen auf).
  // Browser-Zurück und -Vorwärts gelten immer als Bedienung.
  // Die Seite rollt dabei nicht zusätzlich (`preventScroll`), das Rollen bleibt bei `zumSchrittScrollen`
  // (ab 768 px bei Abläufen weiter unten auf der Seite zur Überschrift, damit sie im Bild steht).
  // Wechsel ohne Fokus (Wiederherstellen beim Hydrieren, Sprung ohne Bedienung) sagt eine unsichtbare
  // Live-Region an, wie vorher die Zeile „Schritt x von y“; mit Fokus spricht nur die Überschrift.
  const titelRef = useRef<HTMLHeadingElement>(null);
  const ansageRef = useRef<HTMLParagraphElement>(null);
  const bedient = useRef(false);
  const fokusNr = flow.wechsel?.nr ?? 0;
  const fokusAusHistorie = flow.wechsel?.historie ?? false;
  const fokusErledigt = useRef(fokusNr);
  const angesagterSchritt = useRef(flow.stepIndex);
  const ansageText = `${fortschrittText(flow)}. ${flow.step?.title ?? ''}`;
  useEffect(() => {
    let fokussiert = false;
    if (fokusErledigt.current !== fokusNr) {
      fokusErledigt.current = fokusNr;
      const ausBedienung = fokusAusHistorie || bedient.current;
      bedient.current = false;
      // Rollen und Fokus nach dem Schrittwechsel (B-11a, A-077)
      const titelEl = titelRef.current;
      if (ausBedienung && titelEl) {
        titelEl.focus({ preventScroll: true });
        fokussiert = document.activeElement === titelEl;
      }
    }
    const ansage = ansageRef.current;
    if (fokussiert) {
      angesagterSchritt.current = flow.stepIndex;
      if (ansage) ansage.textContent = '';
    } else if (angesagterSchritt.current !== flow.stepIndex) {
      angesagterSchritt.current = flow.stepIndex;
      if (ansage) ansage.textContent = ansageText;
    }
  }, [fokusNr, fokusAusHistorie, flow.stepIndex, ansageText]);
  const merkeKlick = () => {
    bedient.current = true;
  };
  const merkeTaste = (e: { key: string }) => {
    bedient.current = e.key === 'Enter' || e.key === ' ';
  };

  const weiter = () => {
    setAbsicht('vor');
    if (!flow.canContinue && vorschlag) vorschlag.onWeiter();
    else flow.next();
  };
  const zurueck = () => {
    setAbsicht('zurueck');
    flow.back();
  };

  // Eine gleitende Markierung je Ablauf (Motion-Paket M4).
  const pillenMarke = `${useId()}-pille`;

  const schrittknopf = (s: FlowStep, i: number) => (
    <button
      type="button"
      onClick={() => {
        if (i > flow.stepIndex) return;
        if (i < flow.stepIndex) setAbsicht('zurueck');
        flow.goTo(s.id);
      }}
      disabled={i > flow.stepIndex}
      aria-current={i === flow.stepIndex ? 'step' : undefined}
      className={cn(
        'inline-flex min-h-touch items-center gap-1.5 text-small font-semibold transition-colors duration-quick ease-standard',
        i === flow.stepIndex && 'text-accent',
        i < flow.stepIndex && 'text-foreground-muted hover:text-accent',
        i > flow.stepIndex && 'cursor-default text-foreground-subtle',
      )}
    >
      {i < flow.stepIndex ? <GlyphHaken size={14} /> : <span aria-hidden className="size-3.5" />}
      {s.short}
    </button>
  );

  const etappenliste = (
    <ol className={mitSeite ? 'flex flex-col items-start gap-1' : 'mt-3 hidden flex-wrap gap-x-2 gap-y-1 md:flex'}>
      {etappen.map((e, n) => {
        const fertig = e.bis < flow.stepIndex;
        const jetzt = n === etappeJetzt;
        return (
          <li key={e.name}>
            <button
              type="button"
              onClick={() => {
                if (e.von > flow.stepIndex) return;
                setAbsicht('zurueck');
                flow.goTo(flow.steps[e.von].id);
              }}
              disabled={e.von > flow.stepIndex || jetzt}
              aria-current={jetzt ? 'step' : undefined}
              className="group inline-flex min-h-touch items-center disabled:cursor-default"
            >
              <Pille zustand={jetzt ? 'jetzt' : fertig ? 'fertig' : 'offen'} n={n + 1} marke={pillenMarke}>
                {e.name}
              </Pille>
            </button>
            {mitSeite && jetzt && e.bis > e.von && (
              <ol className="ml-8 mt-1 flex flex-col gap-0.5 border-l border-border pl-3">
                {flow.steps.slice(e.von, e.bis + 1).map((s, k) => (
                  <li key={s.id}>{schrittknopf(s, e.von + k)}</li>
                ))}
              </ol>
            )}
          </li>
        );
      })}
    </ol>
  );

  const schrittliste = etappen.length > 0 ? etappenliste : (
    <ol className={mitSeite ? 'flex flex-col items-start gap-1' : 'mt-3 hidden flex-wrap gap-x-2 gap-y-1 md:flex'}>
      {flow.steps.map((s, i) => (
        <li key={s.id}>
          <button
            type="button"
            onClick={() => {
              if (i > flow.stepIndex) return;
              if (i < flow.stepIndex) setAbsicht('zurueck');
              flow.goTo(s.id);
            }}
            disabled={i > flow.stepIndex}
            aria-current={i === flow.stepIndex ? 'step' : undefined}
            className="group inline-flex min-h-touch items-center disabled:cursor-default"
          >
            <Pille zustand={zustandVon(i, flow.stepIndex)} n={i + 1} marke={pillenMarke}>
              {s.short}
            </Pille>
          </button>
        </li>
      ))}
    </ol>
  );

  return (
    <div
      data-ablauf
      data-eingebettet={eingebettet ? 'ja' : undefined}
      className="sm24-ablauf relative pb-8"
      onClickCapture={merkeKlick}
      onKeyDownCapture={merkeTaste}
    >
      {schutz && <SchutzFelder schutz={schutz} />}
      {/* Ansage für Wechsel ohne Fokus (FA-QA-04E, Nachbesserung): leer beim Laden, nur für Vorlesegeräte. */}
      <p ref={ansageRef} className="sr-only" aria-live="polite" data-schritt-ansage />
      {/* Fortschritt: klebendes Band über die ganze Breite der Shell, auf allen Breiten gleich
          (eine Zeile „Schritt n von m · Name“, der Ablauftitel steht schon in der h1). Mit Etappen zählt
          das Band nur die Etappen; die Teilschritte zeigt die Liste daneben (E5-OPUS-05, ein Zähler). */}
      <div className="sticky top-header z-sticky -mx-rand border-b border-border bg-background px-rand py-3">
        <div className="flex items-baseline justify-between gap-3">
          {/* Lesbar groß (FA-QA-02: Hilfetexte nicht unter 14 px). Vorleseprogramme hören den Wechsel mit der
              Überschrift des neuen Schritts, die auf diese Zeile verweist: eine Ansage mit Titel und Schrittzahl
              statt zweier (FA-QA-04E; vorher sprach zusätzlich diese Zeile als Live-Region). */}
          <p id={bandId} className="min-w-0 truncate whitespace-nowrap text-small font-semibold tabular-nums text-foreground">
            {etappe ? (
              <>
                Schritt {etappeJetzt + 1} von {etappen.length} · {etappe.name}
              </>
            ) : (
              <>
                Schritt {flow.stepIndex + 1} von {flow.stepCount}
                {flow.step?.short && <span> · {flow.step.short}</span>}
              </>
            )}
          </p>
          {summe && (
            <p className="hidden shrink-0 items-baseline gap-2 md:flex">
              <span className="text-caption font-semibold text-foreground-muted">{summe.label}</span>
              <span
                key={summe.wert}
                className="sm24-wert-rollen text-body font-bold tabular-nums text-foreground"
              >
                {summe.wert}
              </span>
            </p>
          )}
        </div>

        <div
          className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-sunken"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Fortschritt ${title}: ${percent} Prozent`}
          aria-valuetext={`${fortschrittText(flow)}, ${percent} Prozent`}
        >
          {/* Flow-Fortschritt (B-10): scaleX statt width */}
          <div
            className="h-full origin-left rounded-full bg-accent transition-transform duration-slow ease-enter"
            style={{ transform: `scaleX(${Math.max(flow.progress, 0.04)})` }}
          />
        </div>
      </div>

      <div className={mitSeite ? 'lg:mt-6 lg:grid lg:grid-cols-12 lg:gap-gutter' : undefined}>
        <div className={mitSeite ? 'lg:col-span-8 lg:row-start-1' : undefined}>
          {/* Schrittliste ab Tablet unter dem Band; im Raster `seite` steht sie in der Seite. */}
          {!mitSeite && schrittliste}

          {/* Hinweis auf wiederhergestellten Stand */}
          {flow.restored && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-karte bg-surface-muted px-4 py-3">
              <p className="flex items-center gap-2 text-small text-foreground-muted">
                <GlyphSpeichern size={16} />
                Zuletzt gespeicherter Stand wiederhergestellt.
                {mitDateien && ' Ausgewählte Dateien und Fotos sind dabei nicht gespeichert; bitte wählen Sie sie erneut aus.'}
              </p>
              <div className="flex gap-2">
                <Button variant="ghost" size="md" onClick={flow.dismissRestored}>
                  Weitermachen
                </Button>
                <Button variant="outline" size="md" onClick={flow.reset}>
                  <GlyphZuruecksetzen size={14} />
                  Neu beginnen
                </Button>
              </div>
            </div>
          )}

          {/* Schritt: Überschrift, Hinweis und Inhalt wechseln gemeinsam (B-11). Mobil schneidet die
              Hülle das Einschieben um 8 px ab, damit randlose Leisten nicht seitlich scrollen
              (`clip` ist kein Scrollcontainer, `sticky` darin bleibt intakt). */}
          <div className="-mx-rand overflow-x-clip px-rand md:mx-0 md:overflow-x-visible md:px-0">
            <div
              key={flow.step?.id}
              className={cn(
                'mt-6',
                mitSeite && 'lg:mt-0',
                wechsel.richtung === 'vor' && 'sm24-schritt-vor',
                wechsel.richtung === 'zurueck' && 'sm24-schritt-zurueck',
              )}
            >
              {/* Ziel des Scrollens nach „Weiter“ am Smartphone (`zumSchrittScrollen`, I-08). Den Platz
                  für Kopf und Band hält `scroll-padding-top` von `html:has(.sm24-ablauf)` frei; ein
                  `scroll-margin` käme dazu und schöbe die Überschrift doppelt so weit nach unten. */}
              {/* Fokusziel nach dem Schrittwechsel (FA-QA-04E): `tabIndex={-1}` nimmt sie nicht in die Tab-Folge auf;
                  der Ring erscheint nur bei Tastaturbedienung (`:focus-visible`). */}
              <h2
                ref={titelRef}
                data-schritt-titel
                tabIndex={-1}
                aria-describedby={bandId}
                className="text-title font-bold text-foreground"
              >
                {flow.step?.title}
              </h2>
              {flow.step?.hint && (
                <p className="mt-2 max-w-measure text-body text-foreground-muted">{flow.step.hint}</p>
              )}
              <div className="mt-6">{children}</div>
              {flow.isLast && abschlussHinweis && <div className="mt-6">{abschlussHinweis}</div>}
            </div>
          </div>

          {/* Navigation – am Smartphone fest am unteren Rand, ab Tablet eine Zeile: Zurück links,
              Weiter rechtsbündig in Inhaltsbreite. */}
          <div
            className={cn(
              // Eingebettet steht die Leiste auch am Smartphone am Ende des Schritts: Die Aktionsleiste
              // der Seite mit „Anrufen“ bleibt sichtbar, nichts überdeckt sich.
              eingebettet
                ? 'sm24-ablauf-leiste mt-8 pb-4'
                : 'sm24-ablauf-leiste fixed inset-x-0 bottom-0 z-sticky border-t border-border bg-surface p-4',
              'md:static md:mt-8 md:border-0 md:bg-transparent md:p-0 md:pb-4',
            )}
          >
            {/* Der gesperrte Knopf sagt, was fehlt (FA-QA-02): Hinweis des Formulars oder ein allgemeiner, mit dem Knopf verknüpft. */}
            {gesperrtHinweis && (
              <p id={hinweisId} data-gesperrt-hinweis className="mb-2 text-center text-small text-foreground-muted md:text-right">
                {gesperrtHinweis}
              </p>
            )}
            {/* Mobil steht die laufende Summe links neben „Weiter“, wie in der Leiste des Warenkorbs. Mit „Zurück“
                reicht der Platz dafür nicht (der Knopf läge auf dem Betrag): Dann bekommt sie eine eigene Zeile. */}
            {summe && !summeNebenKnopf && (
              <p className="mb-2 flex items-baseline justify-between gap-3 md:hidden">
                <span className="text-caption font-semibold text-foreground-muted">{summe.label}</span>
                <span key={summe.wert} className="sm24-wert-rollen text-lead font-bold tabular-nums text-foreground">
                  {summe.wert}
                </span>
              </p>
            )}
            <div className="mx-auto flex max-w-shell items-center gap-3 md:mx-0">
              {summe && summeNebenKnopf && (
                <p className="mr-auto flex min-w-0 flex-col md:hidden">
                  <span className="text-caption font-semibold text-foreground-muted">{summe.label}</span>
                  <span
                    key={summe.wert}
                    className="sm24-wert-rollen text-lead font-bold tabular-nums text-foreground"
                  >
                    {summe.wert}
                  </span>
                </p>
              )}

              {/* Auf Schritt 1 gibt es kein Zurück; der Name steht auf allen Breiten sichtbar (A-025). */}
              {!flow.isFirst && (
                <Button variant="outline" size="lg" onClick={zurueck}>
                  <GlyphPfeilLinks size={18} />
                  <span>Zurück</span>
                </Button>
              )}

              {flow.isLast ? (
                <Button
                  size="lg"
                  fullWidth={!summeNebenKnopf}
                  className="md:ml-auto md:w-auto"
                  onClick={onSubmit}
                  disabled={!flow.canContinue}
                  aria-describedby={gesperrtHinweis ? hinweisId : undefined}
                  loading={submitting}
                >
                  {submitLabel}
                </Button>
              ) : (
                <Button
                  size="lg"
                  fullWidth={!summeNebenKnopf}
                  className="md:ml-auto md:w-auto"
                  onClick={weiter}
                  disabled={!weiterFrei}
                  aria-describedby={gesperrtHinweis ? hinweisId : undefined}
                >
                  {weiterLabel}
                  <GlyphPfeilRechts size={18} />
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Klebende Seite (Raster `seite`, ab 1024 px): Schrittliste senkrecht, darunter der Zusatz.
            Darunter entfällt die Schrittliste (das Band nennt den Schritt), der Zusatz folgt dem Schritt. */}
        {mitSeite && (
          <div className={cn('lg:sticky lg:top-36 lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:self-start', seite ? 'mt-10 lg:mt-0' : 'hidden lg:block')}>
            <div className="hidden lg:block">{schrittliste}</div>
            {/* Unter 1024 px steht der Zusatz nach dem Schritt (E5-PROBENUTZER-01: Link und PDF waren mobil unsichtbar). */}
            {seite && <div className="lg:mt-6">{seite}</div>}
          </div>
        )}
      </div>
    </div>
  );
}
