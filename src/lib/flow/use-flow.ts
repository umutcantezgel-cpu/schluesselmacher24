'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { scrollVerhalten } from '@/lib/bewegung';
import {
  removeStoredValue,
  useStoredValue,
  writeStoredValue,
} from '@/lib/client-state';

import { SchrittHistorie, browserFenster } from './schritt-historie';
import { useSchrittMessung } from './schritt-messung';

export interface FlowStep {
  /** Stabile Kennung des Schrittes. */
  id: string;
  /** Überschrift im Schritt. */
  title: string;
  /** Kurze Erläuterung unter der Überschrift. */
  hint?: string;
  /** Kurzform für die Fortschrittsanzeige. */
  short: string;
  /**
   * Etappe aus Sicht der Kundschaft (A-025), etwa „Fotos hochladen“. Folgen mehrere Schritte mit
   * derselben Etappe aufeinander, zeigt der Rahmen „Schritt e von E · Etappe“ statt der Schrittzahl.
   */
  etappe?: string;
}

export interface UseFlowOptions<T> {
  /** Eindeutige Kennung, unter der zwischengespeichert wird. */
  id: string;
  steps: FlowStep[];
  initial: T;
  /** Erhöhen, sobald sich die Datenstruktur ändert — alte Stände verfallen. */
  version?: number;
  /** Prüft, ob der aktuelle Schritt vollständig ist. */
  validate?: (data: T, stepId: string) => boolean;
  /** Blendet Schritte aus, die im konkreten Fall nicht nötig sind. */
  isStepRelevant?: (data: T, stepId: string) => boolean;
  /**
   * Wird bei „Neu beginnen“ aufgerufen. Zustand, der nicht im Ablauf liegt —
   * etwa ausgewählte Dateien — gehört hier zurückgesetzt.
   */
  onReset?: () => void;
}

export interface FlowState<T> {
  data: T;
  update: (patch: Partial<T>) => void;
  set: <K extends keyof T>(key: K, value: T[K]) => void;
  steps: FlowStep[];
  step: FlowStep;
  stepIndex: number;
  stepCount: number;
  /** Fortschritt von 0 bis 1. */
  progress: number;
  next: () => void;
  back: () => void;
  goTo: (stepId: string) => void;
  /** Daten ändern und in einem Zug zu einem Schritt springen. */
  updateAndGoTo: (patch: Partial<T>, target: string) => void;
  isFirst: boolean;
  isLast: boolean;
  canContinue: boolean;
  reset: () => void;
  /** Wurde ein gespeicherter Zwischenstand geladen? */
  restored: boolean;
  dismissRestored: () => void;
  /** Ob der Zwischenstand gespeichert werden konnte. */
  saved: boolean;
  /**
   * Schritte in der Browser-Historie (FA-QA-04B). Die FlowShell meldet darüber ihre Freigabe für „Weiter“
   * und richtet die Rückfrage vor dem Verlassen nur am Anfang des Ablaufs mit Wacheintrag ein.
   */
  historie?: SchrittHistorie;
  /**
   * Zähler der Schrittwechsel aus einer Bedienung (FA-QA-04E): Sprung über `goTo`, `next`, `back`,
   * `updateAndGoTo`, Browser-Zurück und -Vorwärts sowie „Neu beginnen“. Das Laden, das Wiederherstellen
   * eines Zwischenstands und ein gleichbleibender Schritt zählen nicht. `historie` sagt, ob der letzte
   * Wechsel aus der Browser-Historie kam (dort immer eine Bedienung). Die FlowShell setzt danach den
   * Fokus auf die Überschrift des neuen Schritts.
   */
  wechsel?: { nr: number; historie: boolean };
}

const STORAGE_PREFIX = 'sm24:flow:';

interface Snapshot<T> {
  version: number;
  data: T;
  stepId: string;
}

/**
 * Ob der Hinweis „Zwischenstand geladen“ gilt: nur solange die Anzeige aus dem
 * gespeicherten Stand kommt. Nach der ersten eigenen Eingabe steht der Stand
 * zwar auch im Speicher, ist dann aber kein geladener mehr.
 */
export function zeigtGeladenenStand(gespeichert: boolean, eigeneEingabe: boolean, verworfen: boolean): boolean {
  return gespeichert && !eigeneEingabe && !verworfen;
}

/** Smartphone-Breite: unter 768 px (ab dort gilt Tailwinds `md`). */
const SCHMAL = '(max-width: 767px)';

/**
 * Bringt nach einem Schrittwechsel den neuen Schritt ins Bild (I-08).
 *
 * Am Smartphone geht es zur Schrittüberschrift (`data-schritt-titel` in der FlowShell):
 * Mit `top: 0` läge sie unter dem Seitenkopf weit unten, sichtbar wären nur zwei, drei
 * Optionen. Den Abstand unter Kopf und Fortschrittsband gibt `scroll-padding-top` in
 * `globals.css` vor. Ab 768 px, ohne `matchMedia` oder ohne Überschrift wie bisher an
 * den Seitenanfang.
 *
 * Ausnahme ab 768 px (FA-QA-04E, Nachbesserung): Steht der Ablauf so weit unten auf der Seite, dass die
 * Überschrift am Seitenanfang nicht im Bild wäre (eingebettete Formulare wie Kontakt, Beratung), geht es
 * wie am Smartphone zur Überschrift. Sonst läge die fokussierte Überschrift außerhalb des Bildes, und
 * Tastaturkunden sähen weder sie noch den Fokusring. Gemessen wird an der Überschrift vor dem Wechsel;
 * ihre Lage im Dokument ändert sich mit dem Schritt nicht. Abläufe oben auf der Seite rollen wie bisher.
 * Die Art der Bewegung bleibt `scrollVerhalten()` („Bewegung: ruhig“ springt).
 */
export function zumSchrittScrollen(): void {
  if (typeof window === 'undefined') return;
  const behavior = scrollVerhalten();
  const schmal = typeof window.matchMedia === 'function' && window.matchMedia(SCHMAL).matches;
  if (!schmal) {
    const titel = typeof document === 'undefined' ? null : document.querySelector<HTMLElement>('[data-schritt-titel]');
    const untenAmSeitenanfang = titel ? titel.getBoundingClientRect().bottom + (window.scrollY ?? 0) : 0;
    if (!titel || untenAmSeitenanfang <= (window.innerHeight ?? Infinity)) {
      window.scrollTo({ top: 0, behavior });
      return;
    }
  }
  // Erst nach dem Rendern steht die Überschrift des neuen Schrittes im Dokument.
  window.requestAnimationFrame(() => {
    const titel = document.querySelector<HTMLElement>('[data-schritt-titel]');
    if (titel) titel.scrollIntoView({ block: 'start', behavior });
    else window.scrollTo({ top: 0, behavior });
  });
}

/**
 * Zustand für mehrstufige Formulare und Konfiguratoren.
 *
 * Der Zwischenstand wird im Browser gespeichert, damit ein langer
 * Konfigurator nicht verloren geht. Gespeichert werden nur die eingegebenen
 * Angaben, keine Dateien.
 *
 * Gelesen wird über `useSyncExternalStore`: auf dem Server gibt es keinen
 * Zwischenstand, im Browser übernimmt React den gespeicherten Stand beim
 * Hydrieren. Geschrieben wird direkt in den Bedienschritten, nicht in einem
 * Effekt — dadurch gibt es keine Folgerenderdurchläufe.
 */
export function useFlow<T extends object>(options: UseFlowOptions<T>): FlowState<T> {
  const { id, steps, initial, version = 1, validate, isStepRelevant, onReset } = options;
  const storageKey = `${STORAGE_PREFIX}${id}`;

  const raw = useStoredValue(storageKey);
  const [local, setLocal] = useState<Snapshot<T> | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [saved, setSaved] = useState(true);
  // Schrittwechsel aus einer Bedienung (FA-QA-04E); der Startwert 0 gilt auch für das Wiederherstellen.
  const [wechsel, setWechsel] = useState({ nr: 0, historie: false });
  // Ein Exemplar je Ablauf, über alle Renderdurchläufe stabil (useState statt useMemo: einen Memo-Cache darf
  // React verwerfen, dann gingen Pfad und laufender Sprung verloren). Neue Kennung, neues Exemplar.
  // Ohne Fenster (Vorabrendern) tut es nichts.
  const [historieZelle, setHistorieZelle] = useState(() => new SchrittHistorie(id, browserFenster));
  let historie = historieZelle;
  if (historie.id !== id) {
    historie = new SchrittHistorie(id, browserFenster);
    setHistorieZelle(historie);
  }

  // Gespeicherter Stand, sofern er zur aktuellen Datenstruktur passt.
  const stored = useMemo<Snapshot<T> | null>(() => {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as Snapshot<T>;
      if (parsed.version !== version || !parsed.data) return null;
      if (!steps.some((s) => s.id === parsed.stepId)) return null;
      return parsed;
    } catch {
      return null;
    }
  }, [raw, version, steps]);

  // Eigene Eingaben haben Vorrang; sonst gilt der gespeicherte Stand,
  // sonst der Startwert.
  const current = useMemo<Snapshot<T>>(() => {
    if (local) return local;
    if (stored) {
      return { version, data: { ...initial, ...stored.data }, stepId: stored.stepId };
    }
    return { version, data: initial, stepId: steps[0]?.id ?? '' };
  }, [local, stored, initial, steps, version]);

  const persist = useCallback(
    (snapshot: Snapshot<T>) => {
      setLocal(snapshot);
      setSaved(writeStoredValue(storageKey, JSON.stringify(snapshot)));
    },
    [storageKey],
  );

  const update = useCallback(
    (patch: Partial<T>) => {
      persist({ ...current, data: { ...current.data, ...patch } });
    },
    [current, persist],
  );

  const set = useCallback(
    <K extends keyof T>(key: K, value: T[K]) => {
      persist({ ...current, data: { ...current.data, [key]: value } });
    },
    [current, persist],
  );

  const relevantSteps = useMemo(
    () => (isStepRelevant ? steps.filter((s) => isStepRelevant(current.data, s.id)) : steps),
    [steps, current.data, isStepRelevant],
  );

  const stepIndex = Math.max(
    0,
    relevantSteps.findIndex((s) => s.id === current.stepId),
  );
  const step = relevantSteps[stepIndex] ?? relevantSteps[0] ?? steps[0];

  // Schritte und Abbrüche für die Statistik, nur nach Einwilligung (REQ-57).
  useSchrittMessung(storageKey, { ablauf: id, schritt: step?.id ?? '', nummer: stepIndex + 1, anzahl: relevantSteps.length });

  // Stand für den popstate-Hörer; nach jedem Rendern aktuell (siehe unten).
  const lage = useRef({ current, step, relevantSteps, validate, persist });

  /**
   * Schrittwechsel mit der Browser-Historie (FA-QA-04B): Nach vorn legt einen Eintrag an. Zurück geht über
   * die Historie auf den nächsten Eintrag mit dem Zielschritt; der Wechsel folgt dann mit dem popstate,
   * damit der eigene Zurück-Knopf, die Schrittlinks und Browser-Zurück dieselben Einträge nutzen. Gibt es
   * keinen solchen Eintrag (etwa nach einem Neuladen), wechselt der Ablauf direkt.
   */
  const wechseln = useCallback(
    (target: string, patch?: Partial<T>) => {
      if (!steps.some((s) => s.id === target)) return;
      // Ein Sprung läuft noch: kein zweiter (doppelter Klick, kein Sprung um zwei Schritte).
      if (historie.unterwegs()) return;
      const von = step?.id ?? current.stepId;
      const richtung = steps.findIndex((s) => s.id === target) - steps.findIndex((s) => s.id === von);
      const data = patch ? { ...current.data, ...patch } : current.data;
      if (richtung < 0 && historie.zurueck(target)) {
        if (patch) {
          // Die Änderung gilt sofort, auch wenn das popstate vor dem nächsten Rendern ankommt.
          const geaendert = { ...current, data };
          persist(geaendert);
          lage.current = { ...lage.current, current: geaendert };
        }
        return;
      }
      persist({ ...current, data, stepId: target });
      if (target !== von) setWechsel((w) => ({ nr: w.nr + 1, historie: false }));
      if (richtung > 0) historie.vor(von, target);
      zumSchrittScrollen();
    },
    [steps, step, current, persist, historie],
  );

  const goTo = useCallback((target: string) => wechseln(target), [wechseln]);

  /** Daten ändern und in einem Zug zu einem Schritt springen (sonst überschriebe der Sprung die Änderung). */
  const updateAndGoTo = useCallback((patch: Partial<T>, target: string) => wechseln(target, patch), [wechseln]);

  const next = useCallback(() => {
    const at = relevantSteps.findIndex((s) => s.id === step?.id);
    const target = relevantSteps[at + 1];
    if (target) goTo(target.id);
  }, [relevantSteps, step, goTo]);

  const back = useCallback(() => {
    const at = relevantSteps.findIndex((s) => s.id === step?.id);
    const target = relevantSteps[at - 1];
    if (target) goTo(target.id);
  }, [relevantSteps, step, goTo]);

  // Der aktuelle Eintrag der Historie zeigt den angezeigten Schritt (nach Laden, Neuladen, Wiederherstellen,
  // „Neu beginnen“). Schreibt nur bei Abweichung, nie einen neuen Eintrag.
  const gezeigt = step?.id ?? '';
  useEffect(() => {
    historie.abgleichen(gezeigt);
  });

  // Browser- und Android-Zurück und -Vorwärts: auf den Schritt des Eintrags, vorwärts nie an einem
  // gesperrten Schritt vorbei (`validate` und die Freigabe der FlowShell).
  useEffect(() => {
    lage.current = { current, step, relevantSteps, validate, persist };
  });
  useEffect(() => {
    const fenster = browserFenster();
    if (!fenster) return;
    const alle = steps.map((s) => s.id);
    const beiPopstate = (event: { state: unknown }) => {
      const l = lage.current;
      const aktuell = l.step?.id ?? '';
      const schritt = historie.beiPopstate(event.state, {
        aktuell,
        alle,
        relevant: l.relevantSteps.map((s) => s.id),
        gueltig: l.validate ? l.validate(l.current.data, aktuell) : true,
      });
      if (schritt && schritt !== aktuell) {
        l.persist({ ...l.current, stepId: schritt });
        setWechsel((w) => ({ nr: w.nr + 1, historie: true }));
        // Nach dem Bild: Der Browser stellt beim Zurück die Rollposition des Eintrags erst nach dem popstate
        // wieder her (gemessen in Chromium, FA-QA-04E Nachbesserung); sonst überschriebe er das Rollen, und
        // die fokussierte Überschrift läge außerhalb des Bildes.
        if (typeof window.requestAnimationFrame === 'function') window.requestAnimationFrame(() => zumSchrittScrollen());
        else zumSchrittScrollen();
      }
    };
    fenster.addEventListener('popstate', beiPopstate);
    return () => fenster.removeEventListener('popstate', beiPopstate);
  }, [historie, steps]);

  const reset = useCallback(() => {
    removeStoredValue(storageKey);
    const leer: Snapshot<T> = { version, data: initial, stepId: steps[0]?.id ?? '' };
    setLocal(leer);
    // Der Stand für den popstate-Hörer gilt sofort: Der Sprung unten darf den alten Stand nicht zurückholen.
    lage.current = { ...lage.current, current: leer, step: steps[0] ?? lage.current.step };
    setDismissed(true);
    // Der Knopf „Neu beginnen“ verschwindet mit dem Hinweis: Der Fokus geht auf die Überschrift von Schritt 1.
    setWechsel((w) => ({ nr: w.nr + 1, historie: false }));
    // Die Historie geht auf den ersten eigenen Eintrag zurück, statt den aktuellen umzuschreiben: Danach
    // verlässt Zurück das Formular wie im ersten Schritt (auch bei „Zusammenstellung verwerfen“ mitten im
    // Ablauf, FA-QA-04B).
    historie.neuBeginnen();
    onReset?.();
  }, [initial, steps, storageKey, version, onReset, historie]);

  return {
    data: current.data,
    update,
    set,
    steps: relevantSteps,
    step,
    stepIndex,
    stepCount: relevantSteps.length,
    progress: relevantSteps.length > 1 ? stepIndex / (relevantSteps.length - 1) : 1,
    next,
    back,
    goTo,
    updateAndGoTo,
    isFirst: stepIndex === 0,
    isLast: stepIndex === relevantSteps.length - 1,
    canContinue: validate ? validate(current.data, step?.id ?? '') : true,
    reset,
    restored: zeigtGeladenenStand(Boolean(stored), local !== null, dismissed),
    dismissRestored: () => setDismissed(true),
    saved,
    historie,
    wechsel,
  };
}

/** Entfernt einen gespeicherten Zwischenstand, z. B. nach dem Absenden. */
export function clearFlow(id: string) {
  removeStoredValue(`${STORAGE_PREFIX}${id}`);
}
