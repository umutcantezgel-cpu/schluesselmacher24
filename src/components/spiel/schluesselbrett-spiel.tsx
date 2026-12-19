'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { ALTSTADT, UHR } from '@/components/pixel/figuren';
import { PixelFigur } from '@/components/pixel/pixel-figur';
import { Button } from '@/components/ui/button';
import { GlyphHaken } from '@/components/visual/glyphen/haken';
import { GlyphKreuz } from '@/components/visual/glyphen/kreuz';
import { bewegungReduziert } from '@/lib/bewegung';
import { cn } from '@/lib/cn';
import { RUNDEN, ergebnisText, runden, zeitText, type Gegenstand, type GegenstandId, type Runde } from '@/lib/spiel/runden';

import { Brett, Funken, GegenstandFigur, Vorhangschloss } from './spiel-teile';

type Phase = 'start' | 'frage' | 'antwort' | 'ende';

/*
 * Spiel am Schlüsselbrett (A-187): Start, fünf Runden, Auswertung. Je Runde liegt ein Gegenstand auf dem Tresen,
 * drei Namen stehen zur Wahl; ein Treffer hängt einen Messingschlüssel an den nächsten Haken. Die Zeit läuft ab
 * „Spiel starten“ und steht nur im Gerät, nichts wird gespeichert. Ohne JavaScript bleibt der Startzustand stehen;
 * die Erklärungen stehen dann im Abschnitt darunter. Fokus und Ansage: Nach der Antwort springt der Fokus auf
 * „Weiter“, das Ergebnis steht in einem `aria-live`-Bereich.
 */
export function SchluesselbrettSpiel({ gegenstaende }: { gegenstaende: readonly Gegenstand[] }) {
  const nachId = new Map(gegenstaende.map((g) => [g.id, g]));
  const [phase, setPhase] = useState<Phase>('start');
  const [folge, setFolge] = useState<Runde[]>(() => runden());
  const [index, setIndex] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<GegenstandId | null>(null);
  const [treffer, setTreffer] = useState<boolean[]>([]);
  const [beginn, setBeginn] = useState(0);
  const [sekunden, setSekunden] = useState(0);
  const [schlossPhase, setSchlossPhase] = useState(0);
  const weiterRef = useRef<HTMLButtonElement>(null);
  const tresenRef = useRef<HTMLDivElement>(null);

  const laeuft = phase === 'frage' || phase === 'antwort';
  useEffect(() => {
    if (!laeuft) return;
    const takt = window.setInterval(() => setSekunden((Date.now() - beginn) / 1000), 250);
    return () => window.clearInterval(takt);
  }, [laeuft, beginn]);

  useEffect(() => {
    if (phase === 'antwort' || phase === 'ende') weiterRef.current?.focus({ preventScroll: true });
  }, [phase]);

  // Das Schloss springt auf: bei einem erkannten Vorhangschloss und am Ende, Phase für Phase (ruhig: sofort offen).
  const runde = folge[index];
  const offen = phase === 'ende' || (phase === 'antwort' && runde.gegenstand === 'vorhangschloss' && gewaehlt === runde.gegenstand);
  useEffect(() => {
    if (!offen) return;
    let p = bewegungReduziert() ? 2 : 0;
    const takt = window.setInterval(() => {
      p += 1;
      setSchlossPhase(p);
      if (p >= 3) window.clearInterval(takt);
    }, bewegungReduziert() ? 0 : 140);
    return () => {
      window.clearInterval(takt);
      setSchlossPhase(0);
    };
  }, [offen]);

  const starten = () => {
    setFolge(runden(Math.random));
    setIndex(0);
    setGewaehlt(null);
    setTreffer([]);
    setBeginn(Date.now());
    setSekunden(0);
    setPhase('frage');
    tresenRef.current?.focus({ preventScroll: true });
  };

  const waehlen = (id: GegenstandId) => {
    if (phase !== 'frage') return;
    setGewaehlt(id);
    setTreffer((t) => [...t, id === runde.gegenstand]);
    setPhase('antwort');
  };

  const weiter = () => {
    if (index + 1 >= RUNDEN) {
      setSekunden((Date.now() - beginn) / 1000);
      setPhase('ende');
      return;
    }
    setIndex(index + 1);
    setGewaehlt(null);
    setPhase('frage');
    tresenRef.current?.focus({ preventScroll: true });
  };

  const zahl = treffer.filter(Boolean).length;
  const richtig = phase === 'antwort' && gewaehlt === runde.gegenstand;
  const gegenstand = nachId.get(runde.gegenstand)!;
  // Brett: Haken j trägt einen Schlüssel, wenn der j-te Treffer gefallen ist (Treffer hängen von links nach rechts).
  const belegt = Array.from({ length: RUNDEN }, (_, j) => j < zahl);

  return (
    <section aria-labelledby="spiel-titel" className="sm24-spiel not-prose overflow-hidden rounded-karte border border-border bg-surface">
      <div className="sm24-spiel-wand grid gap-6 p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_auto_auto] md:items-end md:gap-8">
        <div className="min-w-0">
          <h2 id="spiel-titel" className="text-title font-bold text-foreground">
            Das Schlüsselbrett
          </h2>
          <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-small text-foreground-muted">
            <div className="flex items-center gap-2">
              <dt className="flex items-center gap-2">
                <PixelFigur figur={UHR} zelle={1} />
                Zeit
              </dt>
              <dd className="font-mono text-foreground tabular-nums">{zeitText(sekunden)}</dd>
            </div>
            <div className="flex items-center gap-2">
              <dt>Am Brett</dt>
              <dd className="font-mono text-foreground tabular-nums">
                {zahl}/{RUNDEN}
              </dd>
            </div>
            {laeuft ? (
              <div className="flex items-center gap-2">
                <dt>Runde</dt>
                <dd className="font-mono text-foreground tabular-nums">
                  {index + 1}/{RUNDEN}
                </dd>
              </div>
            ) : null}
          </dl>
        </div>
        {/* Wandschmuck neben dem Brett: die Altstadt im Rahmen, nur ab mittlerer Breite */}
        <PixelFigur figur={ALTSTADT} zelle={1} className="hidden self-start md:block" />
        <Brett belegt={belegt} neu={phase === 'antwort' && richtig ? zahl - 1 : undefined} zelle={4} />
      </div>

      <div className="border-t border-border p-5 sm:p-6">
        {phase === 'start' ? (
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-[46ch] text-body text-foreground">
              Fünf Gegenstände, fünf Haken. Erkennen Sie, was auf dem Tresen liegt, und füllen Sie das Brett.
            </p>
            <Button type="button" size="lg" onClick={starten}>
              Spiel starten
            </Button>
          </div>
        ) : null}

        {laeuft ? (
          <div className="grid gap-6 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:gap-8">
            <div
              ref={tresenRef}
              tabIndex={-1}
              className="sm24-spiel-tresen relative grid h-52 place-items-center rounded-bild bg-surface-muted outline-none"
            >
              <div key={index} className={cn('sm24-spiel-auflage', phase === 'antwort' && !richtig && 'sm24-spiel-falsch')}>
                <GegenstandFigur id={runde.gegenstand} phase={schlossPhase} label={`Gegenstand ${index + 1}: ${gegenstand.merkmale}`} />
              </div>
              {richtig ? <Funken schluessel={index} /> : null}
            </div>

            <div className="min-w-0">
              <fieldset>
                <legend className="text-title-sm font-bold text-foreground">Was liegt auf dem Tresen?</legend>
                <div className="mt-4 grid gap-3">
                  {runde.wahl.map((id) => {
                    const name = nachId.get(id)!.name;
                    const istRichtig = id === runde.gegenstand;
                    const istGewaehlt = id === gewaehlt;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => waehlen(id)}
                        aria-disabled={phase !== 'frage'}
                        className={cn(
                          'flex min-h-touch items-center justify-between gap-3 rounded-knopf border-2 px-4 py-2 text-left text-body font-semibold transition duration-quick ease-standard',
                          phase === 'frage' && 'border-accent text-foreground hover:bg-accent-soft active:scale-druck ruhig:transform-none',
                          phase === 'antwort' && istRichtig && 'border-success bg-success-soft text-foreground',
                          phase === 'antwort' && istGewaehlt && !istRichtig && 'border-danger bg-danger-soft text-foreground',
                          phase === 'antwort' && !istRichtig && !istGewaehlt && 'border-border text-foreground-muted',
                          phase !== 'frage' && 'cursor-default',
                        )}
                      >
                        <span>{name}</span>
                        {phase === 'antwort' && istRichtig ? <GlyphHaken size={22} className="shrink-0 text-success" title="richtig" /> : null}
                        {phase === 'antwort' && istGewaehlt && !istRichtig ? (
                          <GlyphKreuz size={22} className="shrink-0 text-danger" title="falsch" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div aria-live="polite" className="mt-5">
                {phase === 'antwort' ? (
                  <div className="sm24-spiel-erklaerung">
                    <p className="text-body font-semibold text-foreground">
                      {richtig ? `Richtig: ${gegenstand.name}.` : `Nicht ganz. Das ist ein ${gegenstand.name}.`}
                    </p>
                    {gegenstand.erklaerung.map((absatz) => (
                      <p key={absatz} className="mt-2 text-body text-foreground-muted">
                        {absatz}
                      </p>
                    ))}
                    <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-small">
                      {gegenstand.lexikon ? (
                        <Link href={gegenstand.lexikon.href} className="font-semibold text-accent underline underline-offset-[3px]">
                          {gegenstand.lexikon.label} im Lexikon
                        </Link>
                      ) : null}
                      <Link href={gegenstand.weiter.href} className="font-semibold text-accent underline underline-offset-[3px]">
                        {gegenstand.weiter.label}
                      </Link>
                    </p>
                  </div>
                ) : null}
              </div>
              {phase === 'antwort' ? (
                <Button ref={weiterRef} type="button" variant="outline" className="mt-5" onClick={weiter}>
                  {index + 1 >= RUNDEN ? 'Zur Auswertung' : 'Nächster Gegenstand'}
                </Button>
              ) : null}
            </div>
          </div>
        ) : null}

        {phase === 'ende' ? (
          <div className="grid gap-6 md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-8">
            <div className="sm24-spiel-tresen relative grid h-52 place-items-center rounded-bild bg-surface-muted px-10">
              <Vorhangschloss phase={schlossPhase} />
              {zahl === RUNDEN ? <Funken schluessel={99} /> : null}
            </div>
            <div aria-live="polite" className="min-w-0">
              <p className="text-title-sm font-bold text-foreground">{ergebnisText(zahl, sekunden)}</p>
              <p className="mt-2 text-body text-foreground-muted">
                Vom Spiel zum echten Schlüssel:{' '}
                <Link href="/schluessel-nach-code" className="font-semibold text-accent underline underline-offset-[3px]">
                  nach Code
                </Link>{' '}
                oder{' '}
                <Link href="/schluessel-nach-vorlage" className="font-semibold text-accent underline underline-offset-[3px]">
                  nach Vorlage
                </Link>
                .
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button ref={weiterRef} type="button" variant="outline" onClick={starten}>
                  Noch eine Runde
                </Button>
                <Link href="#gegenstaende" className="inline-flex min-h-touch items-center px-2 text-body font-semibold text-accent underline underline-offset-[3px]">
                  Alle fünf erklärt
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
