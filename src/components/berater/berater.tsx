'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';

import { Field } from '@/components/forms/field';
import { TextArea } from '@/components/forms/controls';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { istInterneAdresse, type Karte } from '@/lib/berater/karten';
import { modellPruefen, pruefungVergessen, WEBLLM_CACHES } from '@/lib/berater/integritaet';
import { MODELLE, modellBasis, modellFuerGeraet, webLlmEintrag, type ModellGroesse } from '@/lib/berater/modelle';
import { FRAGE_MAX, frageSaeubern, nachrichtenBauen, quellenText } from '@/lib/berater/prompt';
import { pruefen } from '@/lib/berater/pruefung';
import { indexBauen, suchen } from '@/lib/berater/suche';

/* ==========================================================================
   Berater (A-125): Fragen und Antworten nur auf dem Gerät.

   Stufe 0: Jede Frage bekommt sofort die passenden Karten aus dem Gedächtnis, ohne Modell und ohne Netz.
   KI-Antwort: erst nach ausdrücklicher Einwilligung lädt der Browser ein Sprachmodell (WebLLM, WebGPU) in
   einen eigenen Worker. Es bekommt nur Kern und Quellen und antwortet auf dem Gerät; die Antwort erscheint
   erst nach der Quellenprüfung. Fragen und Antworten gehen an keinen Server, auch nicht an uns, und werden
   nicht gespeichert: Mit dem Schließen der Seite ist das Gespräch weg.
   ========================================================================== */

type Phase = 'aus' | 'kein-webgpu' | 'einwilligung' | 'laedt' | 'prueft' | 'bereit' | 'fehler';

interface Wechsel {
  id: number;
  frage: string;
  karten: Karte[];
  ki?: { status: 'laeuft' | 'fertig' | 'leer' | 'fehler'; text: string; quellen: Karte[]; entfernt: number; zeichen: number };
}

interface Motor {
  chat: {
    completions: {
      create(anfrage: {
        messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
        stream: true;
        temperature: number;
        top_p: number;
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
  'Was bedeutet Gefahrenfunktion?',
  'Wie bekomme ich einen Schlüssel nach Code?',
];

async function liegtAufGeraet(modellId: string): Promise<boolean> {
  try {
    if (!('caches' in globalThis) || !(await caches.has(WEBLLM_CACHES[0]))) return false;
    const cache = await caches.open(WEBLLM_CACHES[0]);
    return Boolean(await cache.match(`${modellBasis(modellId)}params_shard_0.bin`));
  } catch {
    return false;
  }
}

function mbText(mb: number): string {
  return mb >= 1000 ? `${(mb / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 })} GB` : `${mb} MB`;
}

export function Berater({ karten }: { karten: Karte[] }) {
  const index = useMemo(() => indexBauen(karten), [karten]);
  const kern = useMemo(() => karten.filter((k) => k.stufe === 1), [karten]);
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
  const naechsteId = useRef(1);
  const ende = useRef<HTMLDivElement>(null);

  const modellId = modellFuerGeraet(groesse, kannF16);
  const modell = MODELLE[groesse];

  useEffect(() => {
    let aktiv = true;
    void liegtAufGeraet(modellId).then((ja) => {
      if (aktiv) setAufGeraet(ja);
    });
    return () => {
      aktiv = false;
    };
  }, [modellId]);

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
      const setzeKi = (ki: Wechsel['ki']) => setVerlauf((v) => v.map((w) => (w.id === id ? { ...w, ki } : w)));
      setzeKi({ status: 'laeuft', text: '', quellen, entfernt: 0, zeichen: 0 });
      try {
        const bisher = frueher
          .filter((w) => w.ki?.status === 'fertig')
          .map((w) => ({ frage: w.frage, antwort: w.ki?.text ?? '' }));
        const nachrichten = nachrichtenBauen(kern, quellen, bisher, text);
        const strom = await m.chat.completions.create({ messages: nachrichten, stream: true, temperature: 0.2, top_p: 0.9, max_tokens: 320 });
        let roh = '';
        for await (const teil of strom) {
          roh += teil.choices[0]?.delta?.content ?? '';
          const zeichen = roh.length;
          setVerlauf((v) => v.map((w) => (w.id === id && w.ki ? { ...w, ki: { ...w.ki, zeichen } } : w)));
        }
        const geprueft = pruefen(roh, [kern.map((k) => k.text).join('\n'), quellenText(quellen)]);
        setzeKi({
          status: geprueft.text ? 'fertig' : 'leer',
          text: geprueft.text,
          quellen,
          entfernt: geprueft.entfernt.length,
          zeichen: roh.length,
        });
      } catch {
        setzeKi({ status: 'fehler', text: '', quellen, entfernt: 0, zeichen: 0 });
      } finally {
        laufend.current = false;
      }
    },
    [kern],
  );

  function absenden(e?: FormEvent, vorgabe?: string) {
    e?.preventDefault();
    const text = frageSaeubern(vorgabe ?? frage);
    if (!text || laufend.current) return;
    const treffer = suchen(index, text, 3).map((t) => t.karte);
    const id = naechsteId.current++;
    const frueher = verlauf;
    setVerlauf((v) => [...v, { id, frage: text, karten: treffer }]);
    setFrage('');
    if (phase === 'bereit') void kiAntworten(id, text, treffer, frueher);
    requestAnimationFrame(() => ende.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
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
        merker: window.localStorage,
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
    pruefungVergessen(window.localStorage);
    setAufGeraet(false);
    setPhase('aus');
  }

  const anteil = Math.round(fortschritt.anteil * 100);

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-gutter">
      <div className="min-w-0 lg:col-span-8">
        <form onSubmit={absenden} className="rounded-karte border border-border bg-surface p-4 sm:p-6" aria-label="Frage an den Berater">
          <Field label="Ihre Frage" hint={`Höchstens ${FRAGE_MAX} Zeichen. Bitte keine persönlichen Daten eingeben.`}>
            {({ id, describedBy }) => (
              <TextArea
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
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={!frage.trim()}>
              Fragen
            </Button>
            {verlauf.length > 0 && (
              <Button type="button" variant="ghost" onClick={() => setVerlauf([])}>
                Gespräch löschen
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
                      className="min-h-touch rounded-full border border-border px-4 text-small text-foreground hover:border-accent hover:text-accent"
                    >
                      {b}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </form>

        {verlauf.length > 0 && <h2 className="sr-only">Antworten</h2>}
        <ol className="mt-8 grid gap-8" aria-live="polite">
          {verlauf.map((w) => (
            <li key={w.id} className="grid gap-4">
              <p className="justify-self-end rounded-karte bg-muted px-4 py-3 text-body text-foreground">
                <span className="sr-only">Ihre Frage: </span>
                {w.frage}
              </p>

              {w.ki && (
                <section aria-label="KI-Antwort" className="rounded-karte border border-border bg-surface p-4 sm:p-6">
                  <h3 className="text-small font-semibold uppercase tracking-wide text-foreground-muted">KI-Antwort, auf Ihrem Gerät berechnet</h3>
                  {w.ki.status === 'laeuft' && (
                    <p className="mt-2 text-body text-foreground-muted" role="status">
                      Die Antwort entsteht und wird vor der Anzeige mit unseren Angaben abgeglichen … ({w.ki.zeichen} Zeichen)
                    </p>
                  )}
                  {w.ki.status === 'fertig' && <p className="mt-2 whitespace-pre-line text-body leading-relaxed text-foreground">{w.ki.text}</p>}
                  {w.ki.status === 'leer' && (
                    <p className="mt-2 text-body text-foreground">
                      Die KI-Antwort enthielt Angaben, die nicht durch unsere Seiten gedeckt sind, und wird deshalb nicht angezeigt. Bitte
                      nutzen Sie die Angaben unten oder fragen Sie uns direkt.
                    </p>
                  )}
                  {w.ki.status === 'fehler' && <p className="mt-2 text-body text-foreground">Die KI-Antwort ist fehlgeschlagen. Die Angaben unten gelten weiter.</p>}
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

      <aside className="min-w-0 lg:col-span-4" aria-labelledby="ki-titel">
        <div className="rounded-karte border border-border bg-surface p-4 sm:p-6 lg:sticky lg:top-28">
          <h2 id="ki-titel" className="text-title-sm font-semibold text-foreground">
            KI auf Ihrem Gerät
          </h2>
          <p className="mt-2 text-small leading-relaxed text-foreground-muted">
            Ohne KI zeigt der Berater die passenden Angaben aus unseren Seiten. Auf Wunsch formuliert ein Sprachmodell daraus eine
            Antwort. Es rechnet in Ihrem Browser (WebGPU); Ihre Fragen verlassen Ihr Gerät nicht.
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
    </div>
  );
}
