'use client';

import Link from 'next/link';
import { useEffect, useId, useState, type CSSProperties, type ReactNode } from 'react';

import { Vorhangschloss } from '@/components/spiel/spiel-teile';
import { GlyphHaken } from '@/components/visual/glyphen/haken';
import { GlyphKreuz } from '@/components/visual/glyphen/kreuz';
import { bewegungReduziert } from '@/lib/bewegung';
import { cn } from '@/lib/cn';
import { mitWortfugen } from '@/lib/wortfugen';
import { FUND_NAMEN, RAETSEL, RAETSEL_ANKER, RAETSEL_IDS, TEIL_NAMEN, type TeilId } from '@/lib/werkstatt/plan';
import type { RaetselDaten } from '@/lib/werkstatt/raetsel';
import { eintauchen } from '@/lib/werkstatt/ansicht';
import { loesen, useSammlung } from '@/lib/werkstatt/sammlung';

import { Brett, WerkstattFunken } from './teile';

/*
 * Rätselbrett im Seitenkopf (A-190). Ein Spielfenster im goldenen Rechteck (1,618 : 1): Titelleiste, darunter Bühne
 * und Antworten im Verhältnis 1,618 : 1. Das Teil steht mittig auf dem Brett der Bühne, das Brett misst 61,8 % ihrer
 * Breite. Drei Namen stehen zur Wahl; eine falsche Wahl bleibt markiert und gibt einen Tipp (der Lexikonsatz ohne
 * den Namen), die richtige öffnet das Schloss in der Titelleiste und legt das Fundstück ins Werkstattregal im Fuß.
 * Ohne JavaScript bleibt das Brett im Startzustand; die Tafel darunter nennt Satz und Lexikoneintrag nach der Lösung.
 */
export function RaetselBrett({
  daten,
  figur,
  masse,
}: {
  daten: RaetselDaten;
  figur: ReactNode;
  /** Zellen der Figur; daraus rechnet pixel.css die gemeinsame Zellgröße von Teil und Brett */
  masse: { b: number; h: number };
}) {
  const plan = RAETSEL[daten.id];
  const sammlung = useSammlung();
  const geloest = sammlung.includes(daten.id);
  const [falsch, setFalsch] = useState<TeilId[]>([]);
  const [frisch, setFrisch] = useState(false);
  const [schlossSchritt, setSchlossSchritt] = useState(0);
  const titelId = useId();

  // Das Schloss springt nach der Lösung Phase für Phase auf (ruhig: sofort offen); schon gelöst steht es offen.
  useEffect(() => {
    if (!frisch || schlossSchritt >= 3) return;
    const takt = window.setTimeout(() => setSchlossSchritt((s) => s + 1), 140);
    return () => window.clearTimeout(takt);
  }, [frisch, schlossSchritt]);
  const schlossPhase = !geloest ? 0 : frisch ? schlossSchritt : 3;

  const waehlen = (id: TeilId) => {
    if (geloest || falsch.includes(id)) return;
    if (id === plan.teil) {
      loesen(daten.id);
      setFrisch(true);
      setSchlossSchritt(bewegungReduziert() ? 3 : 0);
    } else {
      setFalsch([...falsch, id]);
    }
  };

  const zahl = sammlung.length;
  const name = TEIL_NAMEN[plan.teil];

  return (
    <section id={RAETSEL_ANKER} aria-labelledby={titelId} className="sm24-werkstatt w-full max-w-[26rem] scroll-mt-28 lg:max-w-none">
      <div className="sm24-werkstatt-brett">
        <div className="sm24-werkstatt-leiste">
          <span className="justify-self-start">
            <Vorhangschloss phase={schlossPhase} zelle={1} />
          </span>
          <p id={titelId} className="text-caption font-semibold text-foreground">
            Werkstatt-Rätsel
          </p>
          <span className="flex items-center gap-2 justify-self-end">
            <span aria-hidden="true" className="flex gap-[3px]">
              {RAETSEL_IDS.map((id) => (
                <span key={id} className={cn('sm24-werkstatt-punkt', sammlung.includes(id) && 'sm24-werkstatt-punkt-voll')} />
              ))}
            </span>
            <span className="font-mono text-caption tabular-nums text-foreground">
              <span className="sr-only">Fundstücke im Regal: </span>
              {zahl}/{RAETSEL_IDS.length}
            </span>
          </span>
        </div>

        <div className="sm24-werkstatt-buehne sm24-spiel-wand" style={{ '--b': masse.b, '--h': masse.h } as CSSProperties}>
          <div key={falsch.length} className={cn('sm24-werkstatt-auflage', falsch.length > 0 && !geloest && 'sm24-raetsel-falsch')}>
            {figur}
          </div>
          <Brett className="sm24-brett-buehne" />
          {frisch && geloest ? <WerkstattFunken /> : null}
        </div>

        <fieldset className="sm24-werkstatt-wahl">
          <legend className="sr-only">{daten.frage}</legend>
          {plan.wahl.map((id) => {
            const richtig = id === plan.teil;
            const daneben = falsch.includes(id);
            const aus = geloest || daneben;
            return (
              <button
                key={id}
                type="button"
                lang="de"
                onClick={() => waehlen(id)}
                aria-disabled={aus || undefined}
                className={cn(
                  'flex min-h-touch items-center justify-center gap-1 rounded-knopf border-2 px-1.5 py-1 text-center text-caption font-semibold leading-tight hyphens-manual transition duration-quick ease-standard',
                  !aus && 'border-accent bg-surface text-foreground hover:bg-accent-soft active:scale-druck ruhig:transform-none',
                  geloest && richtig && 'border-success bg-success-soft text-foreground',
                  daneben && 'border-danger bg-danger-soft text-foreground',
                  geloest && !richtig && !daneben && 'border-border text-foreground-muted',
                  aus && 'cursor-default',
                )}
              >
                <span className="min-w-0">{mitWortfugen(TEIL_NAMEN[id])}</span>
                {geloest && richtig ? <GlyphHaken size={16} className="shrink-0 text-success" title="richtig" /> : null}
                {daneben ? <GlyphKreuz size={16} className="shrink-0 text-danger" title="falsch" /> : null}
              </button>
            );
          })}
        </fieldset>
      </div>

      <div aria-live="polite" className="mt-3 text-caption text-foreground-muted">
        {geloest ? (
          <p>
            <span className="font-semibold text-foreground">Richtig: {name}.</span> {daten.satz} Im Werkstattregal liegt
            jetzt: {FUND_NAMEN[plan.fund]}.{' '}
            <Link href={daten.lexikon.href} className="font-semibold text-accent underline underline-offset-[3px]">
              {daten.lexikon.label} im Lexikon
            </Link>
          </p>
        ) : falsch.length > 0 ? (
          <p>
            {/* Der Name der letzten Wahl ändert den Text, so sagt die Live-Region auch den zweiten Fehlversuch an */}
            <span className="font-semibold text-foreground">Nicht ganz, das ist kein {TEIL_NAMEN[falsch[falsch.length - 1]]}.</span>{' '}
            Tipp: {daten.tipp}
          </p>
        ) : (
          <p>Erkennen Sie das Teil auf dem Brett. Jedes gelöste Rätsel legt ein Fundstück ins Werkstattregal unten auf der Seite.</p>
        )}
        {geloest && zahl === RAETSEL_IDS.length ? (
          <p className="mt-2">
            <span className="font-semibold text-foreground">Alle sechs Fundstücke gesammelt:</span> Das Werkstattschloss im Regal
            ist offen.{' '}
            <button
              type="button"
              className="sm24-regal-textknopf"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                void eintauchen({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
              }}
            >
              In die Werkstatt eintauchen
            </button>{' '}
            oder{' '}
            <Link href="/informationsportal/schluesselarten-erkennen" className="font-semibold text-accent underline underline-offset-[3px]">
              weiter mit dem Spiel am Schlüsselbrett
            </Link>
          </p>
        ) : null}
      </div>
    </section>
  );
}
