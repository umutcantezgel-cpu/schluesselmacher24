'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';

import { Field } from '@/components/forms/field';
import { TextArea } from '@/components/forms/controls';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { istInterneAdresse, kartenAusJson, WISSEN_ADRESSE, type Karte } from '@/lib/berater/karten';
import { modellPruefen, modellVollstaendig, WEBLLM_CACHES } from '@/lib/berater/integritaet';
import { MODELLE, modellFuerGeraet, webLlmEintrag, type ModellGroesse } from '@/lib/berater/modelle';
import { aufbereiten } from '@/lib/berater/antwort';
import { FRAGE_MAX, frageSaeubern, nachrichtenBauen } from '@/lib/berater/prompt';
import { indexBauen, suchanfrage, suchen, type Suchindex } from '@/lib/berater/suche';
import { scrollVerhalten } from '@/lib/bewegung';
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
   ========================================================================== */

type Phase = 'aus' | 'kein-webgpu' | 'einwilligung' | 'laedt' | 'prueft' | 'bereit' | 'fehler';

interface Wechsel {
  id: number;
  frage: string;
  karten: Karte[];
  ki?: {
    status: 'laeuft' | 'fertig' | 'leer' | 'fehler';
    /** Geprüfter Text; während des Schreibens die fertigen Sätze. */
    text: string;
    quellen: Karte[];
    entfernt: number;
    /** Auf „Antwort abbrechen“ beendet; der Text bis dahin ist geprüft wie jede Antwort. */
    abgebrochen?: boolean;
  };
  /** Gestellt, während die KI noch eine frühere Frage beantwortete: nur Karten, keine zweite KI-Antwort. */
  ohneKi?: boolean;
}

interface Motor {
  chat: {
    completions: {
      create(anfrage: {
        messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
        stream: true;
        temperature: number;
        top_p: number;
        presence_penalty: number;
        max_tokens: number;
        extra_body?: { enable_thinking?: boolean };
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

/** Antwort in Absätzen, wie Humanizer und Prüfung sie liefern (Leerzeile zwischen Absätzen). */
function Absaetze({ text }: { text: string }) {
  return text.split('\n\n').map((absatz, i) => <p key={i}>{absatz}</p>);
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
  const [groesse, setGroesse] = useState<ModellGroesse>('standard');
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
  const ende = useRef<HTMLDivElement>(null);
  // Fokus zurück ins Eingabefeld, wenn der bediente Knopf verschwindet (WCAG 2.4.3).
  const eingabe = useRef<HTMLTextAreaElement>(null);
  const wurzel = useRef<HTMLDivElement>(null);
  const kiFeld = useRef<HTMLHeadingElement>(null);
  useEinbettung(wurzel, eingebettet);

  const modellId = modellFuerGeraet(groesse, kannF16);
  const modell = MODELLE[groesse];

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
      setzeKi({ status: 'laeuft', text: '', quellen, entfernt: 0 });
      try {
        const bisher = frueher
          .filter((w) => w.ki?.status === 'fertig')
          .map((w) => ({ frage: w.frage, antwort: w.ki?.text ?? '' }));
        const nachrichten = nachrichtenBauen(kern, quellen, bisher, text);
        // Freier im Ausdruck als zuvor (A-167); ohne Denkblock, damit die Antwort sofort beginnt (Qwen 3.5).
        const strom = await m.chat.completions.create({
          messages: nachrichten,
          stream: true,
          temperature: 0.5,
          top_p: 0.8,
          // Gegen Schleifen kleiner Modelle (Empfehlung für Qwen 3.5 ohne Denkblock: Präsenzstrafe).
          presence_penalty: 1,
          max_tokens: 480,
          extra_body: { enable_thinking: false },
        });
        // Je Karte ein Beleg: Zahlen eines Satzes müssen in derselben Karte stehen.
        const belege = [...kern.map((k) => k.text), ...quellen.map((k) => `${k.titel}\n${k.text}`)];
        const optionen = { wortlaut, quellen: quellen.length };
        let roh = '';
        let gezeigt = '';
        for await (const teil of strom) {
          roh += teil.choices[0]?.delta?.content ?? '';
          // Nur fertige Sätze, und nur solche, die die Prüfung bestehen; der Rest wartet.
          const zwischen = aufbereiten(roh, belege, { ...optionen, fertig: false }).text;
          if (zwischen !== gezeigt) {
            gezeigt = zwischen;
            setzeKi({ status: 'laeuft', text: zwischen, quellen, entfernt: 0 });
          }
        }
        const geprueft = aufbereiten(roh, belege, { ...optionen, fertig: true });
        setzeKi({
          status: geprueft.text ? 'fertig' : 'leer',
          text: geprueft.text,
          quellen,
          entfernt: geprueft.entfernt.length,
          abgebrochen: abbrechen.current,
        });
      } catch {
        setzeKi({ status: 'fehler', text: '', quellen, entfernt: 0, abgebrochen: abbrechen.current });
      } finally {
        laufend.current = false;
      }
    },
    [kern, wortlaut],
  );

  /** Frage stellen: Karten sofort, KI-Antwort dazu, wenn das Modell bereit ist. */
  function stellen(text: string, suchindex: Suchindex) {
    if (!text) return;
    // Kurze Nachfragen („Und was kostet das?“) suchen mit der vorigen Frage (A-167).
    const treffer = suchen(suchindex, suchanfrage(text, verlauf.at(-1)?.frage), 3).map((t) => t.karte);
    const id = naechsteId.current++;
    const frueher = verlauf;
    // Läuft noch eine KI-Antwort, bekommt die neue Frage ihre Karten trotzdem sofort, nur keine zweite KI-Antwort.
    const ohneKi = phase === 'bereit' && laufend.current;
    setVerlauf((v) => [...v, { id, frage: text, karten: treffer, ohneKi }]);
    setFrage('');
    if (phase === 'bereit' && !ohneKi) void kiAntworten(id, text, treffer, frueher);
    // Sanft nur bei „Bewegung an“; bei ruhiger Darstellung springt die Seite (A-165, bewegung.ts).
    requestAnimationFrame(() => ende.current?.scrollIntoView({ behavior: scrollVerhalten(), block: 'nearest' }));
  }

  function absenden(e?: FormEvent, vorgabe?: string) {
    e?.preventDefault();
    if (!index) return;
    stellen(frageSaeubern(vorgabe ?? frage), index);
  }

  /** Laufende KI-Antwort beenden; was bis dahin entstanden ist, geht durch die Quellenprüfung. */
  function antwortAbbrechen() {
    abbrechen.current = true;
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

  async function laden() {
    setPhase('laedt');
    setFehler('');
    setFortschritt({ anteil: 0, text: '' });
    try {
      const webllm = await import('@mlc-ai/web-llm');
      const w = new Worker(new URL('./berater.worker.ts', import.meta.url), { type: 'module', name: 'sm24-berater' });
      worker.current = w;
      const appConfig = { model_list: [webLlmEintrag(modellId)], cacheBackend: 'cache' as const };
      const m = (await webllm.CreateWebWorkerMLCEngine(w, modellId, {
        appConfig,
        initProgressCallback: (r: { progress: number; text: string }) => setFortschritt({ anteil: r.progress, text: r.text }),
      })) as unknown as Motor;
      setPhase('prueft');
      await modellPruefen(modellId, {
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
      for (const id of [MODELLE.standard.f16, MODELLE.standard.f32, MODELLE.leicht.f16, MODELLE.leicht.f32]) {
        await webllm.deleteModelAllInfoInCache(id, { model_list: [webLlmEintrag(id)], cacheBackend: 'cache' });
      }
    } catch {
      // Notfalls die Caches von WebLLM ganz leeren.
      for (const name of WEBLLM_CACHES) await caches.delete(name).catch(() => false);
    }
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
          <h2 id="ki-titel" ref={kiFeld} tabIndex={-1} className="text-title-sm font-semibold text-foreground focus:outline-none">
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
              <fieldset className="grid gap-2">
                <legend className="text-small font-semibold text-foreground">Modellgröße</legend>
                {(Object.keys(MODELLE) as ModellGroesse[]).map((g) => (
                  <label key={g} className="flex min-h-touch items-start gap-3 text-small text-foreground">
                    <input type="radio" name="modell" value={g} checked={groesse === g} onChange={() => setGroesse(g)} className="mt-1" />
                    <span>
                      <span className="font-semibold">{g === 'standard' ? 'Standard' : 'Leicht'}</span>: {MODELLE[g].bezeichnung}, Download etwa{' '}
                      {mbText(MODELLE[g].downloadMB)}, Grafikspeicher etwa {mbText(MODELLE[g].grafikspeicherMB)}
                      {g === 'standard' ? ', bessere Antworten' : ', für schwächere Geräte'}
                    </span>
                  </label>
                ))}
              </fieldset>
              {!aufGeraet && (
                <div className="rounded-karte border border-border bg-muted p-4 text-small leading-relaxed text-foreground">
                  <p className="font-semibold">Bevor das Modell geladen wird</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    <li>
                      Das Modell ({mbText(modell.downloadMB)}) wird einmalig geladen: von Hugging Face (huggingface.co) und die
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
        <ol className="grid gap-8" aria-live="polite">
          {verlauf.map((w) => (
            <li key={w.id} className="grid gap-4">
              <p className="justify-self-end rounded-karte bg-muted px-4 py-3 text-body text-foreground">
                <span className="sr-only">Ihre Frage: </span>
                {w.frage}
              </p>

              {w.ohneKi && (
                <p className="text-small text-foreground-muted">
                  Die KI beantwortet gerade noch die vorige Frage. Zu dieser Frage sehen Sie deshalb nur die Angaben aus unserem Wissen.
                </p>
              )}

              {w.ki && (
                <section aria-label="KI-Antwort" className="rounded-karte border border-border bg-surface p-4 sm:p-6">
                  <h3 className="text-small font-semibold uppercase tracking-wide text-foreground-muted">KI-Antwort, auf Ihrem Gerät berechnet</h3>
                  {w.ki.status === 'laeuft' && (
                    <div className="mt-2 grid justify-items-start gap-3">
                      {/* Wächst Satz für Satz; Screenreader hören die fertige Antwort einmal, nicht jeden Zwischenstand. */}
                      {w.ki.text && (
                        <div aria-hidden="true" className="grid gap-3 text-body leading-relaxed text-foreground">
                          <Absaetze text={w.ki.text} />
                        </div>
                      )}
                      <p className="text-small text-foreground-muted" role="status">
                        {w.ki.text
                          ? 'Die Antwort wird weiter geschrieben …'
                          : 'Die Antwort entsteht. Jeder Satz wird vor der Anzeige mit unseren Angaben abgeglichen …'}
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          antwortAbbrechen();
                          eingabe.current?.focus();
                        }}
                      >
                        Antwort abbrechen
                      </Button>
                    </div>
                  )}
                  {w.ki.status === 'fertig' && (
                    <div className="mt-2 grid gap-3 text-body leading-relaxed text-foreground">
                      <Absaetze text={w.ki.text} />
                    </div>
                  )}
                  {w.ki.status === 'leer' && !w.ki.abgebrochen && (
                    <p className="mt-2 text-body text-foreground">
                      Die KI-Antwort enthielt Angaben, die nicht durch unsere Seiten gedeckt sind, und wird deshalb nicht angezeigt. Bitte
                      nutzen Sie die Angaben unten oder fragen Sie uns direkt.
                    </p>
                  )}
                  {w.ki.status === 'fehler' && !w.ki.abgebrochen && (
                    <p className="mt-2 text-body text-foreground">Die KI-Antwort ist fehlgeschlagen. Die Angaben unten gelten weiter.</p>
                  )}
                  {w.ki.abgebrochen && w.ki.status !== 'laeuft' && (
                    <p className="mt-3 text-small text-foreground-muted">
                      {w.ki.text
                        ? 'Sie haben die Antwort abgebrochen. Angezeigt ist der geprüfte Teil bis dahin.'
                        : 'Sie haben die Antwort abgebrochen. Die Angaben unten gelten weiter.'}
                    </p>
                  )}
                  {w.ki.status === 'fertig' && w.ki.entfernt > 0 && (
                    <p className="mt-3 text-small text-foreground-muted">
                      {w.ki.entfernt === 1 ? 'Ein Satz wurde' : `${w.ki.entfernt} Sätze wurden`} entfernt, weil {w.ki.entfernt === 1 ? 'er' : 'sie'} nicht durch
                      unsere Angaben gedeckt {w.ki.entfernt === 1 ? 'war' : 'waren'}.
                    </p>
                  )}
                  {w.ki.status === 'fertig' && (
                    <p className="mt-3 text-small text-foreground-muted">
                      KI-Antworten können Fehler enthalten. Verbindlich sind die Angaben auf den Produktseiten und unsere Antwort auf Ihre Anfrage.
                    </p>
                  )}
                </section>
              )}

              <section aria-label="Aus unserem Wissen" className="grid gap-3">
                <h3 className="text-small font-semibold uppercase tracking-wide text-foreground-muted">
                  {w.karten.length ? 'Aus unserem Wissen' : 'Dazu haben wir keine passende Angabe'}
                </h3>
                {w.karten.length === 0 && (
                  <p className="text-body text-foreground">
                    Fragen Sie uns gern direkt über die{' '}
                    <Link href="/service-und-termin/kontakt" className="font-semibold text-accent hover:underline">
                      Kontaktseite
                    </Link>
                    .
                  </p>
                )}
                {w.karten.map((k, i) => (
                  <article key={k.id} className="rounded-karte border border-border bg-surface p-4">
                    <h4 className="text-body font-semibold text-foreground">
                      {w.ki ? `[${i + 1}] ` : ''}
                      {k.titel}
                    </h4>
                    <p className="mt-1 whitespace-pre-line text-small leading-relaxed text-foreground-muted">{k.text}</p>
                    {istInterneAdresse(k.link) && (
                      <Link href={k.link} prefetch={false} className="mt-2 inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline">
                        Zur Seite
                      </Link>
                    )}
                  </article>
                ))}
              </section>
            </li>
          ))}
        </ol>
        <div ref={ende} />
      </div>
    </div>
  );
}
