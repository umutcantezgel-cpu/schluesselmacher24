'use client';

import { useEffect, useRef, useState } from 'react';

import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { Button } from '@/components/ui/button';
import { GlyphHaken } from '@/components/visual/glyphen/haken';
import { GlyphWarenkorb } from '@/components/visual/glyphen/warenkorb';

/** Direkte Handlung der Leiste (A-110, Plan E1-07): dieselbe Funktion wie der Knopf der Kaufbox. */
export interface KaufLeisteAktion {
  /** Knopftext, z. B. „In den Warenkorb“. */
  text: string;
  /** Führt die Handlung der Kaufbox aus; `true`, wenn etwas in den Warenkorb kam. */
  ausfuehren: () => boolean;
  /** Ansage nach erfolgreicher Handlung, z. B. „2 × Artikel wurde in den Warenkorb gelegt.“ */
  ansage?: string;
}

export interface KaufLeisteProps {
  /** Kennung des Kaufknopfs in der Kaufbox; die Leiste erscheint, solange er nicht zu sehen ist. */
  knopfId: string;
  /** Kennung der Kaufbox, zu der der Sprungknopf springt. */
  zielId: string;
  /** Fertig formatierter Preis wie in der Kaufbox; ohne Preis „Preis auf Anfrage“. */
  preis: string | null;
  /** Zusatz unter dem Preis, z. B. „je Stück“; der Pflichtzusatz steht immer darunter. */
  preisZusatz?: string;
  /** Direkte Handlung, wenn nichts mehr zu wählen ist; ohne Angabe springt der Knopf zur Box. */
  aktion?: KaufLeisteAktion;
  /** Text des Sprungknopfs, z. B. „Ausführung wählen“ oder „Code eingeben“. */
  sprungText?: string;
  /** Feld, das beim Sprung den Fokus bekommt (z. B. das Codefeld); sonst der Kaufknopf, sonst die Box. */
  fokusId?: string;
}

/** Wie lange der Knopf nach dem Hinzufügen „Im Warenkorb“ zeigt. */
const BESTAETIGUNG_MS = 2000;

/**
 * Feste Kaufleiste am Smartphone (Dokument 10, Abschnitt 5.4; gemeinsamer Baustein seit A-110): Preis mit
 * Pflichtzusatz und ein Knopf. Ist nichts mehr zu wählen, legt der Knopf über `aktion` mit derselben
 * Funktion wie die Kaufbox in den Warenkorb (keine zweite Kauflogik) und zeigt danach kurz „Im Warenkorb“.
 * Sonst springt er zur Kaufbox und setzt dort den Fokus. Sichtbar nur, solange der Kaufknopf der Box aus
 * dem Bild ist; dann blendet `.sm24-eigene-leiste` die globale Aktionsleiste aus. Ab 1024 px steht die
 * Kaufbox fest daneben.
 */
export function KaufLeiste({ knopfId, zielId, preis, preisZusatz, aktion, sprungText = 'Zur Auswahl', fokusId }: KaufLeisteProps) {
  const [sichtbar, setSichtbar] = useState(false);
  const [bestaetigt, setBestaetigt] = useState(false);
  const [ansage, setAnsage] = useState('');
  const uhr = useRef<number | undefined>(undefined);

  useEffect(() => {
    const knopf = document.getElementById(knopfId);
    if (!knopf || typeof IntersectionObserver === 'undefined') return;
    const beobachter = new IntersectionObserver(([eintrag]) => setSichtbar(!eintrag.isIntersecting));
    beobachter.observe(knopf);
    return () => beobachter.disconnect();
  }, [knopfId]);

  useEffect(() => () => window.clearTimeout(uhr.current), []);

  if (!sichtbar) return null;

  function zurBox() {
    const ziel = document.getElementById(zielId);
    const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ziel?.scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth', block: 'start' });
    const feld = fokusId ? document.getElementById(fokusId) : null;
    if (feld instanceof HTMLElement) {
      feld.focus({ preventScroll: true });
      return;
    }
    const knopf = document.getElementById(knopfId);
    if (knopf instanceof HTMLButtonElement && !knopf.disabled) knopf.focus({ preventScroll: true });
    else ziel?.focus({ preventScroll: true });
  }

  function handeln() {
    if (!aktion) return;
    if (!aktion.ausfuehren()) return;
    setBestaetigt(true);
    setAnsage(aktion.ansage ?? 'In den Warenkorb gelegt.');
    window.clearTimeout(uhr.current);
    uhr.current = window.setTimeout(() => setBestaetigt(false), BESTAETIGUNG_MS);
  }

  return (
    <div className="sm24-eigene-leiste pb-safe-area fixed inset-x-0 bottom-0 z-sticky border-t border-border bg-background lg:hidden">
      <div className="shell flex min-h-16 items-center justify-between gap-4 py-2">
        <div className="min-w-0">
          {preis ? (
            <p className="text-[1.25rem] font-bold leading-7 tabular-nums text-foreground">
              {preis}
              {preisZusatz && <span className="ml-1.5 text-caption font-normal text-foreground-muted">{preisZusatz}</span>}
            </p>
          ) : (
            <p className="text-body font-bold text-foreground">Preis auf Anfrage</p>
          )}
          {preis && <PreisHinweis className="text-caption leading-5" />}
        </div>
        {aktion ? (
          <Button type="button" size="lg" className="shrink-0" onClick={handeln}>
            {bestaetigt ? <GlyphHaken size={18} aria-hidden="true" /> : <GlyphWarenkorb size={18} aria-hidden="true" />}
            {bestaetigt ? 'Im Warenkorb' : aktion.text}
          </Button>
        ) : (
          <Button type="button" size="lg" className="shrink-0" onClick={zurBox}>
            {sprungText}
          </Button>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {ansage}
      </p>
    </div>
  );
}
