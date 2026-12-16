'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';

import { Field } from '@/components/forms/field';
import { TextArea } from '@/components/forms/controls';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { kartenAusJson, WISSEN_ADRESSE, type Karte } from '@/lib/berater/karten';
import { modellPruefen, modellVollstaendig, WEBLLM_CACHES } from '@/lib/berater/integritaet';
import { MODELL, modellFuerGeraet, webLlmEintrag } from '@/lib/berater/modelle';
import { aufbereiten } from '@/lib/berater/antwort';
import { FRAGE_MAX, frageSaeubern, nachrichtenBauen } from '@/lib/berater/prompt';
import { smalltalk } from '@/lib/berater/smalltalk';
import { indexBauen, suchanfrage, suchen, type Suchindex } from '@/lib/berater/suche';
import { scrollVerhalten } from '@/lib/bewegung';
import { Antworten, type Wechsel } from './antworten';
import { useEinbettung } from './einbettung';

/* ==========================================================================
   Berater (A-125): Fragen und Antworten nur auf dem Gerät.

   Stufe 0: Jede Frage bekommt sofort die passenden Karten aus dem Gedächtnis, ohne Modell und ohne Netz. Das
   Gedächtnis lädt die Seite einmal von /ki-berater/wissen (A-141); eine Frage im Fragment `#frage=` (etwa aus der
   Suche ohne Treffer) stellt der Berater gleich danach. Das Fragment verlässt den Browser nicht.
   KI-Antwort: erst nach ausdrücklicher Einwilligung lädt der Browser ein Sprachmodell (WebLLM, WebGPU) in
   einen eigenen Worker. Es bekommt Kern, Quellen und die letzten Wechsel und antwortet frei im Gespräch (A-167).
   Sichtbar wird nur, was Humanizer und Quellenprüfung durchlaufen hat (`antwort.ts`), Satz für Satz schon
   während des Schreibens. Fragen und Antworten gehen an keinen Server, auch nicht an uns, und werden nicht
   gespeichert: Mit dem Schließen der Seite ist das Gespräch weg.
   A-179: ein kleines Modell (LFM2.5, `modelle.ts`), das frei und mit eigenem Ton antwortet, ohne Quellen zu nennen.
   Begrüßung, Dank, Befinden, Abschied und die Frage nach Mensch oder Maschine beantwortet der Berater immer selbst
   (`smalltalk.ts`). Liegt das Modell schon auf dem Gerät, startet die erste Frage die KI ohne weiteren Klick.
   ========================================================================== */

type Phase = 'aus' | 'kein-webgpu' | 'einwilligung' | 'laedt' | 'prueft' | 'bereit' | 'fehler';


/** Frage, die auf den Start der KI wartet (Modell liegt schon auf dem Gerät, A-179). */
interface Wartend {
  id: number;
  text: string;
  quellen: Karte[];
  frueher: Wechsel[];
}

interface Motor {
  chat: {
    completions: {
      create(anfrage: {
        messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
        stream: true;
        temperature: number;
        top_p: number;
        repetition_penalty: number;
        max_tokens: number;
      }): Promise<AsyncIterable<{ choices: Array<{ delta?: { content?: string | null } }> }>>;
    };
  };
  interruptGenerate(): void;
  unload(): Promise<void>;
}

interface GpuAdapter {
  features: { has(name: string): boolean };
}
interface GpuNavigator {
  gpu?: { requestAdapter(optionen?: { powerPreference?: string }): Promise<GpuAdapter | null> };
}

const BEISPIELE = [
  'Welche Zylindergröße brauche ich?',
  'Was kostet der BKS PZ88 in 31/40?',
  'Was ist eine Sicherungskarte?',
  'Welche Unterlagen brauche ich für einen Autoschlüssel?',
  'Was regelt die DIN EN 1125?',
  'Wie bekomme ich einen Schlüssel nach Code?',
];

/**
 * Frage aus der Adresse (`/ki-berater#frage=…`), etwa aus der Suche ohne Treffer. Sie steht im Fragment, das der
 * Browser nie an den Server schickt, und wird danach aus der Adresse entfernt (Verlauf, Lesezeichen, Teilen).
 */
function frageAusAdresse(): string {
  try {
    const frage = frageSaeubern(new URLSearchParams(window.location.hash.slice(1)).get('frage') ?? '');
    if (window.location.hash) {
      // Wie in der Next-Anleitung „Native History API“: mit null, damit der Router die Adresse übernimmt.
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    return frage;
  } catch {
    return '';
  }
}

function mbText(mb: number): string {
  return mb >= 1000 ? `${(mb / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 })} GB` : `${mb} MB`;
}

export function Berater({ wortlaut, eingebettet = false }: { wortlaut: string[]; eingebettet?: boolean }) {
  const [karten, setKarten] = useState<Karte[] | null>(null);
  const [wissenFehler, setWissenFehler] = useState(false);
  const [ladeVersuch, setLadeVersuch] = useState(0);
  const index = useMemo(() => (karten ? indexBauen(karten) : null), [karten]);
  const kern = useMemo(() => (karten ?? []).filter((k) => k.stufe === 1), [karten]);
  const [frage, setFrage] = useState('');
  const [verlauf, setVerlauf] = useState<Wechsel[]>([]);
  const [phase, setPhase] = useState<Phase>('aus');
  const [kannF16, setKannF16] = useState(true);
  const [aufGeraet, setAufGeraet] = useState(false);
  const [fortschritt, setFortschritt] = useState<{ anteil: number; text: string }>({ anteil: 0, text: '' });
  const [fehler, setFehler] = useState('');
  const motor = useRef<Motor | null>(null);
  const worker = useRef<Worker | null>(null);
  const laufend = useRef(false);
  const abbrechen = useRef(false);
  const vorgabeGestellt = useRef(false);
  const naechsteId = useRef(1);
  const wartend = useRef<Wartend | null>(null);
  const ende = useRef<HTMLDivElement>(null);
  // Fokus zurück ins Eingabefeld, wenn der bediente Knopf verschwindet (WCAG 2.4.3).
  const eingabe = useRef<HTMLTextAreaElement>(null);
  const wurzel = useRef<HTMLDivElement>(null);
  const kiFeld = useRef<HTMLHeadingElement>(null);
  useEinbettung(wurzel, eingebettet);

  const modellId = modellFuerGeraet(kannF16);

  useEffect(() => {
    let aktiv = true;
    void modellVollstaendig(modellId).then((ja) => {
      if (aktiv) setAufGeraet(ja);
    });
    return () => {
      aktiv = false;
    };
  }, [modellId]);

  // Gedächtnis laden (A-141). Eine Frage aus der Adresse wird gestellt, sobald die Karten da sind.
  useEffect(() => {
    let aktiv = true;
    fetch(WISSEN_ADRESSE, { headers: { Accept: 'application/json' } })
      .then((antwort) => {
        if (!antwort.ok) throw new Error(`Status ${antwort.status}`);
        return antwort.json() as Promise<unknown>;
      })
      .then((daten) => {
        if (!aktiv) return;
        const liste = kartenAusJson(daten);
        setKarten(liste);
        const vorgabe = frageAusAdresse();
        if (vorgabe && !vorgabeGestellt.current) {
          // Beim Laden ist noch kein Modell bereit: nur die Karten, wie bei jeder Frage ohne KI.
          vorgabeGestellt.current = true;
          const treffer = suchen(indexBauen(liste), vorgabe, 3).map((t) => t.karte);
          setVerlauf((v) => [...v, { id: naechsteId.current++, frage: vorgabe, karten: treffer }]);
        }
      })
      .catch(() => {
        if (aktiv) setWissenFehler(true);
      });
    return () => {
      aktiv = false;
    };
  }, [ladeVersuch]);

  // Beim Verlassen der Seite Worker beenden: gibt Grafikspeicher frei.
  useEffect(
    () => () => {
      worker.current?.terminate();
      worker.current = null;
      motor.current = null;
    },
    [],
  );

  const kiAntworten = useCallback(
    async (id: number, text: string, quellen: Karte[], frueher: Wechsel[]) => {
      const m = motor.current;
      if (!m) return;
      laufend.current = true;
      abbrechen.current = false;
      const setzeKi = (ki: Wechsel['ki']) => setVerlauf((v) => v.map((w) => (w.id === id ? { ...w, ki } : w)));
      setzeKi({ status: 'laeuft', text: '', quellen });
      try {
        const bisher = frueher
          .filter((w) => w.ki?.status === 'fertig')
          .map((w) => ({ frage: w.frage, antwort: w.ki?.text ?? '' }));
        const nachrichten = nachrichtenBauen(kern, quellen, bisher, text);
        // Werte wie auf dem Prüfstand A-179 für LFM2.5: warm, aber nah am Wissen; leichte Strafe gegen Wiederholung.
        const strom = await m.chat.completions.create({
          messages: nachrichten,
          stream: true,
          temperature: 0.4,
          top_p: 0.9,
          repetition_penalty: 1.05,
          max_tokens: 400,
        });
        // Je Karte ein Beleg: Zahlen eines Satzes müssen in derselben Karte stehen.
        const belege = [...kern.map((k) => k.text), ...quellen.map((k) => `${k.titel}\n${k.text}`)];
        // Keine Quellennummern im Text (A-179): Der Humanizer entfernt jede Nummer, die Prüfung bleibt je Satz.
        const optionen = { wortlaut, quellen: 0 };
        let roh = '';
        let gezeigt = '';
        for await (const teil of strom) {
          roh += teil.choices[0]?.delta?.content ?? '';
          // Nur fertige Sätze, und nur solche, die die Prüfung bestehen; der Rest wartet.
          const zwischen = aufbereiten(roh, belege, { ...optionen, fertig: false }).text;
          if (zwischen !== gezeigt) {
            gezeigt = zwischen;
            setzeKi({ status: 'laeuft', text: zwischen, quellen });
          }
        }
        const geprueft = aufbereiten(roh, belege, { ...optionen, fertig: true });
        setzeKi({
          status: geprueft.text ? 'fertig' : 'leer',
          text: geprueft.text,
          quellen,
          abgebrochen: abbrechen.current,
        });
      } catch {
        setzeKi({ status: 'fehler', text: '', quellen, abgebrochen: abbrechen.current });
      } finally {
        laufend.current = false;
      }
    },
    [kern, wortlaut],
  );

  /** Frage stellen: Karten sofort, KI-Antwort dazu, wenn das Modell bereit ist. */
  function stellen(text: string, suchindex: Suchindex) {
    if (!text) return;
    const scrollen = () => requestAnimationFrame(() => ende.current?.scrollIntoView({ behavior: scrollVerhalten(), block: 'nearest' }));
    const kurz = smalltalk(text, phase === 'bereit');
    if (kurz) {
      setVerlauf((v) => [...v, { id: naechsteId.current++, frage: text, karten: [], antwort: kurz.antwort }]);
      setFrage('');
      scrollen();
      return;
    }
    // Kurze Nachfragen („Und was kostet das?“) suchen mit der vorigen Frage (A-167).
    const treffer = suchen(suchindex, suchanfrage(text, verlauf.at(-1)?.frage), 3).map((t) => t.karte);
    const id = naechsteId.current++;
    const frueher = verlauf;
    // Läuft noch eine KI-Antwort oder wartet eine Frage auf den Start der KI, bekommt die neue Frage ihre Karten
    // sofort und den Hinweis dazu, nur keine zweite KI-Antwort.
    const ohneKi = (phase === 'bereit' && laufend.current) || Boolean(wartend.current);
    // Modell schon auf dem Gerät, KI noch aus: Die Frage startet sie und wartet auf ihre Antwort (A-179).
    const starten = phase === 'aus' && aufGeraet && !wartend.current;
    setVerlauf((v) => [
      ...v,
      { id, frage: text, karten: treffer, ohneKi, ...(starten ? { ki: { status: 'laeuft' as const, text: '', quellen: treffer } } : {}) },
    ]);
    setFrage('');
    if (phase === 'bereit' && !ohneKi) void kiAntworten(id, text, treffer, frueher);
    if (starten) {
      wartend.current = { id, text, quellen: treffer, frueher };
      void direktStarten();
    }
    // Sanft nur bei „Bewegung an“; bei ruhiger Darstellung springt die Seite (A-165, bewegung.ts).
    scrollen();
  }

  /** Die wartende Frage bekommt ihre KI-Antwort, sobald das Modell bereit ist; sonst fällt der Platzhalter weg. */
  useEffect(() => {
    const w = wartend.current;
    if (!w || phase === 'aus' || phase === 'laedt' || phase === 'prueft') return;
    wartend.current = null;
    if (phase === 'bereit') void kiAntworten(w.id, w.text, w.quellen, w.frueher);
    else setVerlauf((v) => v.map((x) => (x.id === w.id ? { ...x, ki: undefined } : x)));
  }, [phase, kiAntworten]);

  /**
   * Startet die KI ohne Einwilligungsdialog, aber nur, wenn genau das Modell für dieses Gerät vollständig im
   * Browser liegt (A-179): Dann lädt nichts aus dem Netz, und die Einwilligung von damals gilt weiter.
   */
  async function direktStarten() {
    const nav = navigator as Navigator & GpuNavigator;
    try {
      const adapter = nav.gpu ? await nav.gpu.requestAdapter({ powerPreference: 'high-performance' }) : null;
      const id = adapter ? modellFuerGeraet(adapter.features.has('shader-f16')) : null;
      if (adapter && id && (await modellVollstaendig(id))) {
        setKannF16(adapter.features.has('shader-f16'));
        await laden(id);
        return;
      }
    } catch {
      // Dann bleibt es bei den Angaben aus dem Wissen.
    }
    setPhase(nav.gpu ? 'fehler' : 'kein-webgpu');
    setFehler('Die KI konnte nicht gestartet werden. Die Angaben aus unserem Wissen gelten weiter.');
  }

  function absenden(e?: FormEvent, vorgabe?: string) {
    e?.preventDefault();
    if (!index) return;
    stellen(frageSaeubern(vorgabe ?? frage), index);
  }

  /** Laufende KI-Antwort beenden; was bis dahin entstanden ist, geht durch die Quellenprüfung. */
  function antwortAbbrechen() {
    abbrechen.current = true;
    // Wartet die Frage noch auf den Start der KI, fällt ihr Platzhalter weg; sie behält ihre Karten.
    const w = wartend.current;
    wartend.current = null;
    if (w) setVerlauf((v) => v.map((x) => (x.id === w.id ? { ...x, ki: undefined } : x)));
    try {
      motor.current?.interruptGenerate();
    } catch {
      // Ohne Motor gibt es nichts abzubrechen.
    }
  }

  /** Gespräch löschen beendet auch eine laufende KI-Antwort, sonst bliebe sie im Hintergrund aktiv. */
  function gespraechLoeschen() {
    if (laufend.current) antwortAbbrechen();
    setVerlauf([]);
    eingabe.current?.focus();
  }

  function wissenNeuLaden() {
    setWissenFehler(false);
    setLadeVersuch((n) => n + 1);
    eingabe.current?.focus();
  }

  /** Seitenleiste: Gerät prüfen und zum KI-Feld springen, damit Einwilligung und Auswahl sichtbar sind. */
  async function kiFeldOeffnen() {
    await geraetPruefen();
    requestAnimationFrame(() => {
      kiFeld.current?.scrollIntoView({ behavior: scrollVerhalten(), block: 'start' });
      kiFeld.current?.focus();
    });
  }

  async function geraetPruefen() {
    setFehler('');
    const nav = navigator as Navigator & GpuNavigator;
    try {
      const adapter = nav.gpu ? await nav.gpu.requestAdapter({ powerPreference: 'high-performance' }) : null;
      if (!adapter) {
        setPhase('kein-webgpu');
        return;
      }
      setKannF16(adapter.features.has('shader-f16'));
      setPhase('einwilligung');
    } catch {
      setPhase('kein-webgpu');
    }
  }

  async function laden(id = modellId) {
    setPhase('laedt');
    setFehler('');
    setFortschritt({ anteil: 0, text: '' });
    try {
      const webllm = await import('@mlc-ai/web-llm');
      const w = new Worker(new URL('./berater.worker.ts', import.meta.url), { type: 'module', name: 'sm24-berater' });
      worker.current = w;
      const appConfig = { model_list: [webLlmEintrag(id)], cacheBackend: 'cache' as const };
      const m = (await webllm.CreateWebWorkerMLCEngine(w, id, {
        appConfig,
        initProgressCallback: (r: { progress: number; text: string }) => setFortschritt({ anteil: r.progress, text: r.text }),
      })) as unknown as Motor;
      setPhase('prueft');
      await modellPruefen(id, {
        fortschritt: (fertig, gesamt) => setFortschritt({ anteil: gesamt ? fertig / gesamt : 1, text: `Datei ${fertig} von ${gesamt} geprüft` }),
      });
      motor.current = m;
      setAufGeraet(true);
      setPhase('bereit');
    } catch (err) {
      worker.current?.terminate();
      worker.current = null;
      motor.current = null;
      const name = err instanceof Error ? err.name : '';
      setFehler(
        name === 'IntegritaetsFehler'
          ? 'Eine Modelldatei stimmt nicht mit der hinterlegten Prüfsumme überein. Sie wurde gelöscht; das Modell wird nicht verwendet.'
          : 'Das Modell konnte nicht geladen werden. Häufige Gründe: zu wenig Grafikspeicher, Verbindung unterbrochen oder der Browser hat WebGPU abgeschaltet.',
      );
      setPhase('fehler');
    }
  }

  async function modellLoeschen() {
    try {
      motor.current?.interruptGenerate();
      await motor.current?.unload();
    } catch {
      // Der Worker wird ohnehin beendet.
    }
    worker.current?.terminate();
    worker.current = null;
    motor.current = null;
    try {
      const webllm = await import('@mlc-ai/web-llm');
      for (const id of [MODELL.f16, MODELL.f32]) {
        await webllm.deleteModelAllInfoInCache(id, { model_list: [webLlmEintrag(id)], cacheBackend: 'cache' });
      }
    } catch {
      // Die Caches werden gleich ohnehin geleert.
    }
    // Immer auch die Caches von WebLLM ganz leeren: So gehen auch Dateien früherer Modelle (Qwen 3.5, A-167) mit.
    for (const name of WEBLLM_CACHES) await caches.delete(name).catch(() => false);
    setAufGeraet(false);
    setPhase('aus');
  }

  const anteil = Math.round(fortschritt.anteil * 100);

  return (
    <div ref={wurzel} className={eingebettet ? 'grid gap-6' : 'grid gap-8 lg:grid-cols-12 lg:gap-x-gutter'}>
      {/* Reihenfolge am Telefon: Frage, KI-Feld, Antworten. Am Desktop steht das KI-Feld rechts über beide Zeilen.
          In der Seitenleiste folgen die Antworten direkt auf die Frage, das KI-Feld steht am Ende (A-166). */}
      <div className={eingebettet ? 'min-w-0' : 'min-w-0 lg:col-span-8 lg:row-start-1'}>
        <form onSubmit={absenden} className="rounded-karte border border-border bg-surface p-4 sm:p-6" aria-label="Frage an den Berater">
          <Field label="Ihre Frage" hint={`Höchstens ${FRAGE_MAX} Zeichen. Bitte keine persönlichen Daten eingeben.`}>
            {({ id, describedBy }) => (
              <TextArea
                ref={eingabe}
                id={id}
                aria-describedby={describedBy}
                value={frage}
                maxLength={FRAGE_MAX}
                rows={3}
                autoComplete="off"
                spellCheck
                onChange={(e) => setFrage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) absenden(e);
                }}
              />
            )}
          </Field>
          {!karten && !wissenFehler && (
            <p className="mt-3 text-small text-foreground-muted" role="status">
              Unser Wissen wird geladen …
            </p>
          )}
          {wissenFehler && (
            <Alert tone="warning" className="mt-3" role="alert">
              Unser Wissen konnte nicht geladen werden. Bitte prüfen Sie Ihre Verbindung.{' '}
              <button type="button" onClick={wissenNeuLaden} className="font-semibold text-accent underline underline-offset-[3px]">
                Erneut laden
              </button>
            </Alert>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={!frage.trim() || !index}>
              Fragen
            </Button>
            {verlauf.length > 0 && (
              <Button type="button" variant="ghost" onClick={gespraechLoeschen}>
                Gespräch löschen
              </Button>
            )}
            {/* In der Seitenleiste steht das KI-Feld am Ende; dieser Knopf führt hin, solange die KI aus ist (A-167). */}
            {eingebettet && phase === 'aus' && (
              <Button type="button" variant="outline" onClick={() => void kiFeldOeffnen()}>
                {aufGeraet ? 'KI starten' : 'Freie KI-Antworten'}
              </Button>
            )}
          </div>
          {verlauf.length === 0 && (
            <div className="mt-6">
              <p className="text-small font-semibold text-foreground">Zum Beispiel:</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {BEISPIELE.map((b) => (
                  <li key={b}>
                    <button
                      type="button"
                      onClick={() => absenden(undefined, b)}
                      // Erst mit geladenem Wissen bedienbar, sonst ginge der Klick verloren.
                      disabled={!index}
                      className="min-h-touch rounded-knopf border border-border px-4 py-2 text-left text-small text-foreground enabled:hover:border-accent enabled:hover:text-accent disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {b}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </form>
      </div>

      <aside
        className={eingebettet ? 'order-last min-w-0' : 'min-w-0 lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1'}
        aria-labelledby="ki-titel"
      >
        <div className={eingebettet ? 'rounded-karte border border-border bg-surface p-4' : 'rounded-karte border border-border bg-surface p-4 sm:p-6 lg:sticky lg:top-28'}>
          <h2 id="ki-titel" ref={kiFeld} tabIndex={-1} className="text-title-sm font-semibold text-foreground focus:outline-hidden">
            KI auf Ihrem Gerät
          </h2>
          <p className="mt-2 text-small leading-relaxed text-foreground-muted">
            Ohne KI zeigt der Berater die passenden Angaben aus unseren Seiten. Auf Wunsch antwortet zusätzlich ein Sprachmodell frei
            und im Gespräch, gestützt auf diese Angaben. Es rechnet in Ihrem Browser (WebGPU); Ihre Fragen verlassen Ihr Gerät nicht.
          </p>

          {phase === 'aus' && (
            <div className="mt-4">
              <Button type="button" fullWidth onClick={() => void geraetPruefen()}>
                {aufGeraet ? 'KI starten' : 'KI-Antwort aktivieren'}
              </Button>
              {aufGeraet && <p className="mt-2 text-small text-foreground-muted">Das Modell liegt bereits auf diesem Gerät.</p>}
            </div>
          )}

          {phase === 'kein-webgpu' && (
            <Alert tone="info" className="mt-4" role="status">
              Ihr Browser oder Gerät bietet kein WebGPU. Die Antworten aus unserem Wissen funktionieren trotzdem. Für die KI eignen sich
              aktuelle Versionen von Chrome oder Edge auf Computern mit Grafikkarte.
            </Alert>
          )}

          {phase === 'einwilligung' && (
            <div className="mt-4 grid gap-3">
              <p className="text-small text-foreground">
                <span className="font-semibold">Modell:</span> {MODELL.bezeichnung}, Download etwa {mbText(MODELL.downloadMB)}, Grafikspeicher etwa{' '}
                {mbText(MODELL.grafikspeicherMB)}
              </p>
              {!aufGeraet && (
                <div className="rounded-karte border border-border bg-muted p-4 text-small leading-relaxed text-foreground">
                  <p className="font-semibold">Bevor das Modell geladen wird</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    <li>
                      Das Modell ({mbText(MODELL.downloadMB)}) wird einmalig geladen: von Hugging Face (huggingface.co) und die
                      Rechenbibliothek von GitHub (raw.githubusercontent.com). Wie bei jedem Abruf sehen diese Anbieter Ihre IP-Adresse
                      und Browserangaben. Beide Anbieter sitzen in den USA.
                    </li>
                    <li>Danach rechnet das Modell nur auf Ihrem Gerät. Ihre Fragen und die Antworten gehen an niemanden, auch nicht an uns.</li>
                    <li>Das Modell bleibt im Speicher Ihres Browsers, bis Sie es hier löschen. Am besten im WLAN laden.</li>
                    <li>Jede Datei wird vor der ersten Antwort mit hinterlegten Prüfsummen abgeglichen.</li>
                  </ul>
                </div>
              )}
              <Button type="button" fullWidth onClick={() => void laden()}>
                {aufGeraet ? 'KI starten' : 'Einverstanden, Modell laden'}
              </Button>
              <Button type="button" variant="ghost" fullWidth onClick={() => setPhase('aus')}>
                Abbrechen
              </Button>
            </div>
          )}

          {(phase === 'laedt' || phase === 'prueft') && (
            <div className="mt-4" role="status">
              <p className="text-small font-semibold text-foreground">{phase === 'laedt' ? 'Modell wird geladen' : 'Modelldateien werden geprüft'}</p>
              <progress className="mt-2 h-2 w-full accent-accent" max={100} value={anteil} aria-label="Fortschritt" />
              <p className="mt-1 text-small tabular-nums text-foreground-muted">{anteil} %</p>
            </div>
          )}

          {phase === 'bereit' && (
            <Alert tone="success" className="mt-4" role="status">
              Die KI ist bereit. Neue Fragen bekommen zusätzlich eine KI-Antwort.
            </Alert>
          )}

          {phase === 'fehler' && (
            <Alert tone="warning" className="mt-4" role="alert">
              {fehler}
            </Alert>
          )}

          {(aufGeraet || phase === 'bereit') && (
            <Button type="button" variant="outline" fullWidth className="mt-4" onClick={() => void modellLoeschen()}>
              Modell vom Gerät löschen
            </Button>
          )}
        </div>
      </aside>

      <div className={eingebettet ? 'min-w-0' : 'min-w-0 lg:col-span-8 lg:row-start-2'}>
        {verlauf.length > 0 && <h2 className="sr-only">Antworten</h2>}
        <Antworten
          verlauf={verlauf}
          startet={phase === 'laedt' || phase === 'prueft'}
          onAbbrechen={() => {
            antwortAbbrechen();
            eingabe.current?.focus();
          }}
        />
        <div ref={ende} />
      </div>
    </div>
  );
}
